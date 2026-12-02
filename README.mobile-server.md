# MultiWallet MVP

Bilingual Arabic/English Android wallet and personal-finance prototype.

## What's included
- Expo React Native app (Android-ready)
- Arabic/English language toggle and RTL layout
- Dashboard with demo portfolio values
- Wallet list with demo crypto and fiat accounts
- Transactions list with demo entries
- Personal finance income/expense summary
- Express API scaffold with mock endpoints
- Basic admin dashboard API scaffold

## Important safety boundary
This is a development prototype using **mock balances and mock transactions**. It does not custody assets, create real blockchain wallets, broadcast transactions, or connect to banks/exchanges. Never enter real seed phrases or private keys. Before real-money deployment, implement audited custody/key management, identity and compliance controls as applicable, transaction signing, monitoring, rate limits, backups, and independent security review.

## Run the mobile app
Requires Node.js LTS and Expo tooling.

```bash
cd mobile
npm install
npx expo start
```

Use Expo Go for a quick preview, or an Android emulator. To create a native Android build, configure EAS Build or use the Expo Android workflow.

## Run the API scaffold
```bash
cd server
npm install
npm run dev
```
API defaults to `http://localhost:4000`. From a physical Android device, replace localhost with your development computer's LAN IP in `mobile/src/config.js`.

## API endpoints
- `GET /health`
- `GET /api/dashboard`
- `GET /api/wallets`
- `GET /api/transactions`
- `GET /api/finance/summary`
- `GET /api/admin/overview`

These endpoints are demo-only and intentionally do not expose real user data or perform transfers.
