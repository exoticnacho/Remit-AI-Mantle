# 🏗️ Remit AI - System Architecture

This document provides a high-level overview of the internal mechanics and data flow of Remit AI.

## 1. High-Level Logic Flow

Remit AI operates on a "Zero-Form" principle. The AI acts as the central orchestrator between the user and the blockchain.

```mermaid
graph TD
    User([User]) -->|Natural Language / Voice / File| Chat[Chat Interface]
    Chat -->|Message + Context| AIParser[utils/aiParser.ts]
    AIParser -->|Prompt Injection| Gemini[[Google Gemini 2.5 Flash]]
    Gemini -->|JSON Intent| AIParser
    AIParser -->|Structured Intent| AppHandler[App.tsx Handler]
    
    subgraph "Action Handlers"
        AppHandler -->|Open Modal| PayModal[ManualSendModal]
        AppHandler -->|Open Wizard| SetupWizard[EnterpriseSetupWizard]
        AppHandler -->|Update UI| Dashboard[Balance Display]
    end
    
    PayModal -->|Sign Transaction| Wallet[Metamask/Wallet]
    Wallet -->|Broadcast| Mantle[[Mantle Sepolia L2]]
```

---

## 2. Multi-Chat Persistence Architecture

We use a decentralized persistence model where no server is involved.

```mermaid
sequenceDiagram
    participant User
    participant UI as ChatInterface
    participant Store as chatHistoryStore.ts
    participant Local as localStorage

    User->>UI: Sends Message
    UI->>Store: saveThread(messages)
    Store->>Local: JSON.stringify(threads)
    Note over Local: Persists across refreshes
    
    User->>UI: Refresh Page
    UI->>Store: getAllThreads()
    Store->>Local: getItem('remit_ai_history')
    Local-->>UI: Restore last active thread
```

---

## 3. Multimodal Data Processing (Excel/PDF)

To ensure privacy and accuracy, we process complex binaries on the client-side.

- **Excel Processing**: 
    1. User uploads `.xlsx`.
    2. **SheetJS** parses the binary inside the browser.
    3. Active sheet is converted to a clean **CSV string**.
    4. CSV string is sent as text context to Gemini.
- **Vision Processing**:
    1. User uploads Image/PDF.
    2. Frontend converts to **Base64**.
    3. Sent as `inline_data` to Gemini Vision API.

---

## 4. Smart Contract Interaction Map

- **User Wallet**: Direct interaction for simple native/ERC20 transfers.
- **Enterprise Pool**: Interacts with `RemitEnterprisePool.sol` for:
    - Deposit/Withdraw (Treasury).
    - Batch Payroll Execution.
- **Multi-Sender**: Interacts with `RemitMultiSender.sol` for:
    - Gas-efficient bulk transfers to multiple recipients.

---

## 5. Security & Privacy Pinpoints

1.  **Non-Custodial**: Remit AI never asks for or stores your Private Keys. All signatures happen within your own wallet (MetaMask/RainbowKit).
2.  **Decentralized Storage**: Your chat history, address book, and scheduled payments stay in **your browser's localStorage**. We do not have a database and we do not track your conversations.
3.  **Client-Side Parsing**: Excel files are parsed locally. We only send the extracted text to the AI, not the original binary file.
4.  **Guardrails**: The AI is strictly limited to payroll and crypto topics via the system prompt to prevent misuse.

---

*Remit AI Architecture - Designed for Privacy and Efficiency.*
