import { createPublicClient, http, formatUnits } from 'viem';
import { arcTestnet, CONTRACT_ADDRESS, CONTRACT_ABI, OWNER_WALLET, USDC_ADDRESS, EURC_ADDRESS } from './config';

// Export these as well so other pages can import them seamlessly from this module if needed
export { USDC_ADDRESS, EURC_ADDRESS };

// Create a stable public client for reading contract data regardless of wallet state
export const publicClient = createPublicClient({
  chain: arcTestnet,
  transport: http(),
});

export interface TipRecord {
  id: bigint;
  sender: string;
  receiver: string;
  amount: bigint;
  token: string;
  message: string;
  timestamp: bigint;
}

export interface PlatformStats {
  totalTips: bigint;
  totalTippers: bigint;
  totalReceivers: bigint;
  totalUSDCTipped: bigint;
  totalEURCTipped: bigint;
}

export interface LeaderboardEntry {
  address: string;
  usdcAmount: bigint;
  eurcAmount: bigint;
  totalTipsCount?: number;
}

/**
 * Fetches the global stats from the contract.
 * Also parses the total USDC and EURC amounts ever tipped.
 */
export async function fetchPlatformStats(): Promise<PlatformStats> {
  try {
    const rawStats = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getPlatformStats',
    } as any) as [bigint, bigint, bigint];

    const [totalTips, totalTippers, totalReceivers] = rawStats;

    // Loop through tips up to totalTips to measure total USDC and EURC tipped
    let totalUSDCTipped = 0n;
    let totalEURCTipped = 0n;

    if (totalTips > 0n) {
      const maxToScan = Number(totalTips);
      // We can scan up to the last 100 tips to calculate accurate volume
      const startScan = Math.max(1, maxToScan - 100);
      for (let i = maxToScan; i >= startScan; i--) {
        try {
          const tip = await publicClient.readContract({
            address: CONTRACT_ADDRESS,
            abi: CONTRACT_ABI,
            functionName: 'getTip',
            args: [BigInt(i)],
          } as any) as any;
          
          if (tip && tip.token) {
            const tokenAddr = tip.token.toLowerCase();
            if (tokenAddr === USDC_ADDRESS.toLowerCase()) {
              totalUSDCTipped += tip.amount;
            } else if (tokenAddr === EURC_ADDRESS.toLowerCase()) {
              totalEURCTipped += tip.amount;
            }
          }
        } catch (e) {
          // ignore individual scan errors
        }
      }
    }

    return {
      totalTips,
      totalTippers,
      totalReceivers,
      totalUSDCTipped,
      totalEURCTipped,
    };
  } catch (error) {
    console.error('Error fetching platform stats:', error);
    return {
      totalTips: 0n,
      totalTippers: 0n,
      totalReceivers: 0n,
      totalUSDCTipped: 0n,
      totalEURCTipped: 0n,
    };
  }
}

/**
 * Fetches individual tip details by ID.
 */
export async function fetchTipDetails(tipId: bigint): Promise<TipRecord | null> {
  try {
    const rawTip = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getTip',
      args: [tipId],
    } as any) as any;

    if (!rawTip) return null;

    return {
      id: rawTip.id,
      sender: rawTip.sender,
      receiver: rawTip.receiver,
      amount: rawTip.amount,
      token: rawTip.token,
      message: rawTip.message,
      timestamp: rawTip.timestamp,
    };
  } catch (error) {
    console.error(`Error fetching tip ${tipId}:`, error);
    return null;
  }
}

/**
 * Fetches the top recent 10 tips globally.
 */
export async function fetchRecentGlobalTips(): Promise<TipRecord[]> {
  try {
    const tipCount = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'tipCounter',
    } as any) as bigint;

    const count = Number(tipCount);
    if (count === 0) return [];

    const tips: TipRecord[] = [];
    // Fetch last 10 tips
    const start = Math.max(1, count - 9);
    for (let i = count; i >= start; i--) {
      const tip = await fetchTipDetails(BigInt(i));
      if (tip) {
        tips.push(tip);
      }
    }
    return tips;
  } catch (error) {
    console.error('Error fetching recent global tips:', error);
    return [];
  }
}

