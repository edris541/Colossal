import { getDefaultConfig } from '@rainbow-me/rainbowkit';
import { http, defineChain } from 'viem';

export const arcTestnet = defineChain({
  id: 5042002,
  name: 'Arc Testnet',
  nativeCurrency: {
    decimals: 6,
    name: 'USDC',
    symbol: 'USDC',
  },
  rpcUrls: {
    default: {
      http: ['https://rpc.testnet.arc.network'],
    },
  },
  blockExplorers: {
    default: {
      name: 'ArcScan',
      url: 'https://testnet.arcscan.app',
    },
  },
});

export const WALLET_CONNECT_PROJECT_ID = '14c618dde4bdc92253091887e71196af';

export const config = getDefaultConfig({
  appName: 'Colossal',
  projectId: WALLET_CONNECT_PROJECT_ID,
  chains: [arcTestnet],
  transports: {
    [arcTestnet.id]: http(),
  },
  ssr: false,
});

export const CONTRACT_ADDRESS = '0xe18C37260A480742F025a369A4822696A0B90Dc0' as const;
export const OWNER_WALLET = '0xcdebda91e2e9e4cec3a5ed7295dcfad1a1d5b733' as const;
export const USDC_ADDRESS = '0x3600000000000000000000000000000000000000' as const;
export const EURC_ADDRESS = '0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a' as const;

export const CONTRACT_ABI = [
  {
    "inputs": [],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "inputs": [
      {"name": "receiver", "type": "address"},
      {"name": "amount", "type": "uint256"},
      {"name": "token", "type": "address"},
      {"name": "message", "type": "string"}
    ],
    "name": "sendTip",
    "outputs": [],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [{"name": "tipId", "type": "uint256"}],
    "name": "getTip",
    "outputs": [
      {
        "components": [
          {"name": "id", "type": "uint256"},
          {"name": "sender", "type": "address"},
          {"name": "receiver", "type": "address"},
          {"name": "amount", "type": "uint256"},
          {"name": "token", "type": "address"},
          {"name": "message", "type": "string"},
          {"name": "timestamp", "type": "uint256"}
        ],
        "name": "",
        "type": "tuple"
      }
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"name": "user", "type": "address"}],
    "name": "getSentTips",
    "outputs": [{"name": "", "type": "uint256[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"name": "user", "type": "address"}],
    "name": "getReceivedTips",
    "outputs": [{"name": "", "type": "uint256[]"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTopReceivers",
    "outputs": [
      {"name": "", "type": "address[]"},
      {"name": "", "type": "uint256[]"},
      {"name": "", "type": "uint256[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getTopTippers",
    "outputs": [
      {"name": "", "type": "address[]"},
      {"name": "", "type": "uint256[]"},
      {"name": "", "type": "uint256[]"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "getPlatformStats",
    "outputs": [
      {"name": "_totalTips", "type": "uint256"},
      {"name": "_totalTippers", "type": "uint256"},
      {"name": "_totalReceivers", "type": "uint256"}
    ],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "tipCounter",
    "outputs": [{"name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "owner",
    "outputs": [{"name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  }
] as const;

export const ERC20_ABI = [
  {
    "constant": false,
    "inputs": [
      {"name": "spender", "type": "address"},
      {"name": "value", "type": "uint256"}
    ],
    "name": "approve",
    "outputs": [{"name": "", "type": "bool"}],
    "payable": false,
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [
      {"name": "owner", "type": "address"},
      {"name": "spender", "type": "address"}
    ],
    "name": "allowance",
    "outputs": [{"name": "", "type": "uint256"}],
    "payable": false,
    "stateMutability": "view",
    "type": "function"
  },
  {
    "constant": true,
    "inputs": [{"name": "owner", "type": "address"}],
    "name": "balanceOf",
    "outputs": [{"name": "balance", "type": "uint256"}],
    "payable": false,
    "stateMutability": "view",
    "type": "function"
  }
] as const;
