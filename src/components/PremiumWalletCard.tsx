import { useState } from 'react';
import { useAccount, useDisconnect, useReadContract } from 'wagmi';
import { formatUnits } from 'viem';
import { Crown, LogOut, Copy, Check, ExternalLink, Sparkles, Shield, Coins } from 'lucide-react';
import { USDC_ADDRESS, EURC_ADDRESS, ERC20_ABI, arcTestnet } from '../contracts/config';

export default function PremiumWalletCard() {
  const { address, isConnected } = useAccount();
  const { disconnect } = useDisconnect();
  const [copied, setCopied] = useState(false);

  // Read USDC balance
  const { data: usdcBal, isLoading: usdcLoading } = useReadContract({
    address: USDC_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address as `0x${string}`] : undefined,
  }) as any;

  // Read EURC balance
  const { data: eurcBal, isLoading: eurcLoading } = useReadContract({
    address: EURC_ADDRESS,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: address ? [address as `0x${string}`] : undefined,
  }) as any;

  if (!isConnected || !address) return null;

  const truncateAddress = (addr: string) => {
    return `${addr.substring(0, 6)}...${addr.substring(addr.length - 4)}`;
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formattedUSDC = usdcBal !== undefined 
    ? parseFloat(formatUnits(usdcBal as bigint, 6)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '0.00';

  const formattedEURC = eurcBal !== undefined 
    ? parseFloat(formatUnits(eurcBal as bigint, 6)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    : '0.00';

  return (
    <div 
      className="premium-shimmer-card rounded-2xl border border-royal-violet p-5 text-white shadow-[0_0_20px_rgba(139,0,255,0.45)] relative overflow-hidden" 
      id="premium-connected-wallet-card"
    >
      {/* Light decorative overlay to enhance the royal look */}
      <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-br from-white/10 to-transparent pointer-events-none rounded-bl-full" />
      <div className="absolute -bottom-8 -left-8 h-20 w-20 bg-royal-violet/10 blur-xl pointer-events-none" />

      {/* Card Header with Crown & Address */}
      <div className="flex items-center justify-between border-b border-white/10 pb-3.5 mb-4 relative z-10">
        <div className="flex items-center gap-2">
          {/* Royal gold-violet Crown icon */}
          <div className="relative">
            <Crown className="h-5 w-5 text-amber-400 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.6)] animate-pulse" />
            <Sparkles className="absolute -top-1 -right-1 h-2.5 w-2.5 text-white animate-ping" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-xs font-black tracking-wider text-white select-all">
                {truncateAddress(address)}
              </span>
              <button 
                onClick={copyAddress}
                className="text-gray-400 hover:text-white transition p-1 rounded hover:bg-white/5"
                title="Copy address"
              >
                {copied ? <Check className="h-3 w-3 text-royal-success" /> : <Copy className="h-3 w-3" />}
              </button>
            </div>
            <span className="text-[9px] font-semibold text-amber-300 tracking-widest uppercase flex items-center gap-1 mt-0.5">
              <Shield className="h-2 w-2 text-amber-300" />
              ROYAL MEMBER
            </span>
          </div>
        </div>

        <a
          href={`${arcTestnet.blockExplorers.default.url}/address/${address}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-gray-400 hover:text-white transition p-1.5 rounded-lg bg-white/5 hover:bg-white/10"
          title="View on Explorer"
        >
          <ExternalLink className="h-3 w-3" />
        </a>
      </div>

      {/* Balances Area */}
      <div className="space-y-3 relative z-10">
        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest block mb-1">
          Your Treasury Coordinates
        </span>

        {/* USDC Row */}
        <div className="flex items-center justify-between rounded-xl bg-black/40 border border-white/5 p-3 hover:border-royal-violet/30 transition-all duration-300">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Coins className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 font-medium block">USDC Balance</span>
              <strong className="orbitron text-sm font-bold text-white leading-none">
                {usdcLoading ? '...' : formattedUSDC}
              </strong>
            </div>
          </div>
          <span className="text-[10px] font-bold text-emerald-400 orbitron flex items-center gap-1.5 bg-black/20 px-2 py-1 rounded-lg">
            <img 
              src="https://assets.coingecko.com/coins/images/6319/small/usdc.png" 
              alt="USDC" 
              className="h-6 w-6 rounded-full object-contain"
              referrerPolicy="no-referrer"
            />
            USDC
          </span>
        </div>

        {/* EURC Row */}
        <div className="flex items-center justify-between rounded-xl bg-black/40 border border-white/5 p-3 hover:border-royal-violet/30 transition-all duration-300">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <Coins className="h-4 w-4" />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 font-medium block">EURC Balance</span>
              <strong className="orbitron text-sm font-bold text-white leading-none">
                {eurcLoading ? '...' : formattedEURC}
              </strong>
            </div>
          </div>
          <span className="text-[10px] font-bold text-sky-400 orbitron flex items-center gap-1.5 bg-black/20 px-2 py-1 rounded-lg">
            <img 
              src="https://assets.coingecko.com/coins/images/26045/small/euro-coin.png" 
              alt="EURC" 
              className="h-6 w-6 rounded-full object-contain"
              referrerPolicy="no-referrer"
            />
            EURC
          </span>
        </div>
      </div>

      {/* Disconnect Control */}
      <div className="mt-4 pt-4 border-t border-white/10 relative z-10">
        <button
          onClick={() => disconnect()}
          className="w-full flex items-center justify-center gap-2 rounded-xl bg-white/5 hover:bg-royal-danger/10 border border-white/15 hover:border-royal-danger/30 py-3 text-xs font-bold tracking-widest uppercase text-white hover:text-royal-danger transition-all duration-300 cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          Disconnect Ledger
        </button>
      </div>
    </div>
  );
}
