# Predict.fun Knowledge Base

## What is Predict.fun?

Predict is a prediction market platform built on BNB Chain where you can buy and sell shares whose value is based on the outcome of future events. It was launched in December 2025, has processed over $1.7B in trading volume, serves 125,000+ users, and has handled 3.7 million transactions.

Predict was founded by Dingaling (formerly Head of Research at Binance and founder of PancakeSwap) and is backed by YZi Labs (formerly Binance Labs). The company behind Predict is PDF Labs Limited, incorporated in the British Virgin Islands. Contact: contact@predict.fun.

Official Links:
- Website: https://predict.fun/
- X / Twitter: https://x.com/predictdotfun
- Docs: https://docs.predict.fun/
- Dev Docs: https://dev.predict.fun/
- GitHub: https://github.com/PredictDotFun
- API Docs: https://api.predict.fun/docs

## How Predict Works

Each market presents a question about a future event (e.g., "Will Candidate X win the election?"). The market has two tradable assets called shares: YES and NO. Every market has an expiry date — when the outcome is known.

- **Share pricing:** Shares trade between $0.01 and $0.99. The price represents the market's perceived probability of that outcome.
- **Resolution:** When a market resolves, the winning share can be redeemed for $1.00, while the losing share becomes worthless.
- **Why price = probability:** People are incentivized to be correct. Rational participants examine available information and bid the price to the probability they assign. The market aggregates these educated guesses across many participants.

**Example:** If YES trades at $0.95 and NO at $0.05, the market believes there's a 95% chance the event happens. If YES wins and you bought at $0.95, you make $0.05 profit per share. If NO wins instead, NO holders who bought at $0.05 make $0.95 per share.

## Multi-Outcome Markets

Predict supports multi-outcome markets with more than two options (e.g., "Which candidate will win?"). Each option has its own YES/NO shares. Only one outcome can win — the winning option's YES share resolves to $1, all others become worthless.

## Bond Markets

Bond markets cover events that almost nobody believes will happen. In these markets, NO shares typically trade between $0.98 and $0.99. Buying NO offers roughly 1-2% yield until expiry, creating a bond-like low-risk return profile. However, there is no such thing as a sure thing — there's always a chance the unexpected happens.

## Market Resolution (UMA Optimistic Oracle)

As of March 2026, all new markets on Predict are resolved by UMA's Optimistic Oracle.

**How it works:**
1. **Proposal:** Once a market expires, anyone can submit a resolution proposal by selecting the winning outcome and posting a bond (collateral forfeited if incorrect).
2. **Challenge Period:** A short window opens for disputes. If undisputed, the proposal is accepted and the market resolves. This is the most common path.
3. **Dispute:** A challenger posts a counter-bond of equal size. This triggers either a new proposal round or (if second dispute) a full UMA token holder vote.
4. **Vote (if escalated):** Both sides submit evidence. UMA token holders vote on the correct outcome with economic incentives for accuracy.

**Timeline:** Undisputed resolution takes roughly 2 hours. Disputes can extend to several hours or a day. UMA vote escalation can take up to a week. The vast majority of markets resolve undisputed.

**What UMA means for users:** Resolutions are automated (no manual intervention in standard cases), fast (most settle within hours), trustless (on-chain verification), and disputable (any user can challenge incorrect proposals).

Predict is UMA's favored prediction market partner on BNB Chain.

## Trading

### Order Types
- **Market Order:** Executes immediately at the best available price from the order book. You specify the dollar amount to spend. You may receive fewer shares than estimated due to invalid order matching.
- **Limit Order:** Only triggers when the share price reaches your specified price. Sits on the order book until executed, canceled, or expired. You can set expiry via the Order Expiry dropdown.

### Order Book
- **Bids:** Highest prices buyers are willing to pay
- **Asks:** Lowest prices sellers are willing to accept
- **Spread:** The gap between highest bid and lowest ask. More liquid markets = smaller spread.
- When bids and asks match, Predict's matching engine executes the trade automatically. Orders may be partially filled if quantity doesn't match.
- YES asks are equivalent to NO bids, and YES bids are equivalent to NO asks.

### Limits
- Maximum 10 limit orders per market per user (but unlimited across markets — e.g., 30 orders across 3 markets is fine)
- Minimum order amount: 1 USDT
- Minimum purchase: $5

## Fees

**Makers pay 0%. Takers pay 0.018% to 2%**, depending on share price.

**Fee formula:**
Raw Fee = Base Fee % x min(Price, 1 - Price) x Shares

For shares priced at $0.50 or below, the fee is 2% of the share price. Above $0.50, the fee decreases as price increases (e.g., 0.86% at $0.70, 0.22% at $0.90, 0.02% at $0.99).

A **10% fee discount** is available through referral codes. To apply, multiply the Raw Fee by 0.9.

**Example:** For 100 shares at $0.20 with 2% base fee: Raw Fee = 0.02 x $0.2 x 100 = $0.40

## Yields

Your open positions earn yield on Predict. Collateral (USDT) is routed to Venus Protocol's decentralized money market on BNB Chain to earn interest.

- **Yield badges** on the Markets page indicate yield-bearing markets.
- **Claim:** Via the Portfolio page.
- **Frequency:** Weekly distribution.
- **Calculation:** Based on regular on-chain snapshots of open positions.
- **Rate:** Variable — depends on Venus USDT pool utilization rate (check Venus for current rate).
- **Management fee:** Predict takes 10% of yield generated.
- **Risk:** In a rare liquidity crunch on Venus (high utilization), users may be unable to claim winnings briefly (typically resolves within one day). Predict monitors utilization rates and has contingency plans including withdrawing funds from Venus if needed.

