import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { isAddress } from 'viem';
import { ArrowLeft, Coins, Heart, MessageSquare, Calendar, Copy, Check, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';
import { 
  fetchUserReceivedTips, 
  TipRecord, 
  formatTipAmount, 
  USDC_ADDRESS 
} from '../contracts/queries';
import TipCard from '../components/TipCard';
import Confetti from '../components/Confetti';

export default function TipProfile() {
  const { address } = useParams<{ address: string }>();
  const [receivedTips, setReceivedTips] = useState<TipRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);

  const isValid = address && isAddress(address);

  const loadProfileData = async () => {
    if (!address || !isValid) return;
    setIsLoading(true);
    try {
      const list = await fetchUserReceivedTips(address);
      setReceivedTips(list);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProfileData();
  }, [address]);

  const handleTipperSuccess = () => {
    setConfettiActive(true);
    loadProfileData();
  };

  // Compute total volume received details
  const getVolumeReceived = () => {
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

  const { usdc: usdcVol, eurc: eurcVol } = getVolumeReceived();

  const truncateAddr = (addr: string) => {
    if (!addr) return '';
    return `${addr.substring(0, 8)}...${addr.substring(addr.length - 6)}`;
  };

  const copyAddress = () => {
    if (!address) return;
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!isValid) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-6" id="profile-invalid">
        <h2 className="cinzel text-xl font-bold text-royal-danger uppercase tracking-widest">
          Invalid Workspace Address
        </h2>
        <p className="text-gray-500 text-sm">
          The requested profile link is not associated with a valid Ethereum wallet address structure.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 rounded-xl bg-royal-surface border border-royal-violet/30 px-6 py-2.5 text-xs text-gray-300 hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Return Home
        </Link>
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
      id={`tip-profile-${address.toLowerCase()}`}
    >
      <Confetti active={confettiActive} onComplete={() => setConfettiActive(false)} />

      {/* Back to home anchor */}
      <div className="flex">
        <Link
          to="/"
          className="flex items-center gap-2 text-xs text-gray-400 hover:text-white transition"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Platform Directory
        </Link>
      </div>

      {/* Header Profile Dashboard */}
      <section className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Profile Stats & History */}
        <div className="md:col-span-6 space-y-6">
          <div className="royal-glass p-6 sm:p-8 space-y-6">
            
            {/* Header info */}
            <div className="space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-royal-violet/10 border border-royal-violet/35 px-3 py-1 text-[10px] text-royal-accent font-semibold tracking-wider uppercase">
                <Sparkles className="h-3 w-3" />
                ACTIVE CONTRIBUTOR PROTOCOL
              </div>
              
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <h2 className="orbitron text-xl sm:text-2xl font-black text-white" title={address}>
                  {truncateAddr(address)}
                </h2>
                
                <button
                  onClick={copyAddress}
                  className="flex items-center gap-1.5 rounded-lg border border-royal-violet/20 bg-royal-surface/50 px-3 py-1.5 text-xs text-gray-400 hover:text-white hover:border-royal-accent transition"
                >
                  {copied ? (
                    <>
                      <Check className="h-3 w-3 text-royal-success" />
                      <span className="text-royal-success">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy Wallet</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Total Tips Stats */}
            <div className="border-t border-royal-violet/15 pt-6 space-y-4">
              <span className="text-[10px] font-semibold text-gray-400 uppercase tracking-widest block">
                Total Contributions Accrued
              </span>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-royal-surface/50 p-4 rounded-xl border border-royal-violet/10">
                  <span className="text-[9px] text-gray-500 uppercase font-semibold flex items-center gap-1.5 mb-1">
                    <img 
                      src="https://assets.coingecko.com/coins/images/6319/small/usdc.png" 
                      alt="USDC" 
                      className="h-6 w-6 rounded-full object-contain" 
                      referrerPolicy="no-referrer"
                    />
                    USDC Volume
                  </span>
                  <div className="orbitron text-base font-bold text-white">
                    {isLoading ? '...' : `${formatTipAmount(usdcVol)}`}
                  </div>
                </div>

                <div className="bg-royal-surface/50 p-4 rounded-xl border border-royal-violet/10">
                  <span className="text-[9px] text-gray-500 uppercase font-semibold flex items-center gap-1.5 mb-1">
                    <img 
                      src="https://assets.coingecko.com/coins/images/26045/small/euro-coin.png" 
                      alt="EURC" 
                      className="h-6 w-6 rounded-full object-contain" 
                      referrerPolicy="no-referrer"
                    />
                    EURC Volume
                  </span>
                  <div className="orbitron text-base font-bold text-white">
                    {isLoading ? '...' : `${formatTipAmount(eurcVol)}`}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recipient Received Tips list */}
          <div className="space-y-4">
            <h3 className="cinzel text-xs font-bold text-white tracking-widest uppercase px-1">
              Recent Profile Tip History ({receivedTips.length})
            </h3>

            <div className="royal-glass p-5 max-h-[350px] overflow-y-auto space-y-3">
              {isLoading ? (
                <div className="space-y-3 animate-pulse">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} className="h-14 bg-royal-violet/5 rounded-xl border border-royal-violet/10" />
                  ))}
                </div>
              ) : receivedTips.length === 0 ? (
                <div className="text-center py-12 text-gray-500">
                  <Heart className="h-6 w-6 text-gray-800 mx-auto mb-2" />
                  <p className="text-xs">No tip records found for this user.</p>
                </div>
              ) : (
                receivedTips.map((tip) => {
                  const isUsdc = tip.token.toLowerCase() === USDC_ADDRESS.toLowerCase();
                  return (
                    <div
                      key={tip.id.toString()}
                      className="bg-royal-surface/30 border border-royal-violet/5 rounded-xl p-3.5 space-y-2 flex flex-col sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="space-y-1">
                        <div className="text-xs flex items-center gap-1">
                          <span className="text-gray-500">From:</span>
                          <span className="font-mono text-royal-accent font-medium truncate max-w-[120px]" title={tip.sender}>
                            {truncateAddr(tip.sender)}
                          </span>
                        </div>
                        {tip.message && (
                          <div className="flex gap-1.5 items-start bg-royal-bg/40 p-1.5 rounded border border-royal-violet/5 text-[11px] text-gray-400 italic">
                            <MessageSquare className="h-2.5 w-2.5 text-gray-500 mt-0.5" />
                            <span>"{tip.message}"</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1 text-[9px] text-gray-500">
                          <Calendar className="h-2.5 w-2.5" />
                          {new Date(Number(tip.timestamp) * 1000).toLocaleDateString()}
                        </div>
                      </div>

                       <div className="text-right shrink-0">
                        <span className="orbitron text-xs font-bold text-white flex items-center justify-end gap-1.5 leading-none">
                          <span>{formatTipAmount(tip.amount)}</span>
                          <img 
                            src={isUsdc ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                            alt={isUsdc ? 'USDC' : 'EURC'} 
                            className="h-6 w-6 rounded-full object-contain shrink-0" 
                            referrerPolicy="no-referrer"
                          />
                          <span className="text-[9px] text-royal-accent font-bold align-middle">{isUsdc ? 'USDC' : 'EURC'}</span>
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Side: prefabricated direct TIP forms */}
        <div className="md:col-span-6">
          <TipCard prefilledReceiver={address} onSuccess={handleTipperSuccess} />
        </div>

      </section>
    </motion.div>
  );
}
