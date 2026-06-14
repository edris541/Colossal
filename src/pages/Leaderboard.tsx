import { useState, useEffect } from 'react';
import { Award, Crown, Coins, RefreshCw, Trophy, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { 
  fetchTopReceivers, 
  fetchTopTippers, 
  LeaderboardEntry, 
  formatTipAmount 
} from '../contracts/queries';

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState<'receivers' | 'tippers'>('receivers');
  const [receivers, setReceivers] = useState<LeaderboardEntry[]>([]);
  const [tippers, setTippers] = useState<LeaderboardEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadLeaderbaords = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const [topReceivers, topTippers] = await Promise.all([
        fetchTopReceivers(),
        fetchTopTippers()
      ]);
      setReceivers(topReceivers);
      setTippers(topTippers);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadLeaderbaords();
  }, []);

  const truncateAddr = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const getCrownColor = (rank: number) => {
    switch (rank) {
      case 1: return 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.5)]'; // Gold
      case 2: return 'text-slate-300 drop-shadow-[0_0_8px_rgba(203,213,225,0.5)]'; // Silver
      case 3: return 'text-amber-600 drop-shadow-[0_0_8px_rgba(180,83,9,0.5)]'; // Bronze
      default: return 'text-royal-accent';
    }
  };

  const activeList = activeTab === 'receivers' ? receivers : tippers;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-7xl px-4 space-y-12"
      id="leaderboard-page"
    >
      {/* Leaderboard title banner */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-royal-violet/10 pb-8">
        <div>
          <h1 className="cinzel text-3xl font-black tracking-widest text-white uppercase flex items-center gap-2">
            <Trophy className="h-7 w-7 text-yellow-500 animate-bounce" />
            Arc Hall of Fame
          </h1>
          <p className="text-gray-400 text-xs mt-1">
            Displaying the most generous contributors and builders across the Arc tipping network.
          </p>
        </div>

        <button
          onClick={() => loadLeaderbaords(true)}
          className="flex items-center gap-2 rounded-lg border border-royal-violet/20 bg-royal-surface/50 px-3.5 py-1.5 text-xs text-silver hover:border-royal-accent hover:bg-royal-violet/10 transition cursor-pointer self-start"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Sync blocks
        </button>
      </section>

      {/* Tabs list toggle */}
      <div className="flex border-b border-royal-violet/15">
        <button
          onClick={() => setActiveTab('receivers')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition ${
            activeTab === 'receivers'
              ? 'border-royal-violet text-white font-black'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <Award className="h-4 w-4" />
          Top Receivers
        </button>
        <button
          onClick={() => setActiveTab('tippers')}
          className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition ${
            activeTab === 'tippers'
              ? 'border-royal-violet text-white font-black'
              : 'border-transparent text-gray-500 hover:text-white'
          }`}
        >
          <Coins className="h-4 w-4" />
          Top Tippers
        </button>
      </div>

      {isLoading ? (
        <div className="space-y-4 py-20">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-16 bg-royal-violet/10 rounded-xl animate-pulse" />
          ))}
        </div>
      ) : activeList.length === 0 ? (
        <div className="text-center py-24 text-gray-500">
          <Award className="h-10 w-10 text-gray-700 mx-auto mb-3 animate-pulse" />
          <p className="text-sm">Leaderboard data is currently empty.</p>
          <p className="text-xs text-gray-600 mt-1">Initiate transactions on the platform to formulate rankings!</p>
        </div>
      ) : (
        <div className="space-y-8">
          {/* Top 3 Spotlight Podium (Bento design) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((idx) => {
              const entry = activeList[idx];
              if (!entry) return null;
              
              const rank = idx + 1;
              const crownColorClass = getCrownColor(rank);

              // Sort displays based on gold vs silver/bronze styles
              let borderClass = 'border-royal-violet/20';
              let scaleVal = 1;
              if (rank === 1) {
                borderClass = 'border-yellow-400 bg-yellow-500/5 shadow-[0_0_25px_rgba(250,204,21,0.06)]';
                scaleVal = 1.03;
              } else if (rank === 2) {
                borderClass = 'border-slate-300 bg-slate-300/5';
              } else if (rank === 3) {
                borderClass = 'border-amber-600 bg-amber-600/5';
              }

              return (
                <motion.div
                  key={entry.address}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: scaleVal }}
                  transition={{ delay: 0.1 * idx }}
                  className={`royal-glass p-6 text-center space-y-4 relative overflow-hidden flex flex-col justify-between ${borderClass}`}
                >
                  {/* Slow rotating crown icon */}
                  <div className="flex justify-center relative">
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 7, repeat: Infinity, ease: 'linear' }}
                      className={`h-12 w-12 flex items-center justify-center shrink-0 ${crownColorClass}`}
                    >
                      <Crown className="h-8 w-8" />
                    </motion.div>
                    <span className="absolute -bottom-1 bg-royal-bg border border-royal-violet/20 font-mono text-[10px] font-bold px-2 rounded-full text-white">
                      #{rank}
                    </span>
                  </div>

                  <div className="space-y-1">
                    <Link
                      to={`/tip/${entry.address}`}
                      className="font-mono text-sm font-semibold tracking-wide hover:underline hover:text-royal-accent text-white"
                    >
                      {truncateAddr(entry.address)}
                    </Link>
                    <span className="text-[9px] text-gray-500 uppercase block tracking-wider">
                      Address Rank
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-royal-violet/10 pt-4 text-xs">
                    <div className="p-2 bg-royal-surface/30 rounded-xl flex flex-col items-center justify-center">
                      <span className="text-[10px] text-gray-400 font-bold mb-1 flex items-center gap-1.5 justify-center">
                        <img 
                          src="https://assets.coingecko.com/coins/images/6319/small/usdc.png" 
                          alt="USDC" 
                          className="h-6 w-6 rounded-full object-contain shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                        USDC
                      </span>
                      <strong className="orbitron text-white text-xs block">{formatTipAmount(entry.usdcAmount)}</strong>
                    </div>
                    <div className="p-2 bg-royal-surface/30 rounded-xl flex flex-col items-center justify-center">
                      <span className="text-[10px] text-gray-400 font-bold mb-1 flex items-center gap-1.5 justify-center">
                        <img 
                          src="https://assets.coingecko.com/coins/images/26045/small/euro-coin.png" 
                          alt="EURC" 
                          className="h-6 w-6 rounded-full object-contain shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                        EURC
                      </span>
                      <strong className="orbitron text-white text-xs block">{formatTipAmount(entry.eurcAmount)}</strong>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Remaining scroll list */}
          <div className="royal-glass p-6" id="leaderboard-remaining-list">
            <h3 className="cinzel text-xs font-bold text-gray-400 tracking-widest uppercase border-b border-royal-violet/15 pb-3 mb-4">
              All Rankings
            </h3>
            
            <div className="space-y-3">
              {activeList.slice(3).map((entry, index) => {
                const rank = index + 4;
                return (
                  <div
                    key={entry.address}
                    className="bg-royal-surface/40 hover:bg-royal-surface/80 border border-royal-violet/10 rounded-xl p-4 flex items-center justify-between gap-4 transition"
                  >
                    <div className="flex items-center gap-4">
                      <span className="orbitron text-xs font-black text-gray-500 w-6 text-center">
                        #{rank}
                      </span>
                      <Link
                        to={`/tip/${entry.address}`}
                        className="font-mono text-xs text-white hover:underline hover:text-royal-accent"
                      >
                        {entry.address}
                      </Link>
                    </div>

                    <div className="flex gap-6 text-right font-mono text-xs">
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] text-gray-400 font-bold mb-1 flex items-center gap-1">
                          <img 
                            src="https://assets.coingecko.com/coins/images/6319/small/usdc.png" 
                            alt="USDC" 
                            className="h-6 w-6 rounded-full object-contain shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                          USDC
                        </span>
                        <span className="orbitron text-white font-bold">{formatTipAmount(entry.usdcAmount)}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-[10px] text-gray-400 font-bold mb-1 flex items-center gap-1">
                          <img 
                            src="https://assets.coingecko.com/coins/images/26045/small/euro-coin.png" 
                            alt="EURC" 
                            className="h-6 w-6 rounded-full object-contain shrink-0" 
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              // HTML fallback badge
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                          EURC
                        </span>
                        <span className="orbitron text-white font-bold">{formatTipAmount(entry.eurcAmount)}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
}
