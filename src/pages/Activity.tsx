import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { RefreshCw, MessageSquare, Heart, Eye } from 'lucide-react';
import { 
  fetchRecentGlobalTips, 
  TipRecord,
  formatTipAmount,
  USDC_ADDRESS
} from '../contracts/queries';

export default function Activity() {
  const [recentTips, setRecentTips] = useState<TipRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadData = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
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
    const interval = setInterval(() => {
      loadData(true);
    }, 15000);
    return () => clearInterval(interval);
  }, []);

  const truncateAddr = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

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
      className="mx-auto max-w-4xl px-4 space-y-8"
      id="activity-page"
    >
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-royal-violet/10 pb-6">
        <div className="space-y-1">
          <h1 className="cinzel text-3xl font-black tracking-widest text-white uppercase flex items-center gap-2.5">
            <Eye className="h-6 w-6 text-royal-accent" />
            Global Activity
          </h1>
          <p className="text-gray-400 text-xs sm:text-sm">
            Live stream of on-chain tipping interactions settled instantly on Arc Testnet.
          </p>
        </div>
        <div>
          <button
            onClick={() => loadData(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-royal-violet/20 bg-royal-surface/50 px-4 py-2.5 text-xs text-silver font-semibold uppercase tracking-wider hover:border-royal-accent hover:bg-royal-violet/10 focus:outline-none transition-all cursor-pointer"
          >
            <RefreshCw className={`h-3 w-3 ${isRefreshing ? 'animate-spin' : ''}`} />
            Refresh Activity
          </button>
        </div>
      </div>

      {/* Main Feed Card Panel */}
      <div className="royal-glass p-6 sm:p-8 space-y-6 min-h-[400px]">
        {isLoading ? (
          <div className="space-y-6 py-12">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="flex gap-4 animate-pulse border-b border-royal-violet/5 pb-4 last:border-0 last:pb-0">
                <div className="h-10 w-10 rounded-full bg-royal-violet/10 shrink-0" />
                <div className="space-y-2 w-full">
                  <div className="h-4 w-1/4 bg-royal-violet/10 rounded" />
                  <div className="h-4 w-1/2 bg-royal-violet/10 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : recentTips.length === 0 ? (
          <div className="text-center py-24 space-y-4">
            <Heart className="h-12 w-12 text-gray-700 mx-auto animate-pulse" />
            <h3 className="cinzel text-lg font-bold text-gray-400 tracking-widest">NO TRANSACTION LOGS</h3>
            <p className="text-xs text-gray-500 max-w-sm mx-auto leading-relaxed">
              Be the pioneer! Connect your wallet and make the absolute first tip to any developer or creator on Arc Testnet.
            </p>
            <div className="pt-4">
              <Link
                to="/send-tip"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-royal-violet to-[#aa4cff] px-6 py-3 text-xs font-bold tracking-widest text-white uppercase shadow-[0_4px_20px_rgba(139,0,255,0.35)] hover:shadow-[0_0_20px_#8B00FF]"
              >
                Send A Tip Now
              </Link>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-royal-violet/10">
            {recentTips.map((tip, idx) => {
              const isUsdc = tip.token.toLowerCase() === USDC_ADDRESS.toLowerCase();
              const tokenSymbol = isUsdc ? 'USDC' : 'EURC';
              
              return (
                <motion.div
                  key={tip.id.toString()}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(10, idx) * 0.05 }}
                  className="py-5 first:pt-0 last:pb-0 group"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-2 flex-grow">
                      {/* Senders and Receivers addresses with links */}
                      <div className="flex flex-wrap items-center gap-1.5 text-sm">
                        <Link 
                          to={`/tip/${tip.sender}`}
                          className="font-mono text-royal-accent hover:underline font-bold"
                          title="View Sender Profile"
                        >
                          {truncateAddr(tip.sender)}
                        </Link>
                        <span className="text-gray-500 text-xs uppercase font-mono tracking-widest">dispatched tip to</span>
                        <Link 
                          to={`/tip/${tip.receiver}`}
                          className="font-mono text-white hover:underline font-bold"
                          title="View Receiver Profile"
                        >
                          {truncateAddr(tip.receiver)}
                        </Link>
                      </div>

                      {/* Optional message block */}
                      {tip.message ? (
                        <div className="flex gap-2 items-start p-3 rounded-xl bg-royal-surface/40 border border-royal-violet/5 max-w-xl">
                          <MessageSquare className="h-4 w-4 text-gray-500 shrink-0 mt-0.5" />
                          <p className="text-xs text-gray-300 italic font-sans leading-relaxed break-all">
                            "{tip.message}"
                          </p>
                        </div>
                      ) : null}
                    </div>

                    {/* Amount Block */}
                    <div className="flex sm:flex-col items-center sm:items-end justify-between sm:justify-center shrink-0 border-t border-royal-violet/5 sm:border-0 pt-3 sm:pt-0">
                      <div className="orbitron text-base font-black text-white flex items-center gap-2">
                        <span>{formatTipAmount(tip.amount)}</span>
                        <img 
                          src={isUsdc ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                          alt={tokenSymbol} 
                          className="h-6 w-6 rounded-full object-contain shrink-0" 
                          referrerPolicy="no-referrer"
                        />
                        <span className="text-xs text-royal-accent font-bold">{tokenSymbol}</span>
                      </div>
                      <div className="text-[10px] text-gray-500 mt-1 font-mono uppercase tracking-wider">
                        {formatTimeAgo(tip.timestamp)}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </motion.div>
  );
}
