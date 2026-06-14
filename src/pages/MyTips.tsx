import { useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { Copy, Share2, Wallet, ArrowUpRight, ArrowDownLeft, Calendar, Coins, ExternalLink, MessageSquare, Check, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  fetchUserSentTips, 
  fetchUserReceivedTips, 
  TipRecord, 
  formatTipAmount,
  USDC_ADDRESS
} from '../contracts/queries';
import { arcTestnet } from '../contracts/config';

export default function MyTips() {
  const { address: userAddress, isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'sent' | 'received'>('sent');
  
  const [sentTips, setSentTips] = useState<TipRecord[]>([]);
  const [receivedTips, setReceivedTips] = useState<TipRecord[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load user tipping history
  const loadHistory = async () => {
    if (!userAddress) return;
    setIsLoading(true);
    try {
      const [sent, received] = await Promise.all([
        fetchUserSentTips(userAddress),
        fetchUserReceivedTips(userAddress)
      ]);
      setSentTips(sent);
      setReceivedTips(received);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (isConnected && userAddress) {
      loadHistory();
    }
  }, [isConnected, userAddress]);

  // Compute stats for received tips
  const calculateTotalReceived = () => {
    let usdc = 0n;
    let eurc = 0n;
    receivedTips.forEach((tip) => {
      const isUsdc = tip.token.toLowerCase() === USDC_ADDRESS.toLowerCase();
      if (isUsdc) {
        usdc += tip.amount;
      } else {
        eurc += tip.amount;
      }
    });
    return { usdc, eurc };
  };

  const { usdc: totalUSDCReceived, eurc: totalEURCReceived } = calculateTotalReceived();

  // Custom deep link path
  const deepLinkUrl = userAddress 
    ? `${window.location.origin}/#/tip/${userAddress}` 
    : 'https://colossal.app/tip/0x...';

  const copyToClipboard = () => {
    navigator.clipboard.writeText(deepLinkUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareOnX = () => {
    const text = `Tip me on Colossal, the premium decentralized tip platform on Arc Testnet! Support my contributions directly with USDC or EURC:`;
    const xUrl = `https://x.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(deepLinkUrl)}`;
    window.open(xUrl, '_blank');
  };

  const truncateAddr = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  if (!isConnected) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 text-center space-y-6" id="my-tips-no-wallet">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-royal-violet/10 border border-royal-violet/20 text-royal-accent">
          <Wallet className="h-8 w-8" />
        </div>
        <div className="space-y-2">
          <h2 className="cinzel text-2xl font-bold tracking-widest text-white">LEDGER LOCK</h2>
          <p className="text-sm text-gray-500 max-w-sm mx-auto">
            Please connect your wallet to access personal tip logs, total revenue statistics, and personalized sharing keys.
          </p>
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
      id="my-tips-dashboard"
    >
      {/* Page header */}
      <section className="flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-royal-violet/10 pb-8">
        <div>
          <h1 className="cinzel text-3xl font-black tracking-widest text-white uppercase">My Tipping Ledger</h1>
          <p className="text-gray-500 text-xs mt-1 font-mono uppercase">
            Personal Account Ledger : <span className="text-royal-accent select-all">{userAddress}</span>
          </p>
        </div>

        {/* Share Section card */}
        <div className="royal-glass p-4 inline-flex flex-col sm:flex-row items-center gap-4 self-start max-w-md w-full">
          <div className="flex-grow w-full">
            <span className="text-[9px] font-semibold text-gray-500 uppercase tracking-widest block mb-1">
              Your custom Tip Link
            </span>
            <input
              type="text"
              readOnly
              value={deepLinkUrl}
              className="w-full text-xs font-mono text-royal-accent bg-royal-surface/50 border border-royal-violet/15 rounded-lg px-2.5 py-2 focus:outline-none"
            />
          </div>
          <div className="flex gap-2 w-full sm:w-auto shrink-0 mt-3 sm:mt-0">
            <button
              onClick={copyToClipboard}
              className="flex-grow sm:flex-grow-0 flex items-center justify-center h-10 w-10 sm:w-11 rounded-lg border border-royal-violet/20 bg-royal-surface/80 text-gray-300 hover:text-white hover:border-royal-accent transition"
              title="Copy tip link"
            >
              {copied ? <Check className="h-4 w-4 text-royal-success" /> : <Copy className="h-4 w-4" />}
            </button>
            <button
              onClick={shareOnX}
              className="flex-grow sm:flex-grow-0 flex items-center justify-center h-10 px-4 rounded-lg bg-royal-violet/20 border border-royal-violet/40 hover:border-royal-accent text-white font-semibold text-xs gap-2 transition"
            >
              <Share2 className="h-3.5 w-3.5" />
              Share on X
            </button>
          </div>
        </div>
      </section>

      {/* Stats row & Tabs layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Stats list (Received overview stats) */}
        <div className="lg:col-span-4 space-y-6">
          <div className="royal-glass p-6 space-y-6">
            <h3 className="cinzel text-xs font-bold text-white tracking-widest uppercase border-b border-royal-violet/15 pb-3">
              Tip Revenue Summary
            </h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center bg-royal-surface/40 p-4 rounded-xl border border-royal-violet/10">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-mono flex items-center gap-1.5 mb-1">
                    <img 
                      src="https://assets.coingecko.com/coins/images/6319/small/usdc.png" 
                      alt="USDC" 
                      className="h-6 w-6 rounded-full object-contain shrink-0" 
                      referrerPolicy="no-referrer"
                    />
                    USDC Received
                  </span>
                  <div className="orbitron text-lg font-bold text-white">
                    {isLoading ? '...' : formatTipAmount(totalUSDCReceived)}
                  </div>
                </div>
                <Coins className="h-5 w-5 text-emerald-400" />
              </div>

              <div className="flex justify-between items-center bg-royal-surface/40 p-4 rounded-xl border border-royal-violet/10">
                <div>
                  <span className="text-[10px] text-gray-500 uppercase font-mono flex items-center gap-1.5 mb-1">
                    <img 
                      src="https://assets.coingecko.com/coins/images/26045/small/euro-coin.png" 
                      alt="EURC" 
                      className="h-6 w-6 rounded-full object-contain shrink-0" 
                      referrerPolicy="no-referrer"
                    />
                    EURC Received
                  </span>
                  <div className="orbitron text-lg font-bold text-white">
                    {isLoading ? '...' : formatTipAmount(totalEURCReceived)}
                  </div>
                </div>
                <Coins className="h-5 w-5 text-sky-400" />
              </div>
            </div>

            <div className="rounded-xl border border-royal-accent/10 bg-royal-accent/5 p-4 flex gap-3 text-xs text-royal-accent">
              <Sparkles className="h-4 w-4 shrink-0 mt-0.5" />
              <p className="font-medium leading-relaxed">
                Add your custom Tip Link to your GitHub profile, Twitter bio, or blog so anyone can award you USDC or EURC on Arc instantly!
              </p>
            </div>
          </div>
        </div>

        {/* Right ledger tables */}
        <div className="lg:col-span-8 space-y-6">
          {/* Tabs navigation */}
          <div className="flex border-b border-royal-violet/10">
            <button
              onClick={() => setActiveTab('sent')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition ${
                activeTab === 'sent'
                  ? 'border-royal-violet text-white font-black'
                  : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <ArrowUpRight className="h-4 w-4" />
              Sent Tips ({sentTips.length})
            </button>
            <button
              onClick={() => setActiveTab('received')}
              className={`flex items-center gap-2 px-6 py-3 text-sm font-semibold tracking-wider uppercase border-b-2 transition ${
                activeTab === 'received'
                  ? 'border-royal-violet text-white font-black'
                  : 'border-transparent text-gray-500 hover:text-white'
              }`}
            >
              <ArrowDownLeft className="h-4 w-4" />
              Received Tips ({receivedTips.length})
            </button>
          </div>

          <div className="royal-glass p-6 min-h-[400px]">
            {isLoading ? (
              <div className="space-y-4 py-16">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-14 bg-royal-violet/10 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : (
              <AnimatePresence mode="wait">
                {activeTab === 'sent' ? (
                  <motion.div
                    key="sent-section"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {sentTips.length === 0 ? (
                      <div className="text-center py-20 text-gray-500">
                        <ArrowUpRight className="h-8 w-8 text-gray-700 mx-auto mb-3" />
                        <p className="text-sm">No tips sent yet from this wallet.</p>
                        <p className="text-xs text-gray-600 mt-1">Send your first tip directly from the home panel!</p>
                      </div>
                    ) : (
                      sentTips.map((tip) => {
                        const isUsdc = tip.token.toLowerCase() === USDC_ADDRESS.toLowerCase();
                        return (
                          <div
                            key={tip.id.toString()}
                            className="bg-royal-surface/50 border border-royal-violet/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-gray-500">To Receiver:</span>
                                <span className="font-mono text-royal-accent font-semibold">{tip.receiver}</span>
                              </div>
                              {tip.message && (
                                <div className="mt-1 flex gap-2 items-start bg-royal-surface p-2 rounded-lg border border-royal-violet/5">
                                  <MessageSquare className="h-3 w-3 text-gray-500 shrink-0 mt-0.5" />
                                  <p className="text-xs text-gray-400 font-sans italic">"{tip.message}"</p>
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 text-[10px] text-gray-500 pt-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(Number(tip.timestamp) * 1000).toLocaleString()}
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div className="orbitron text-sm font-bold text-white flex items-center justify-end gap-1.5 align-middle">
                                <span>{formatTipAmount(tip.amount)}</span>
                                <img 
                                  src={isUsdc ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                                  alt={isUsdc ? 'USDC' : 'EURC'} 
                                  className="h-6 w-6 rounded-full object-contain shrink-0" 
                                  referrerPolicy="no-referrer"
                                />
                                <span className="text-[10px] text-royal-accent">{isUsdc ? 'USDC' : 'EURC'}</span>
                              </div>
                              <a
                                href={`${arcTestnet.blockExplorers.default.url}/tx/${tip.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] text-gray-600 hover:text-white flex items-center justify-end gap-1 mt-1 transition"
                              >
                                Tx Hash
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </motion.div>
                ) : (
                  <motion.div
                    key="received-section"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="space-y-4"
                  >
                    {receivedTips.length === 0 ? (
                      <div className="text-center py-20 text-gray-500">
                        <ArrowDownLeft className="h-8 w-8 text-gray-700 mx-auto mb-3" />
                        <p className="text-sm">No tips received yet.</p>
                        <p className="text-xs text-gray-600 mt-1">Share your public tip link to get discovered!</p>
                      </div>
                    ) : (
                      receivedTips.map((tip) => {
                        const isUsdc = tip.token.toLowerCase() === USDC_ADDRESS.toLowerCase();
                        return (
                          <div
                            key={tip.id.toString()}
                            className="bg-royal-surface/50 border border-royal-violet/10 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2 text-xs">
                                <span className="text-gray-500">From Sender:</span>
                                <span className="font-mono text-royal-accent font-semibold">{tip.sender}</span>
                              </div>
                              {tip.message && (
                                <div className="mt-1 flex gap-2 items-start bg-royal-surface p-2 rounded-lg border border-royal-violet/5">
                                  <MessageSquare className="h-3 w-3 text-gray-500 shrink-0 mt-0.5" />
                                  <p className="text-xs text-gray-400 font-sans italic">"{tip.message}"</p>
                                </div>
                              )}
                              <div className="flex items-center gap-1.5 text-[10px] text-gray-500 pt-1">
                                <Calendar className="h-3 w-3" />
                                {new Date(Number(tip.timestamp) * 1000).toLocaleString()}
                              </div>
                            </div>

                            <div className="text-right shrink-0">
                              <div className="orbitron text-sm font-bold text-white flex items-center justify-end gap-1.5 align-middle">
                                <span>{formatTipAmount(tip.amount)}</span>
                                <img 
                                  src={isUsdc ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                                  alt={isUsdc ? 'USDC' : 'EURC'} 
                                  className="h-6 w-6 rounded-full object-contain shrink-0" 
                                  referrerPolicy="no-referrer"
                                />
                                <span className="text-[10px] text-royal-accent">{isUsdc ? 'USDC' : 'EURC'}</span>
                              </div>
                              <a
                                href={`${arcTestnet.blockExplorers.default.url}/tx/${tip.id}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-[10px] text-gray-600 hover:text-white flex items-center justify-end gap-1 mt-1 transition"
                              >
                                Tx Hash
                                <ExternalLink className="h-2.5 w-2.5" />
                              </a>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>

      </div>
    </motion.div>
  );
}
