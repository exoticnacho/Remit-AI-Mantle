# Remit AI - Frontend Application 🚀

This is the React-based frontend for **Remit AI**, an intelligent payroll assistant built on Mantle Sepolia.

## 🛠 Key Components

-   **Gemini AI Interface**: Integration with Google Gemini 2.5 Flash for multimodal intent parsing.
-   **Web3 Integration**: Real-time wallet balances, token approvals, and transaction execution using Wagmi.
-   **File Processing**: Client-side parsing for Excel (`.xlsx`), CSV, and PDF invoices.
-   **Premium Visuals**: 3D reactive Orb and smooth Framer Motion transitions.

## 🚀 Setup Instructions

### 1. Prerequisites
- Node.js v18+
- npm or yarn

### 2. Environment Variables
Create a `.env.local` file in this directory (`app/`):

```env
# AI API - Google Gemini
VITE_GEMINI_API_KEY=your_gemini_api_key_here

# Blockchain Configuration
VITE_LISK_RPC_URL=https://rpc.sepolia-testnet.lisk.com
```

### 3. Installation & Run
```bash
npm install
npm run dev
```

## 📦 Building for Production
```bash
npm run build
```
The output will be in the `dist/` directory.

## 📑 Implementation Notes
For a detailed breakdown of the technical implementation, see the master [IMPLEMENTATION.md](../IMPLEMENTATION.md) in the root directory.
