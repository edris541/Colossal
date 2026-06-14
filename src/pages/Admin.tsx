import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ShieldCheck, ShieldAlert, BarChart3, Database, Calendar, FileText, Search, ExternalLink, RefreshCw, AlertTriangle } from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  fetchPlatformStats, 
  PlatformStats, 
  TipRecord, 
  fetchTipDetails,
  formatTipAmount, 
  publicClient,
  USDC_ADDRESS 
} from '../contracts/queries';
import { OWNER_WALLET, CONTRACT_ADDRESS, arcTestnet } from '../contracts/config';

export default function Admin() {
  const { address: userAddress, isConnected } = useAccount();
  const [stats, setStats] = useState<PlatformStats | null>(null);
  const [allTips, setAllTips] = useState<TipRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const isOwner = userAddress?.toLowerCase() === OWNER_WALLET.toLowerCase();

  const loadAdminMetrics = async (silent = false) => {
    if (!silent) setIsLoading(true);
    else setIsRefreshing(true);
    try {
      const activeStats = await fetchPlatformStats();
      setStats(activeStats);

      // Read EVERY tip from 1 up to the current tipCounter index for a complete admin audit
      const tipCounter = await publicClient.readContract({
        address: CONTRACT_ADDRESS,
        abi: [
          {
            "inputs": [],
            "name": "tipCounter",
            "outputs": [{"name": "", "type": "uint256"}],
            "stateMutability": "view",
            "type": "function"
          }
        ],
        functionName: 'tipCounter',
      } as any) as bigint;

      const totalCount = Number(tipCounter);
      const list: TipRecord[] = [];
      // Read top-down to list newest first
      for (let i = totalCount; i >= 1; i--) {
        try {
          const detail = await fetchTipDetails(BigInt(i));
          if (detail) list.push(detail);
        } catch {
          // ignore individual blocks
        }
      }
      setAllTips(list);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    if (isOwner && isConnected) {
      loadAdminMetrics();
    }
  }, [isOwner, isConnected]);

  // Handle Search filters
  const filteredTips = allTips.filter((t) => {
    const q = searchQuery.toLowerCase();
    return (
      t.sender.toLowerCase().includes(q) ||
      t.receiver.toLowerCase().includes(q) ||
      t.message.toLowerCase().includes(q) ||
      t.id.toString().includes(q)
    );
  });

  // Access check fallback UI
  if (!isConnected || !isOwner) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-6" id="admin-access-denied">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-royal-danger/10 border border-royal-danger/30 text-royal-danger shadow-[0_0_20px_rgba(255,59,59,0.15)] animate-pulse">
          <ShieldAlert className="h-10 w-10" />
        </div>
        <div className="space-y-2">
          <h2 className="cinzel text-xl font-bold tracking-widest text-white uppercase">
            AUTHORIZATION LOCKOUT
          </h2>
          <p className="text-gray-500 text-sm max-w-sm mx-auto">
            This module resides in deep administrative scope. Access requires connection of the registered supervisor wallet:
          </p>
          <div className="rounded-xl border border-royal-danger/30 bg-royal-danger/5 p-3 font-mono text-xs text-royal-danger truncate select-all">
            {OWNER_WALLET}
          </div>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3 }}
      className="mx-auto max-w-7xl px-4 space-y-12"
      id="admin-dashboard-root"
    >
      {/* Title */}
      <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-royal-violet/10 pb-8">
        <div className="flex items-center gap-3">
          <ShieldCheck className="h-8 w-8 text-royal-accent" />
          <div>
            <h1 className="cinzel text-2xl sm:text-3xl font-black tracking-widest text-white uppercase">
              Colossal Administration
            </h1>
            <p className="text-xs text-gray-500 font-mono uppercase">
              Supervisor Privileges Active : <span className="text-green-400 font-semibold">Verified Owner</span>
            </p>
          </div>
        </div>

        <button
          onClick={() => loadAdminMetrics(true)}
          className="flex items-center gap-2 rounded-lg border border-royal-violet/20 bg-royal-surface/50 px-3.5 py-1.5 text-xs text-silver hover:border-royal-accent hover:bg-royal-violet/10 transition cursor-pointer self-start"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          Force Sync Node
        </button>
      </section>

      {/* Admin stats widgets */}
      {stats && (
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="royal-glass p-5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block mb-1">Total Tips Transacted</span>
              <strong className="orbitron text-2xl font-bold text-white">{stats.totalTips.toString()}</strong>
            </div>
            <FileText className="h-6 w-6 text-royal-accent" />
          </div>

          <div className="royal-glass p-5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block mb-1">Uniquely Active Tippers</span>
              <strong className="orbitron text-2xl font-bold text-white">{stats.totalTippers.toString()}</strong>
            </div>
            <Database className="h-6 w-6 text-royal-accent" />
          </div>

          <div className="royal-glass p-5 flex items-center justify-between">
            <div>
              <span className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider block mb-1">Uniquely Active Receivers</span>
              <strong className="orbitron text-2xl font-bold text-white">{stats.totalReceivers.toString()}</strong>
            </div>
            <BarChart3 className="h-6 w-6 text-royal-accent" />
          </div>
        </section>
      )}

      {/* Complete ledger audit */}
      <section className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Database className="h-5 w-5 text-royal-accent" />
            <h2 className="cinzel text-md font-bold text-white tracking-widest uppercase">
              Global Platform Auditor ({allTips.length})
            </h2>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
            <input
              type="text"
              placeholder="Search sender, receiver, message..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full text-xs rounded-xl border border-royal-violet/20 bg-royal-surface/80 pl-9.5 pr-4 py-2.5 text-white placeholder-gray-600 focus:border-royal-accent focus:outline-none"
            />
          </div>
        </div>

        {/* Auditor table logs */}
        <div className="royal-glass p-6 overflow-x-auto min-h-[400px]">
          {isLoading ? (
            <div className="space-y-3 py-10">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-royal-violet/5 rounded-xl border border-royal-violet/10 animate-pulse" />
              ))}
            </div>
          ) : filteredTips.length === 0 ? (
            <div className="text-center py-20 text-gray-500">
              <AlertTriangle className="h-8 w-8 text-gray-700 mx-auto mb-2" />
              <p className="text-sm">No transaction matches your filters.</p>
            </div>
          ) : (
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-royal-violet/25 text-gray-500 font-mono tracking-wider uppercase text-[10px]">
                  <th className="pb-3 font-semibold">ID</th>
                  <th className="pb-3 font-semibold">Sender Account</th>
                  <th className="pb-3 font-semibold">Receiver Account</th>
                  <th className="pb-3 font-semibold">Raw Volume</th>
                  <th className="pb-3 font-semibold">Memo Metadata</th>
                  <th className="pb-3 font-semibold text-right">Route Link</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-royal-violet/10 font-mono">
                {filteredTips.map((tip) => {
                  const isUsdc = tip.token.toLowerCase() === USDC_ADDRESS.toLowerCase();
                  return (
                    <tr key={tip.id.toString()} className="hover:bg-royal-violet/5 transition-colors">
                      <td className="py-4 font-bold text-white">#{tip.id.toString()}</td>
                      <td className="py-4 truncate max-w-[150px] text-royal-accent" title={tip.sender}>
                        {tip.sender}
                      </td>
                      <td className="py-4 truncate max-w-[150px] text-white" title={tip.receiver}>
                        {tip.receiver}
                      </td>
                      <td className="py-4">
                        <div className="flex items-center gap-1.5 align-middle">
                          <span className="font-bold text-white">{formatTipAmount(tip.amount)}</span>
                          <img 
                            src={isUsdc ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                            alt={isUsdc ? 'USDC' : 'EURC'} 
                            className="h-6 w-6 rounded-full object-contain shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[10px] text-royal-accent font-semibold">{isUsdc ? 'USDC' : 'EURC'}</span>
                        </div>
                      </td>
                      <td className="py-4 max-w-[200px] truncate italic text-gray-400 font-sans" title={tip.message}>
                        {tip.message ? `"${tip.message}"` : '-'}
                      </td>
                      <td className="py-4 text-right">
                        <a
                          href={`${arcTestnet.blockExplorers.default.url}/tx/${tip.id}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-royal-accent hover:text-white transition"
                        >
                          Scan Block
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>
    </motion.div>
  );
}