## Wallets & Accounts

### Smart Wallet (Recommended)
Predict uses Privy and ZeroDev to provide a streamlined experience. Sign up with email, Google, or X account — your smart contract wallet is auto-generated. No approvals needed for transactions. Gas-free trading.

**Important:** Predict cannot access your private keys. If you lose your credentials, they cannot help you recover your account.

### Web3 Wallet
You can also use a traditional Web3 wallet (e.g., MetaMask), but each action requires approvals and you'll pay gas fees.

### Deposits
- **Smart Wallet Address:** BNB Chain only, USDT only. Do NOT send other assets.
- **Global Deposit Address:** Supports USDC and USDT from: Base, Ethereum, Zora, Polygon, Arbitrum, Blast, Scroll, Unichain.
- If you deposit USDC, it will be swapped to USDT (small fee, 0.1% slippage).
- Deposits may take a few minutes. Check BscScan if funds don't appear.

### Withdrawals
Via the Funds page -> Withdraw. Enter amount and withdrawal address.

### Key Export
Via Settings -> Export. Copy private key or seed phrase. These are EOA keys from Privy. To retrieve funds, interact with the ZeroDev smart contract.

### Manual Token Extraction
If you need to manually extract tokens from your ZeroDev smart account:
- **USDT:** Use the helper contract's encodeUSDTTransfer function, then execute via BscScan.
- **BNB:** Same process using encodeBNBTransfer. Amount must be in wei.
- **ERC-20s:** Same process using encodeERC20Transfer, plus the token's contract address.

## Predict Points (PP)

The more PP you earn, the higher you climb on the leaderboard.

### How to Earn
- **Place limit orders (provide liquidity):** Must meet minimum share requirements and bid-ask spread thresholds (varies per market). Orders on both bid and ask sides earn more. Closer to market rate = more points. Lowest ask and highest bid earn the most.
- **Hold positions:** Maintain meaningful positions across multiple markets.
- **Explore:** Some point-earning methods are not publicly disclosed. Using the platform as intended is the best strategy.

### Distribution
- Weekly distribution with a 2-3 day calculation period.
- Markets with a "Points Active" badge are earning points. "Activate Points" means requirements haven't been met yet.

### Boosted PP Markets
- Look for the gold "PP Boosted" badge on market cards.
- Boosted markets receive a larger share of weekly community points.
- Up to 6 markets are boosted at any time, with multiple new boosts added daily.

## Invites & Referrals

- **Unlock your invite code:** Deposit $10.
- **Share:** Go to https://predict.fun/invite and copy your URL.
- **Referrer gets:** 10% of referee's USDT trading fees + 10% of their PP, forever.
- **Referee gets:** 10% discount on trading fees.

## Converting Complementary Positions (NO to YES)

In "winner takes all" markets (identified by a crown icon), you can convert NO shares to YES shares in other sub-markets without selling and rebuying.

**Example:** In a 4-option market, converting 100 NO shares of Option D gives you 100 YES shares each for Options A, B, and C.

## Splitting & Merging Shares

Accessed via "More" dropdown on the market modal.

- **Merge:** Combine equal YES + NO shares for $1 per pair. For uneven amounts (e.g., 20 YES + 50 NO), you get $20 and retain the excess 30 NO shares.
- **Split:** Split $1 USDT into 1 YES + 1 NO share.

## MFA (Multi-Factor Authentication)

Strongly recommended. Two options:
- **Passkeys** (preferred for convenience and security)
- **Authenticator app**

Activate via Account Settings -> Multifactor Authentication.

## Integrations

- **Trust Wallet:** Built-in Predictions tab. No separate account needed — connects directly to Predict.fun's smart contracts.
- **Binance Wallet:** Keyless technology (MPC), gasless trading (Binance sponsors gas fees). Predict.fun incentive programs (referrals, points) are NOT available through Binance Wallet.

## Developer API

- **REST API (Beta):** Base URL https://api.predict.fun/ (mainnet, API key required) and https://api-testnet.predict.fun/ (testnet, no key required).
- **Rate limit:** 240 requests per minute.
- **API key:** Join Predict's Discord and open a support ticket to request one.
- **Authentication:** API key (required for all mainnet endpoints) + JWT token (required for personal operations like placing orders). Get JWT by signing a message with your wallet.
- **API Reference:** https://api.predict.fun/docs
- **Endpoints include:** Get markets, create/cancel orders, get orderbook, account info, positions, WebSocket subscriptions.

### TypeScript SDK
- Package: @predictdotfun/sdk (npm) + ethers v6 peer dependency
- GitHub: https://github.com/PredictDotFun/sdk
- Features: OrderBuilder pattern, limit/market orders, approvals, position redemption, merging, balance checks, contract interaction

### Python SDK
- Package: predict-sdk (PyPI), Python 3.10+, web3.py 6.0+
- GitHub: https://github.com/PredictDotFun/sdk-python
- Features: Same as TypeScript SDK, plus async support
- License: MIT

## Restricted Jurisdictions

Trading on Predict is NOT permitted for persons or entities in: United States, United Kingdom, France, Ontario (Canada), Singapore, Poland, Thailand, Australia, Belgium, Taiwan, or any sanctioned territory.

VPN usage to circumvent restrictions is strictly prohibited.

## Important Disclaimers

- Predict does not operate an exchange or offer trade execution/clearing services.
- All transactions are user-initiated and irreversible.
- Prices on the interface may not reflect executable on-chain prices (slippage, MEV, congestion may affect execution).
- Points, XP, leaderboard rankings have no monetary value and are not financial instruments.
- None of the information on Predict constitutes financial or investment advice.
- Users must be 18+ years old.
