import { useState, useEffect } from 'react';
import { useAccount, useWriteContract, useConfig, useReadContract } from 'wagmi';
import { waitForTransactionReceipt } from 'wagmi/actions';
import { isAddress, parseUnits, formatUnits } from 'viem';
import { Heart, Coins, AlertCircle, Sparkles, CheckCircle2, ArrowRightLeft, ExternalLink } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  CONTRACT_ADDRESS, 
  USDC_ADDRESS, 
  EURC_ADDRESS, 
  ERC20_ABI, 
  CONTRACT_ABI,
  arcTestnet 
} from '../contracts/config';
import { publicClient } from '../contracts/queries';

interface TipCardProps {
  prefilledReceiver?: string;
  onSuccess?: () => void;
}

export default function TipCard({ prefilledReceiver = '', onSuccess }: TipCardProps) {
  const { address: userAddress, isConnected } = useAccount();
  const wagmiConfig = useConfig();
  const { writeContractAsync } = useWriteContract();

  const [receiver, setReceiver] = useState(prefilledReceiver);
  const [token, setToken] = useState<'USDC' | 'EURC'>('USDC');
  const [amountType, setAmountType] = useState<'1' | '5' | '10' | 'custom'>('5');
  const [customAmount, setCustomAmount] = useState('');
  const [message, setMessage] = useState('');

  // UI Flow state
  const [txStep, setTxStep] = useState<
    'idle' | 'validating' | 'approving' | 'waiting_approve' | 'tipping' | 'waiting_tip' | 'success' | 'error'
  >('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [successHash, setSuccessHash] = useState('');

  // Format prefilled receiver when changed from outside
  useEffect(() => {
    if (prefilledReceiver) {
      setReceiver(prefilledReceiver);
    }
  }, [prefilledReceiver]);

  // Calculate tip amount BigInt
  const getAmountRaw = (): { amount: bigint; display: string } => {
    const rawVal = amountType === 'custom' ? customAmount : amountType;
    if (!rawVal || isNaN(Number(rawVal)) || Number(rawVal) <= 0) {
      return { amount: 0n, display: '0' };
    }
    try {
      // Both USDC and EURC are 6 decimals on Arc Testnet
      return { amount: parseUnits(rawVal, 6), display: rawVal };
    } catch {
      return { amount: 0n, display: '0' };
    }
  };

  const { amount: rawAmountBig, display: displayAmount } = getAmountRaw();
  const selectedTokenAddress = token === 'USDC' ? USDC_ADDRESS : EURC_ADDRESS;

  // Read current balance for status
  const currentTokenBalance = useReadContract({
    address: selectedTokenAddress,
    abi: ERC20_ABI,
    functionName: 'balanceOf',
    args: userAddress ? [userAddress as `0x${string}`] : undefined,
  }) as any;

  const handleSendTip = async () => {
    setErrorMsg('');
    setSuccessHash('');

    // Form inputs checks
    if (!isConnected) {
      setErrorMsg('Please connect your crypto wallet to send a tip.');
      return;
    }
    if (!receiver) {
      setErrorMsg('Recipient wallet address is required.');
      return;
    }
    if (!isAddress(receiver)) {
      setErrorMsg('Invalid receiver address. Please provide a valid 0x Ethereum style address.');
      return;
    }
    if (receiver.toLowerCase() === userAddress?.toLowerCase()) {
      setErrorMsg('You cannot send a tip to your own connected address.');
      return;
    }
    if (rawAmountBig <= 0n) {
      setErrorMsg('Tip amount must be greater than zero.');
      return;
    }

    try {
      setTxStep('validating');

      // Check current wallet token balance
      if (currentTokenBalance.data !== undefined) {
        const balValue = currentTokenBalance.data as bigint;
        if (balValue < rawAmountBig) {
          setErrorMsg(
            `Insufficient ${token} Balance. You need ${displayAmount} ${token}, but you only have ${parseFloat(formatUnits(balValue, 6)).toFixed(2)}.`
          );
          setTxStep('idle');
          return;
        }
      }

      // Step 1: Examine spender allowance
      setTxStep('approving');
      const allowance = await publicClient.readContract({
        address: selectedTokenAddress,
        abi: ERC20_ABI,
        functionName: 'allowance',
        args: [userAddress as `0x${string}`, CONTRACT_ADDRESS],
      } as any) as bigint;

      // Step 2: Request token spending approval if necessary
      if (allowance < rawAmountBig) {
        setTxStep('approving');
        // prompt allowance approve
        const approveTx = await writeContractAsync({
          address: selectedTokenAddress,
          abi: ERC20_ABI,
          functionName: 'approve',
          args: [CONTRACT_ADDRESS, rawAmountBig],
        } as any);

        // wait for allowance to be mined
        setTxStep('waiting_approve');
        await waitForTransactionReceipt(wagmiConfig, {
          hash: approveTx,
          confirmations: 1,
        });
      }

      // Step 3: Trigger actual Tip Transaction
      setTxStep('tipping');
      const tipTx = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: CONTRACT_ABI,
        functionName: 'sendTip',
        args: [receiver as `0x${string}`, rawAmountBig, selectedTokenAddress, message],
      } as any);

      // Step 4: Wait for tip receipt confirmation
      setTxStep('waiting_tip');
      const receipt = await waitForTransactionReceipt(wagmiConfig, {
        hash: tipTx,
        confirmations: 1,
      });

      // Success!
      setSuccessHash(receipt.transactionHash);
      setTxStep('success');

      // Reset values
      if (amountType === 'custom') setCustomAmount('');
      setMessage('');

      if (onSuccess) {
        onSuccess();
      }
    } catch (e: any) {
      console.error(e);
      let errMsg = 'Transaction failed. Please make sure you have enough gas fees (USDC) and balance.';
      if (e.message?.includes('User rejected')) {
        errMsg = 'The transaction was rejected in your wallet provider.';
      } else if (e.message) {
        errMsg = e.message.substring(0, 120) + '...';
      }
      setErrorMsg(errMsg);
      setTxStep('idle');
    }
  };

  return (
    <div className="premium-shimmer-card rounded-2xl border border-royal-violet p-6 sm:p-8 w-full max-w-xl mx-auto text-white shadow-[0_0_20px_rgba(139,0,255,0.45)] relative overflow-hidden" id="tip-card-container">
      {/* Light decorative overlay to enhance the royal look */}
      <div className="absolute top-0 right-0 h-16 w-16 bg-gradient-to-br from-white/10 to-transparent pointer-events-none rounded-bl-full z-10" />
      <div className="absolute -bottom-8 -left-8 h-20 w-20 bg-royal-violet/10 blur-xl pointer-events-none z-10" />

      <div className="relative z-10">
        {/* Tip Card Heading */}
        <div className="flex items-center justify-between border-b border-royal-violet/20 pb-4 mb-6">
        <div className="flex items-center gap-3">
          <Heart className="h-6 w-6 text-royal-accent" />
          <span className="cinzel text-lg font-bold tracking-wider text-white">Send tip token</span>
        </div>
        <div className="flex items-center gap-1.5 rounded-full bg-royal-violet/15 border border-royal-violet/20 px-3 py-1 font-mono text-[10px] text-royal-accent">
          <Coins className="h-3 w-3" />
          ARC TESTNET
        </div>
      </div>

      {txStep === 'success' ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center py-8 space-y-6"
        >
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-royal-success/15 border border-royal-success/30 text-royal-success">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <div>
            <h3 className="cinzel text-2xl font-bold text-white tracking-widest">TIP DISPATCHED!</h3>
            <p className="text-gray-400 mt-2 text-sm sm:max-w-md mx-auto flex items-center justify-center gap-1.5 flex-wrap">
              <span>Your tip of</span>
              <span className="font-bold text-white flex items-center gap-1">
                {displayAmount}
                <img 
                  src={token === 'USDC' ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                  alt={token} 
                  className="h-6 w-6 rounded-full object-contain inline-block" 
                  referrerPolicy="no-referrer"
                />
                {token}
              </span>
              <span>was successfully credited to</span>
              <span className="text-royal-accent font-mono text-xs block truncate w-full mt-1">{receiver}</span>
            </p>
          </div>

          <div className="p-4 rounded-xl border border-royal-violet/20 bg-royal-surface/50 max-w-md mx-auto">
            <div className="flex items-center justify-between text-xs text-gray-400 mb-2">
              <span>Transaction Status:</span>
              <span className="text-royal-success font-semibold">Confirmed</span>
            </div>
            <a
              href={`${arcTestnet.blockExplorers.default.url}/tx/${successHash}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center gap-2 text-xs text-royal-accent hover:text-white transition-colors py-1 truncate"
            >
              View on ArcScan
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>

          <button
            onClick={() => setTxStep('idle')}
            className="rounded-xl border border-royal-violet/40 bg-royal-violet/10 px-6 py-2.5 text-xs font-semibold text-white transition hover:bg-royal-violet/20 hover:border-royal-accent"
          >
            Send Another Tip
          </button>
        </motion.div>
      ) : (
        <div className="space-y-6">
          {/* Receiver address */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-300 uppercase tracking-widest flex justify-between">
              <span>Receiver Address</span>
              {receiver && isAddress(receiver) && (
                <span className="text-royal-success font-normal lowercase">Valid Address</span>
              )}
            </label>
            <input
              type="text"
              placeholder="0x..."
              value={receiver}
              onChange={(e) => setReceiver(e.target.value)}
              className="w-full rounded-xl border border-royal-violet/20 bg-royal-surface/60 px-4 py-3.5 font-mono text-sm text-white placeholder-gray-600 focus:border-royal-accent focus:outline-none focus:ring-1 focus:ring-royal-accent transition-all duration-200"
              disabled={txStep !== 'idle' && txStep !== 'error'}
              id="receiver-address-input"
            />
          </div>

          {/* Token toggle select */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Select Token</label>
            <div className="grid grid-cols-2 gap-4">
              {(['USDC', 'EURC'] as const).map((t) => {
                const isSelected = token === t;
                const logoUrl = t === 'USDC' 
                  ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' 
                  : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png';
                return (
                  <button
                    key={t}
                    onClick={() => setToken(t)}
                    type="button"
                    className={`flex items-center justify-center gap-3 rounded-xl py-2.5 px-4 border font-bold text-sm transition-all focus:outline-none cursor-pointer ${
                      isSelected
                        ? 'bg-royal-violet/25 border-royal-accent text-white shadow-[0_0_15px_rgba(139,0,255,0.25)]'
                        : 'border-royal-violet/10 bg-royal-surface/30 text-gray-400 hover:border-royal-violet/30 hover:text-gray-200'
                    }`}
                    disabled={txStep !== 'idle'}
                  >
                    <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${isSelected ? 'bg-royal-accent shadow-[0_0_8px_#8B00FF]' : 'bg-gray-700'}`} />
                    <img 
                      src={logoUrl} 
                      alt={t} 
                      className="h-6 w-6 rounded-full object-contain shrink-0" 
                      referrerPolicy="no-referrer"
                    />
                    <span>{t}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Amount presets */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-xs font-semibold uppercase tracking-widest">
              <span className="text-gray-400 flex items-center gap-1">
                Select Amount (
                <img 
                  src={token === 'USDC' ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                  alt={token} 
                  className="h-6 w-6 rounded-full object-contain inline-block" 
                  referrerPolicy="no-referrer"
                />
                {token})
              </span>
              {userAddress && (
                <span className="text-gray-500 lowercase font-mono flex items-center gap-1">
                  balance:{' '}
                  {currentTokenBalance.isLoading
                    ? '...'
                    : (
                      <span className="inline-flex items-center gap-1 font-bold text-gray-300">
                        {parseFloat(formatUnits((currentTokenBalance.data as bigint) || 0n, 6)).toFixed(2)}
                        <img 
                          src={token === 'USDC' ? 'https://assets.coingecko.com/coins/images/6319/small/usdc.png' : 'https://assets.coingecko.com/coins/images/26045/small/euro-coin.png'} 
                          alt={token} 
                          className="h-6 w-6 rounded-full object-contain inline-block" 
                          referrerPolicy="no-referrer"
                        />
                        {token}
                      </span>
                    )}
                </span>
              )}
            </div>
            
            <div className="grid grid-cols-4 gap-3">
              {(['1', '5', '10'] as const).map((preset) => {
                const isSelected = amountType === preset;
                return (
                  <button
                    key={preset}
                    onClick={() => setAmountType(preset)}
                    type="button"
                    className={`orbitron rounded-xl py-3 text-center text-sm font-bold border transition ${
                      isSelected
                        ? 'bg-gradient-to-r from-royal-violet to-violet-500 border-royal-accent text-white'
                        : 'border-royal-violet/15 bg-royal-surface/50 text-gray-400 hover:border-royal-violet/40 hover:text-white'
                    }`}
                    disabled={txStep !== 'idle'}
                  >
                    {preset}
                  </button>
                );
              })}
              <button
                onClick={() => setAmountType('custom')}
                type="button"
                className={`rounded-xl py-3 text-center text-sm font-semibold border transition ${
                  amountType === 'custom'
                    ? 'bg-gradient-to-r from-royal-violet to-violet-500 border-royal-accent text-white'
                    : 'border-royal-violet/15 bg-royal-surface/50 text-gray-400 hover:border-royal-violet/40 hover:text-white'
                }`}
                disabled={txStep !== 'idle'}
              >
                Custom
              </button>
            </div>

            {/* Custom Amount Field */}
            <AnimatePresence>
              {amountType === 'custom' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden mt-3"
                >
                  <input
                    type="number"
                    step="any"
                    placeholder="Enter custom amount..."
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value)}
                    className="w-full rounded-xl border border-royal-violet/20 bg-royal-surface/80 px-4 py-3 orbitron text-sm font-bold text-white focus:border-royal-accent focus:outline-none focus:ring-1 focus:ring-royal-accent"
                    disabled={txStep !== 'idle'}
                  />
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Optional Message */}
          <div className="space-y-2">
            <label className="text-xs font-semibold text-gray-400 uppercase tracking-widest">
              Private Message <span className="text-gray-600 text-[10px] lowercase">(optional)</span>
            </label>
            <textarea
              maxLength={200}
              placeholder="Leave a message along with your tip... (max 200 chars)"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-xl border border-royal-violet/20 bg-royal-surface/60 px-4 py-3 text-sm text-white placeholder-gray-600 focus:border-royal-accent focus:outline-none focus:ring-1 focus:ring-royal-accent transition h-20 resize-none"
              disabled={txStep !== 'idle'}
              id="message-input"
            />
          </div>

          {/* Error Banner */}
          {errorMsg && (
            <div className="flex gap-2 rounded-xl bg-royal-danger/10 border border-royal-danger/30 p-4 text-xs text-royal-danger" id="tip-error-banner">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
              <div>{errorMsg}</div>
            </div>
          )}

          {/* Tipping Transaction Flow Indicators */}
          {txStep !== 'idle' && (
            <div className="p-4 rounded-xl bg-royal-violet/10 border border-royal-violet/20 space-y-3.5 text-xs text-gray-300">
              <div className="flex items-center justify-between font-semibold border-b border-royal-violet/10 pb-2">
                <span className="flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-royal-accent animate-spin" />
                  Routing Transaction
                </span>
                <span className="text-royal-accent font-mono uppercase">
                  {txStep === 'validating' && 'Verifying...'}
                  {txStep === 'approving' && 'Approve Spend...'}
                  {txStep === 'waiting_approve' && 'Mining Approve...'}
                  {txStep === 'tipping' && 'Confirming Send...'}
                  {txStep === 'waiting_tip' && 'Mining Tip...'}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-4 text-[10px]">
                <div className={`flex items-center gap-2 ${
                  txStep === 'approving' || txStep === 'waiting_approve' ? 'text-royal-accent font-bold animate-pulse' : 
                  txStep === 'tipping' || txStep === 'waiting_tip' ? 'text-green-500' : 'text-gray-500'
                }`}>
                  <div className={`h-1.5 w-1.5 rounded-full ${
                    txStep === 'approving' || txStep === 'waiting_approve' ? 'bg-royal-accent' : 
                    txStep === 'tipping' || txStep === 'waiting_tip' ? 'bg-green-500' : 'bg-gray-700'
                  }`} />
                  1. Token Approval
                </div>
                <div className={`flex items-center gap-2 ${
                  txStep === 'tipping' || txStep === 'waiting_tip' ? 'text-royal-accent font-bold animate-pulse' : 'text-gray-500'
                }`}>
                  <div className={`h-1.5 w-1.5 rounded-full ${
                    txStep === 'tipping' || txStep === 'waiting_tip' ? 'bg-royal-accent' : 'bg-gray-700'
                  }`} />
                  2. Route Tip
                </div>
              </div>
            </div>
          )}

          {/* Action button */}
          <button
            onClick={handleSendTip}
            disabled={txStep !== 'idle' || (amountType === 'custom' && !customAmount)}
            className="w-full text-center relative group overflow-hidden rounded-xl bg-gradient-to-r from-royal-violet to-[#aa4cff] py-4 text-sm font-bold tracking-widest text-white uppercase shadow-[0_4px_20px_rgba(139,0,255,0.35)] transition-all duration-300 hover:shadow-[0_0_30px_#8B00FF] disabled:opacity-50 disabled:shadow-none cursor-pointer flex justify-center items-center gap-2.5"
            id="send-tip-action-button"
          >
            <ArrowRightLeft className="h-4 w-4 text-royal-accent animate-pulse" />
            {txStep === 'idle' ? `Send ${displayAmount} ${token} Tip` : 'Processing Ledger Block...'}
            
            {/* Elegant glowing border highlight on hover */}
            <div className="absolute inset-0 border border-white/20 rounded-xl pointer-events-none group-hover:border-white/50 transition-all duration-300" />
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