/**
 * Fetches tips sent by a specific user.
 */
export async function fetchUserSentTips(address: string): Promise<TipRecord[]> {
  try {
    const tipIds = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getSentTips',
      args: [address as `0x${string}`],
    } as any) as bigint[];

    const list: TipRecord[] = [];
    // Retrieve details for top 50 sent tips (reverse order to get recent first)
    const activeIds = [...tipIds].reverse().slice(0, 50);
    for (const id of activeIds) {
      const t = await fetchTipDetails(id);
      if (t) list.push(t);
    }
    return list;
  } catch (error) {
    console.error(`Error in fetchUserSentTips for ${address}:`, error);
    return [];
  }
}

/**
 * Fetches tips received by a specific user.
 */
export async function fetchUserReceivedTips(address: string): Promise<TipRecord[]> {
  try {
    const tipIds = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getReceivedTips',
      args: [address as `0x${string}`],
    } as any) as bigint[];

    const list: TipRecord[] = [];
    const activeIds = [...tipIds].reverse().slice(0, 50);
    for (const id of activeIds) {
      const t = await fetchTipDetails(id);
      if (t) list.push(t);
    }
    return list;
  } catch (error) {
    console.error(`Error in fetchUserReceivedTips for ${address}:`, error);
    return [];
  }
}

/**
 * Fetches Leaderboard Top Receivers
 */
export async function fetchTopReceivers(): Promise<LeaderboardEntry[]> {
  try {
    const dataset = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getTopReceivers',
    } as any) as [string[], bigint[], bigint[]];

    const [addresses, usdcAmounts, eurcAmounts] = dataset;
    const entries: LeaderboardEntry[] = [];
    
    for (let i = 0; i < addresses.length; i++) {
      if (addresses[i] !== '0x0000000000000000000000000000000000000000') {
        entries.push({
          address: addresses[i],
          usdcAmount: usdcAmounts[i],
          eurcAmount: eurcAmounts[i],
        });
      }
    }

    // Sort by combined value or total USDC primarily, then EURC
    return entries.sort((a, b) => {
      const totalValA = a.usdcAmount + a.eurcAmount;
      const totalValB = b.usdcAmount + b.eurcAmount;
      return totalValB > totalValA ? 1 : totalValB < totalValA ? -1 : 0;
    });
  } catch (error) {
    console.error('Error in fetchTopReceivers:', error);
    return [];
  }
}

/**
 * Fetches Leaderboard Top Tippers
 */
export async function fetchTopTippers(): Promise<LeaderboardEntry[]> {
  try {
    const dataset = await publicClient.readContract({
      address: CONTRACT_ADDRESS,
      abi: CONTRACT_ABI,
      functionName: 'getTopTippers',
    } as any) as [string[], bigint[], bigint[]];

    const [addresses, usdcAmounts, eurcAmounts] = dataset;
    const entries: LeaderboardEntry[] = [];

    for (let i = 0; i < addresses.length; i++) {
      if (addresses[i] !== '0x0000000000000000000000000000000000000000') {
        entries.push({
          address: addresses[i],
          usdcAmount: usdcAmounts[i],
          eurcAmount: eurcAmounts[i],
        });
      }
    }

    return entries.sort((a, b) => {
      const totalValA = a.usdcAmount + a.eurcAmount;
      const totalValB = b.usdcAmount + b.eurcAmount;
      return totalValB > totalValA ? 1 : totalValB < totalValA ? -1 : 0;
    });
  } catch (error) {
    console.error('Error in fetchTopTippers:', error);
    return [];
  }
}

/**
 * Formats blockchain amounts back to standard readable string values.
 */
export function formatTipAmount(amount: bigint): string {
  // divide by 10^6
  return parseFloat(formatUnits(amount, 6)).toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 6,
  });
}
