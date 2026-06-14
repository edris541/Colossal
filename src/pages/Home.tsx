import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { 
  Heart, 
  Coins, 
  Users, 
  RefreshCw, 
  BarChart2, 
  MessageSquare, 
  ArrowRight, 
  HelpCircle, 
  Wallet, 
  UserPlus, 
  CheckSquare, 
  MessageCircle, 
  Send, 
  Zap, 
  Eye, 
  Trophy, 
  Share2, 
  Smartphone,
  X
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import TipCard from '../components/TipCard';
import PremiumWalletCard from '../components/PremiumWalletCard';
import Confetti from '../components/Confetti';
import { 
  fetchPlatformStats, 
  fetchRecentGlobalTips, 
  PlatformStats, 
  TipRecord,
  formatTipAmount,
  USDC_ADDRESS
} from '../contracts/queries';

export default function Home() {
  const { isConnected } = useAccount();
  const [stats, setStats] = useState<PlatformStats>({
    totalTips: 0n,
    totalTippers: 0n,
    totalReceivers: 0n,
    totalUSDCTipped: 0n,
    totalEURCTipped: 0n,
  });

  const [recentTips, setRecentTips] = useState<TipRecord[]>([]);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const loadData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const liveStats = await fetchPlatformStats();
      setStats(liveStats);

      const liveTips = await fetchRecentGlobalTips();
      setRecentTips(liveTips);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // Refresh stats every 15 seconds automatically
    const interval = setInterval(() => {
      loadData(true);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const handleTipperSuccess = () => {
    setConfettiActive(true);
    loadData(true);
  };

  // Helper helper to truncate addresses
  const truncateAddr = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  // Turn time stamp to readable time ago
  const formatTimeAgo = (ts: bigint) => {
    const timestampMs = Number(ts) * 1000;
    if (timestampMs === 0) return 'Just now';
    const seconds = Math.floor((Date.now() - timestampMs) / 1000);
    if (seconds < 60) return `${Math.max(1, seconds)}s ago`;
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours}h ago`;
    return new Date(timestampMs).toLocaleDateString();
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.4 }}
      className="space-y-16 px-4"
    >
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />

      {/* Hero Header Section */}
      <section className="text-center max-w-4xl mx-auto pt-10 pb-4 space-y-4">
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="inline-flex items-center gap-1.5 rounded-full border border-royal-violet/30 bg-royal-violet/5 px-4.5 py-1.5 text-xs font-semibold text-royal-accent tracking-wider uppercase shadow-[0_0_10px_rgba(139,0,255,0.06)]"
        >
          <span>✨ New on Arc Testnet</span>
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="cinzel text-4xl sm:text-6xl font-black tracking-widest text-center"
        >
          <span className="shimmer-text uppercase block">TIP ANYONE ON ARC.</span>
        </motion.h1>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="pt-6 flex justify-center gap-4"
        >
          <Link
            to="/send-tip"
            className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-royal-violet to-[#aa4cff] px-6 py-3.5 text-xs font-bold tracking-widest text-white uppercase shadow-[0_4px_20px_rgba(139,0,255,0.35)] hover:shadow-[0_0_25px_#8B00FF] transition-all duration-300"
            id="hero-send-tip-button"
          >
            <Send className="h-3.5 w-3.5 animate-pulse" />
            Send Tip
          </Link>

          <button
            onClick={() => setIsAboutOpen(true)}
            className="inline-flex items-center gap-2.5 rounded-xl border border-royal-violet/30 bg-royal-surface/40 px-6 py-3.5 text-xs font-bold tracking-widest text-white uppercase hover:bg-royal-violet/10 hover:border-royal-accent transition-all duration-300 cursor-pointer"
            id="hero-about-colossal-button"
          >
            <HelpCircle className="h-3.5 w-3.5" />
            About Colossal
          </button>
        </motion.div>
      </section>

      {/* Stats Bar Grid (4 cards) */}
      <section className="max-w-7xl mx-auto" id="platform-stats-section">
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <BarChart2 className="h-5 w-5 text-royal-accent" />
            <h2 className="cinzel text-md font-bold text-white tracking-widest">Global Activity</h2>
          </div>
          <button
            onClick={() => loadData(true)}
            className="flex items-center gap-2 rounded-lg border border-royal-violet/20 bg-royal-surface/50 px-3.5 py-1.5 text-xs text-silver font-medium hover:border-royal-accent hover:bg-royal-violet/10 focus:outline-none transition-all cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh stats
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            {
              id: 'stat-tips-sent',
              title: 'Total Tips Sent',
              value: stats.totalTips.toString(),
              icon: Heart,
              color: 'text-royal-accent',
            },
            {
              id: 'stat-usdc-tipped',
              title: 'Total USDC Tipped',
              value: `${formatTipAmount(stats.totalUSDCTipped)}`,
              icon: Coins,
              color: 'text-emerald-400',
            },
            {
              id: 'stat-eurc-tipped',
              title: 'Total EURC Tipped',
              value: `${formatTipAmount(stats.totalEURCTipped)}`,
              icon: Coins,
              color: 'text-sky-400',
            },
            {
              id: 'stat-tippers',
              title: 'Total Tippers',
              value: stats.totalTippers.toString(),
              icon: Users,
              color: 'text-royal-accent',
            },
          ].map((card, idx) => {
            const Icon = card.icon;
            return (
              <motion.div
                key={card.title}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * idx }}
                className="bg-[#030006]/90 border border-royal-violet/50 shadow-[inset_0_2px_8px_rgba(139,0,255,0.2),_0_0_15px_rgba(139,0,255,0.15)] rounded-2xl p-5 flex flex-col justify-between h-32 relative overflow-hidden"
                id={card.id}
              >
                {/* Visual back glow */}
                <div className="absolute -right-8 -bottom-8 h-20 w-20 rounded-full bg-royal-violet/5 blur-xl pointer-events-none" />

                <div className="flex items-start justify-between">
                  <span className="text-[10px] font-semibold text-gray-500 uppercase tracking-widest leading-none">
                    {card.title}
                  </span>
                  <Icon className={`h-4 w-4 ${card.color}`} />
                </div>

                <div className="orbitron text-xl sm:text-2xl font-black text-white selection:bg-royal-violet selection:text-white">
                  {isLoading ? (
                    <span className="inline-block h-6 w-20 animate-pulse bg-royal-violet/20 rounded" />
                  ) : (
                    card.value
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      <section className="max-w-2xl mx-auto space-y-6 animate-fade-in" id="home-tipping-cta-section">
        {isConnected && (
          <div className="w-full">
            <PremiumWalletCard />
          </div>
        )}
        
        <div className="royal-glass p-8 text-center space-y-6 w-full border border-royal-violet/30 shadow-[0_0_20px_rgba(139,0,255,0.25)] relative overflow-hidden" id="tip-terminal-callout">
          <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-br from-white/10 to-transparent pointer-events-none rounded-bl-full" />
          <div className="absolute -bottom-8 -left-8 h-20 w-20 bg-royal-violet/15 blur-xl pointer-events-none" />
          
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-royal-violet/10 border border-royal-violet/30 text-royal-accent">
            <Heart className="h-7 w-7 animate-pulse" />
          </div>
          
          <div className="space-y-4">
            <h3 className="cinzel text-xl font-bold text-white tracking-widest">ON-CHAIN TIPPING TERMINAL</h3>
            <p className="text-gray-400 text-xs sm:text-sm leading-relaxed max-w-md mx-auto">
              Securely stream token contributions directly into any EVM wallet on Arc Testnet. Choose stable assets, write optional cryptographic letters, and sponsor talent seamlessly.
            </p>
          </div>
          
          <div className="pt-2">
            <Link
              to="/send-tip"
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-royal-violet to-[#aa4cff] px-8 py-4 text-sm font-bold tracking-widest text-white uppercase shadow-[0_4px_20px_rgba(139,0,255,0.35)] hover:shadow-[0_0_30px_#8B00FF] hover:scale-[1.02] transition-all duration-300 w-full"
              id="home-send-tip-button-cta"
            >
              <Send className="h-4 w-4" />
              Send Tip
            </Link>
          </div>
        </div>
      </section>

      {/* About Colossal Popup Modal */}
      <AnimatePresence>
        {isAboutOpen && (
          <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
            {/* Backdrop allowing the animated stellar galaxy canvas background to be visible */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
              onClick={() => setIsAboutOpen(false)}
            />

            {/* Modal Body with Violet Glow and internal shadows */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="relative w-full max-w-4xl bg-[#090212]/95 border-2 border-royal-violet/50 shadow-[0_0_50px_rgba(139,0,255,0.4),_inset_0_1px_4px_rgba(255,255,255,0.1)] rounded-3xl p-6 sm:p-8 overflow-hidden z-10 max-h-[85vh] overflow-y-auto"
            >
              {/* Internal decorative elements */}
              <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-royal-violet/10 blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 h-40 w-40 rounded-full bg-white/5 blur-3xl pointer-events-none" />

              {/* Close Button Top Right */}
              <button
                onClick={() => setIsAboutOpen(false)}
                className="absolute top-4 right-4 sm:top-6 sm:right-6 h-9 w-9 rounded-xl bg-royal-violet/10 border border-royal-violet/20 flex items-center justify-center text-gray-400 hover:text-white hover:bg-royal-violet/25 hover:border-royal-accent transition-all cursor-pointer z-30"
                id="close-about-modal-btn"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start relative z-10 pt-4">
                {/* Left column: Overview & Instructions */}
                <div className="lg:col-span-5 space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-xl bg-royal-violet/15 border border-royal-violet/30 flex items-center justify-center text-royal-accent">
                      <HelpCircle className="h-5 w-5" />
                    </div>
                    <h2 className="cinzel text-xl sm:text-2xl font-black text-white tracking-widest uppercase">
                      What is Colossal?
                    </h2>
                  </div>
                  <p className="text-gray-300 text-xs sm:text-sm leading-relaxed">
                    Colossal is the first on-chain tip platform on Arc Testnet. Send USDC or EURC tips directly to any wallet — no middleman, no delays, instant settlement. Built to reward creators, developers, contributors, and friends on a high-velocity, low-fee ledger.
                  </p>

                  {/* HOW TO USE steps list */}
                  <div className="border-t border-royal-violet/15 pt-6 space-y-4">
                    <h3 className="orbitron text-xs font-bold tracking-widest text-royal-accent uppercase">
                      HOW TO USE:
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {[
                        { step: '1', title: 'Connect Wallet', desc: 'Secure connection with your favorite EVM wallet.', icon: Wallet },
                        { step: '2', title: 'Enter recipient', desc: 'Input the receiver wallet address.', icon: UserPlus },
                        { step: '3', title: 'Select Coin', desc: 'Choose between stable USDC or EURC.', icon: Coins },
                        { step: '4', title: 'Choose Amount', desc: 'Choose tip amount 1/5/10 or custom.', icon: CheckSquare },
                        { step: '5', title: 'Optional Message', desc: 'Add personalized message with tip.', icon: MessageCircle },
                        { step: '6', title: 'Click Send Tip', desc: 'Confirm state via secure signature - done!', icon: Send },
                      ].map((item) => {
                        const StepIcon = item.icon;
                        return (
                          <div key={item.step} className="flex gap-2.5 items-start p-3 rounded-xl bg-black/40 border border-royal-violet/5 hover:border-royal-violet/15 transition-all duration-300">
                            <div className="h-7 w-7 rounded-lg bg-royal-violet/10 border border-royal-violet/20 flex items-center justify-center text-royal-accent shrink-0 text-xs font-bold font-mono">
                              <StepIcon className="h-3.5 w-3.5" />
                            </div>
                            <div className="space-y-0.5">
                              <h4 className="text-[10px] font-bold text-white tracking-wider flex items-center gap-1">
                                <span className="text-royal-accent text-[9px] font-mono font-bold">{item.step}.</span>
                                {item.title}
                              </h4>
                              <p className="text-[9px] text-gray-400 font-sans leading-tight">{item.desc}</p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Right column: Features List */}
                <div className="lg:col-span-7 space-y-6">
                  <div className="flex items-center gap-2 border-b border-royal-violet/15 pb-4">
                    <span className="text-xs font-bold text-royal-accent uppercase tracking-widest orbitron">
                      FEATURES:
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      {
                        title: 'Send USDC or EURC tips instantly',
                        desc: 'Direct block level execution with zero artificial delay thresholds.',
                        icon: Zap,
                        bgColor: 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400',
                      },
                      {
                        title: 'Tip anyone with a wallet address',
                        desc: 'Support any creative mind or developer holding an EVM-compatible address.',
                        icon: Users,
                        bgColor: 'bg-royal-violet/10 border-royal-violet/20 text-royal-accent',
                      },
                      {
                        title: 'Add personal message with tip',
                        desc: 'Express dynamic appreciation and let words live permanently on-chain.',
                        icon: MessageSquare,
                        bgColor: 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400',
                      },
                      {
                        title: 'View tip history on-chain',
                        desc: 'Beautiful global logs displaying real-time transactions and custom parameters.',
                        icon: Eye,
                        bgColor: 'bg-sky-500/10 border-sky-500/20 text-sky-400',
                      },
                      {
                        title: 'Leaderboard of top tippers',
                        desc: 'View high ranking senders and receivers honored on our competitive boards.',
                        icon: Trophy,
                        bgColor: 'bg-amber-500/10 border-amber-500/20 text-amber-400',
                      },
                      {
                        title: 'Share your tip link with anyone',
                        desc: 'Generate custom direct handles to receive stablecoins easily.',
                        icon: Share2,
                        bgColor: 'bg-pink-500/10 border-pink-500/20 text-pink-400',
                      },
                      {
                        title: 'Mobile friendly UI',
                        desc: 'Pristine layout ratios perfectly tailored to mobile screen spaces and tap triggers.',
                        icon: Smartphone,
                        bgColor: 'bg-teal-500/10 border-teal-500/20 text-teal-400',
                      },
                    ].map((feat) => {
                      const FeatIcon = feat.icon;
                      return (
                        <div key={feat.title} className="p-4 rounded-xl bg-royal-surface/45 border border-royal-violet/10 hover:border-royal-accent/20 transition-all duration-300 flex gap-3">
                          <div className={`h-8.5 w-8.5 rounded-lg flex items-center justify-center shrink-0 border ${feat.bgColor}`}>
                            <FeatIcon className="h-4 w-4" />
                          </div>
                          <div className="space-y-0.5">
                            <h4 className="text-xs font-bold text-white tracking-wide">{feat.title}</h4>
                            <p className="text-[11px] text-gray-400 leading-normal">{feat.desc}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
