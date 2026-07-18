# Colossal

Tip Anyone. Anywhere. On Arc.

## What This Is

Colossal is a peer-to-peer tipping protocol built on Arc Testnet. It lets anyone send USDC or EURC directly to another wallet, with an optional message attached, and have that transaction permanently recorded on-chain. There's no platform account required, no signup, no custody of funds at any point — the sender's wallet talks directly to the receiver's wallet, with the contract only acting as a public ledger of who tipped whom, how much, and why.

The idea came out of a simple observation: creators, builders, and contributors in Web3 communities constantly want a quick way to say "this was useful" or "keep building" with real value attached, but most tipping happens off-chain through screenshots and manual transfers. Colossal makes that motion native to the chain — a tip is a single transaction, verifiable by anyone, forever.

## Why Build This On Arc

Arc Testnet supports USDC and EURC as native assets rather than wrapped tokens bridged in from somewhere else. For a tipping protocol specifically, that matters because it means a tip settles in the actual currency, instantly, without any synthetic wrapper in between the sender and the receiver. It also means Colossal can support two currencies natively from day one instead of building around a single stablecoin standard.

This project was built to test a straightforward question: what does peer-to-peer value transfer look like when the underlying chain already has real stablecoins built in, instead of retrofitted through a bridge? Colossal is the answer — the simplest possible expression of that idea, stripped down to just sending, receiving, and recording.

## How It Works

1. A sender chooses a receiver's wallet address, an amount, a token (USDC or EURC), and an optional short message
2. The sender approves the contract to move that amount from their wallet
3. The sender calls sendTip, which pulls the tokens and forwards them straight to the receiver — the contract itself never holds the funds even momentarily beyond the single transaction
4. The tip is logged permanently: sender, receiver, amount, token, message, and timestamp
5. Both the sender's and receiver's tip history update immediately, and platform-wide leaderboards recalculate from the new totals

There is no approval step required from the receiver — a tip is unconditional and irreversible once sent, the same way a real-world tip works.

## Contract

Address: 0xe18C37260A480742F025a369A4822696A0B90Dc0
Network: Arc Testnet
Chain ID: 5042002
Explorer: https://testnet.arcscan.app/address/0xe18C37260A480742F025a369A4822696A0B90Dc0

## Core Functions

sendTip(receiver, amount, token, message)

Sends a tip from the caller to the specified receiver. Requires prior approval of the token contract for the given amount. Reverts if the receiver is the zero address, if the receiver is the sender themselves, if the amount is zero, or if the token is not USDC or EURC.

getTip(tipId)

Returns the full record for a single tip — id, sender, receiver, amount, token, message, and timestamp.

getSentTips(user)

Returns the list of tip IDs sent by a given address.

getReceivedTips(user)

Returns the list of tip IDs received by a given address.

getTopReceivers()

Returns three parallel arrays — addresses, total USDC received, total EURC received — covering every address that has ever received a tip. Used to build the receiver leaderboard.

getTopTippers()

Same structure as getTopReceivers, but for total amounts sent. Used to build the tipper leaderboard.

getPlatformStats()

Returns three aggregate numbers: total tips sent across the platform, total unique tippers, and total unique receivers.

## Data Structure

Every tip is stored on-chain as the following structure:

id — unique identifier, incremented per tip
sender — the wallet that sent the tip
receiver — the wallet that received the tip
amount — the tip amount, in the token's smallest unit
token — the ERC20 address used (USDC or EURC)
message — an optional short note attached to the tip
timestamp — unix timestamp the tip was sent

The contract also maintains running totals per address — totalUSDCReceived, totalEURCReceived, totalUSDCSent, totalEURCSent — so leaderboard data doesn't need to be recalculated by summing every historical tip on every read.

## Network Reference

RPC: https://rpc.testnet.arc.network
USDC Address: 0x3600000000000000000000000000000000000000
EURC Address: 0x89B50855Aa3bE2F677cD6303Cec089B5F319D72a
Faucet (testnet tokens): https://faucet.circle.com/

## Frontend

The interface is a client-side single-page application — React, TypeScript, Vite — using RainbowKit and Wagmi for wallet connectivity, with every balance, tip history, and leaderboard value read live from the contract. Sending a tip is a two-step flow in the UI: approve the token, then call sendTip. There's also a shareable tip-profile link for any wallet address, so a creator can post a single link and let anyone tip them directly without needing to know their address by heart.

## Local Setup

git clone <repository-url>
cd colossal
npm install
npm run dev

Build for production:

npm run build

## Disclaimer

This contract is deployed on Arc Testnet for demonstration and testing purposes. Testnet tokens have no real-world value.

## Author

Edris Ejaz
X: https://x.com/edris_541

Build on Arc.
