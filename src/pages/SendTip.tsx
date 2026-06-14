import { useState, useEffect } from 'react';
import { ArrowLeft, Send, Heart, MessageSquare } from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import TipCard from '../components/TipCard';
import { 
  fetchRecentGlobalTips, 
  TipRecord, 
  formatTipAmount, 
  USDC_ADDRESS 
} from '../contracts/queries';

export default function SendTip() {
  const [searchParams] = useSearchParams();
  const prefilledReceiver = searchParams.get('to') || '';

  const [recentTips, setRecentTips] = useState<TipRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadRecentTips = async () => {
    setIsLoading(true);
    try {
      const tips = await fetchRecentGlobalTips();
      setRecentTips(tips);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadRecentTips();
  }, []);

  const handleTipSuccess = () => {
    loadRecentTips();
  };

  // Helper helper to truncate addresses
  const truncateAddr = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  // Turn timestamp to readable time ago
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
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 15 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-3xl px-4 space-y-8 pb-16"
      id="send-tip-page"
    >
      {/* Back to Home Navigation strip */}
      <div className="flex items-center justify-between">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-white font-mono uppercase tracking-wider transition group"
        >
          <ArrowLeft className="h-4 w-4 transform group-hover:-translate-x-1 transition-transform" />
          Back to Portal
        </Link>
      </div>

      {/* Header Panel */}
      <div className="text-center space-y-2 border-b border-royal-violet/10 pb-6">
        <h1 className="cinzel text-3xl font-black tracking-widest text-white uppercase flex items-center justify-center gap-2">
          <Send className="h-6 w-6 text-royal-accent" />
          Send Tip
        </h1>
        <p className="text-gray-400 text-xs sm:text-sm">
          Sponsor creators, support developers, and dispatch rewards on Arc Testnet.
        </p>
      </div>

      {/* Full Tip Form Container */}
      <div className="max-w-xl mx-auto">
        <TipCard prefilledReceiver={prefilledReceiver} onSuccess={handleTipSuccess} />
      </div>

      {/* Recent Tips Live Feed below tip form */}
      <div className="max-w-xl mx-auto space-y-4">
        <div className="flex justify-between items-center bg-royal-surface/30 p-3 rounded-xl border border-royal-violet/10">
          <span className="cinzel text-xs font-bold tracking-widest text-white uppercase flex items-center gap-2">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-royal-accent opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-royal-accent"></span>
            </span>
            On-chain Recent Tips
          </span>
          <span className="text-[10px] text-gray-500 font-mono">LATEST 10 LOGS</span>
        </div>

        <div 
          className="premium-shimmer-card p-6 rounded-2xl border border-royal-violet p-6 space-y-4 shadow-[0_0_20px_rgba(139,0,255,0.45)] relative overflow-hidden"
          id="send-tip-recent-feed"
        >
          {/* Light decorative overlay to enhance the royal look */}
          <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-br from-white/10 to-transparent pointer-events-none rounded-bl-full z-10" />
          <div className="absolute -bottom-8 -left-8 h-20 w-20 bg-royal-violet/10 blur-xl pointer-events-none z-10" />

          {isLoading ? (
            <div className="space-y-4 py-8">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="h-10 w-10 rounded-full bg-royal-violet/10 shrink-0" />
                  <div className="space-y-2 w-full">
                    <div className="h-3 w-1/3 bg-royal-violet/10 rounded" />
                    <div className="h-3.5 w-2/3 bg-royal-violet/10 rounded" />
                  </div>
                </div>
              ))}
            </div>
          ) : recentTips.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Heart className="h-8 w-8 text-gray-700 mx-auto" />
              <p className="text-xs text-gray-500">No tipping records on-chain yet.</p>
            </div>
          ) : (
            recentTips.map((tip, idx) => {
              const isUsdc = tip.token.toLowerCase() === USDC_ADDRESS.toLowerCase();
              const tokenSymbol = isUsdc ? 'USDC' : 'EURC';
              
              return (
                <motion.div
                  key={tip.id.toString()}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="group border-b border-royal-violet/10 last:border-0 pb-4 last:pb-0 relative z-10"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      {/* Sender -> Receiver Link */}
                      <div className="flex items-center gap-1 text-xs">
                        <Link 
                          to={`/tip/${tip.sender}`}
                          className="font-mono text-royal-accent hover:underline text-[11px]"
                        >
                          {truncateAddr(tip.sender)}
                        </Link>
                        <span className="text-gray-600 text-[10px]">to</span>
                        <Link 
                          to={`/tip/${tip.receiver}`}
                          className="font-mono text-white hover:underline text-[11px]"
                        >
                          {truncateAddr(tip.receiver)}
                        </Link>
                      </div>
                      
                      {/* Optional Memo */}
                      {tip.message ? (
                        <div className="mt-1.5 flex gap-1.5 items-start p-2 rounded-lg bg-royal-surface/50 border border-royal-violet/5">
                          <MessageSquare className="h-3 w-3 text-gray-500 shrink-0 mt-0.5" />
                          <p className="text-[11px] text-gray-400 italic font-sans leading-normal break-all">
                            "{tip.message}"
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {/* Display Amount + Token */}
                    <div className="text-right shrink-0 ml-4">
                      <div className="orbitron text-xs font-bold text-white flex items-center justify-end gap-1.5 align-middle leading-none">
                        <span>{formatTipAmount(tip.amount)}</span>
                        <img 
                          src={isUsdc ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                          alt={tokenSymbol} 
                          className="h-5.5 w-5.5 rounded-full object-contain shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-[10px] text-royal-accent font-bold align-middle">{tokenSymbol}</span>
                      </div>
                      <div className="text-[9px] text-gray-500 mt-1 font-mono">
                        {formatTimeAgo(tip.timestamp)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })
          )}
        </div>
      </div>
    </motion.div>
  );
}
