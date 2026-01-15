# 🏆 Remit AI: Judges & Audience Guide (Mantle Sepolia)

Welcome to **Remit AI**, the zero-form payroll assistant. This guide will help you experience the full potential of our platform, from natural language intent to multi-modal invoice scanning.

---

## 🌟 The Core Advantage: "Zero-Form Payroll"
Most Web3 payroll apps involve complex forms. Remit AI replaces forms with **Natural Intelligence**.
- **Intuitive**: Just talk to it.
- **Efficient**: Scan a physical invoice or upload an Excel sheet. AI does the mapping for you.
- **Non-Custodial**: Your keys, your tokens. AI only prepares the payload.

---

## 🚀 Step-by-Step Testing Flow

### 1. The Gateway (Setup)
- **Connect**: Use the **Connect Wallet** button (Mantle Sepolia Testnet).
- **Interface**: Click the bottom **"Remit AI"** bar to expand the full-screen AI Command Center.

### 2. Scenario A: Natural Command (Intent Recognition)
Try typing this:
> "Kirim 1 USDT ke Alice untuk gaji bulan ini"
*(Note: 'Alice' is a pre-configured contact in our internal mock address book)*.
- **Observe**: The AI recognizes the recipient, token, and amount, then **automatically pops up the payment modal** with all fields pre-filled. No manual typing required.

### 3. Scenario B: Multimodal Vision (Invoice Processing)
- **Upload**: Click the **Paperclip icon** and upload an image of an invoice (or a screenshot of a text-based invoice).
- **Command**: Type "Bayar invoice ini".
- **Observe**: Gemini 2.5 Flash extracts data from the image and prepares the transaction.

### 4. Scenario C: Industrial Payroll (Excel Bulk)
- **Upload**: Upload a `.xlsx` file containing a list of employees and their pay.
- **Command**: Type "Selesaikan payroll tim dari file excel ini".
- **Observe**: The app processes the bulk data into a **Multi-Sender Batch**, allowing you to pay everyone in one transaction.

### 5. Scenario D: Business Mode (Enterprise Treasury)
- **Toggle**: Switch to **Enterprise Mode** on the dashboard.
- **The Pool**: Deposit USDT/DAI into the **Enterprise Pool**. This pool allows the business to compartmentalize funds specifically for automated payroll runs.

---

## 🧠 Technical Highlights
- **AI Brain**: Powered by Google Gemini 2.5 Flash with custom knowledge injection.
- **3D UX**: Real-time reactive **AI Orb** (Three.js) that visualizes processing states.
- **Persistence**: Auto-saving chat history to `localStorage` with AI-generated titles.
- **Security**: Strict guardrails ensure the AI only handles payroll-related tasks.

---

## 💎 Why Remit AI Wins
1. **Accessibility**: Lowers the barrier for non-crypto native HR managers.
2. **Speed**: Reduces payroll preparation time from hours to seconds (especially with Excel/Camera).
3. **Immersive**: A premium, "Gemini-inspired" dark mode UI that feels like the future of finance.

---

*Built for the Mantle Global Hackathon 2026.*
