# Remit AI 🚀 | The Future of Intelligent Payroll on Mantle

[![Hackathon](https://img.shields.io/badge/Hackathon-Mantle%20Sepolia%202026-blueviolet)](https://lisk.com)
[![AI](https://img.shields.io/badge/AI-Google%20Gemini%202.5-orange)](https://deepmind.google/technologies/gemini/)
[![Network](https://img.shields.io/badge/Network-Mantle%20Sepolia-blue)](https://explorer.sepolia.mantle.xyz)

**Remit AI** is a revolutionary AI-powered payroll assistant designed to bridge the gap between human language and blockchain precision. By leveraging **Google Gemini 2.5 Flash**, Remit AI allows businesses and individuals to manage payroll, scan invoices, and execute batch payments on the **Mantle Sepolia** network using nothing but natural conversation.

---

## ✨ Key Features

-   **🤖 Multimodal AI Interface**: Talk to your payroll manager. It understands text, voice, and even **scannable images/PDFs** for invoice processing.
-   **🏦 Enterprise Treasury Pool**: High-efficiency liquidity management for companies. Deposit USDT/DAI into the Enterprise Pool and execute batch payrolls directly from the treasury.
-   **📦 Smart Multi-Sender**: Disperse tokens to hundreds of recipients in a single, gas-efficient transaction.
-   **📜 AI Vision & Doc Parsing**: Upload an Excel sheet or a photo of a handwritten invoice, and Remit AI will extract the data and prepare your transaction automatically.
-   **🧠 Memory Vault & Multi-Chat**: Persistent chat history with auto-titling, allowing you to manage different payroll runs seamlessly.
-   **🎨 Premium 3D UX**: Immersive experience featuring a real-time reactive **AI Orb** (Three.js/GLSL) and a sleek "Gemini-inspired" interface.

---

## 🛠 Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Blockchain** | Mantle Sepolia (EVM Layer 2) |
| **Smart Contracts** | Solidity (RemitMultiSender, RemitEnterprisePool) |
| **Web3 Foundation** | Wagmi, Viem, RainbowKit |
| **AI Brain** | Google Gemini 2.5 Flash |
| **3D & Visuals** | Three.js, React Three Fiber, Framer Motion |
| **Data Engine** | SheetJS (Excel Parsing), Tesseract (OCR) |
| **Frontend** | React, Vite, TypeScript, TailwindCSS |

---

## 📂 Project Structure

-   [`/app`](./app): The main React application (Vite-based).
-   [`/contracts`](./contracts): Smart contracts deployed on Mantle Sepolia.
-   [`/docs`](./docs): Original design blueprints and progress reports.
-   [`IMPLEMENTATION.md`](./IMPLEMENTATION.md): **[Technical Implementation Deep-Dive]** - Technical re-cap and pinpoint files.
-   [`ARCHITECTURE.md`](./ARCHITECTURE.md): **[System Architecture & Diagrams]** - Visual flow and security pinpoints.
-   [`DEPLOYMENT.md`](./DEPLOYMENT.md): **[Hosting & Setup Guide]** - How to deploy to Vercel/Netlify.
-   [`WALKTHROUGH.md`](./WALKTHROUGH.md): **[Judge's Demo Guide]** - Follow this to test the app like a pro.
-   [`PITCH.md`](./PITCH.md): **[Demo Video Script]** - Script for recording your submission video.

---

## 🚀 Quick Start (Local Development)

1.  **Clone & Install**:
    ```bash
    cd app
    npm install
    ```
2.  **Environment Setup**:
    Create `app/.env.local` with your Google Gemini API Key:
    ```env
    VITE_GEMINI_API_KEY=your_key_here
    ```
3.  **Run**:
    ```bash
    npm run dev
    ```

---

## ⚖️ License
This project is licensed under the MIT License.

---

*Built with ❤️ for the Mantle Sepolia Hackathon 2026.*
