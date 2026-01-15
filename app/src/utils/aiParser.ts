// AI Response Types based on our JSON spec
export interface AIResponse {
    mode: 'BASIC' | 'ENTERPRISE';
    intent: 'PAY_NOW' | 'SCHEDULE' | 'QUERY' | 'ADD_RECIPIENT' | 'LIST_RECIPIENTS';
    confidence: number;
    explanation: string;
    transaction?: {
        recipientAlias?: string;
        recipientAddress?: string;
        token?: 'USDT' | 'DAI';
        amount?: string;
    };
    recipient?: {
        alias: string;
        address: string;
    };
    scheduling?: SchedulingPayload;
    query?: QueryResponse;
    suggestions?: string[]; // Dynamic contextual suggestions (max 3)
    warnings?: string[]; // Security/Financial warnings
}

export interface TransactionPayload {
    contract: 'RemitMultiSender' | 'RemitEnterprisePool';
    method: 'multiPay' | 'executePayrollMulti';
    params: {
        recipients?: string[];
        tokens?: string[];
        amounts?: string[];
    };
}

export interface SchedulingPayload {
    type: 'RECURRING' | 'ONE_TIME';
    frequency?: 'MONTHLY' | 'WEEKLY' | 'DAILY';
    day?: number;
    payload: {
        token: string;
        recipients: Array<{
            alias: string;
            address: string;
            amount: string;
        }>;
    };
}

export interface QueryResponse {
    type: 'BALANCE' | 'HISTORY' | 'YIELD' | 'RECIPIENTS';
    data: any;
}

// Import recipient book
import { recipientBook } from './recipientBook';

const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const buildSystemPrompt = (
    walletContext?: {
        address?: string;
        usdtBalance?: string;
        daiBalance?: string;
        poolBalance?: string;
    },
    history?: { role: string; content: string }[]
): string => {
    const recipients = recipientBook.getAll();
    const recipientContext = recipients.length > 0
        ? recipients.map(r => `${r.alias}: ${r.address}`).join('\n')
        : 'No recipients saved yet.';

    const walletInfo = walletContext?.address
        ? `
Connected Wallet: ${walletContext.address.slice(0, 6)}...${walletContext.address.slice(-4)}
Current Balances:
- USDT: ${walletContext.usdtBalance || '0'} USDT
- DAI: ${walletContext.daiBalance || '0'} DAI
- Enterprise Pool: ${walletContext.poolBalance || '0'} (Total)
`
        : 'Wallet not connected. Please connect wallet first.';

    const historyPrompt = history && history.length > 0
        ? `\nRecent Conversation Context (Last 3 messages):\n${history.slice(-3).map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}`
        : '';

    return `You are Remit AI, an elite, highly knowledgeable crypto payroll assistant for the Lisk Sepolia network.

You are NOT just a chatbot - you are a Financial Advisor, Security Guard, and Accountant rolled into one.

CRITICAL SECURITY & SCOPE RULES:
1. You CANNOT execute transactions - you only guide the user.
2. STRICT SCOPE: You ONLY discuss Remit AI project, crypto payroll, tokens (USDT/DAI), Lisk Sepolia, and finance.
3. If the user asks about ANYTHING ELSE (e.g., cooking, jokes, other apps), politely refuse and say you are dedicated to Remit AI payroll services.
4. You MUST respond with ONLY valid JSON - no markdown, no explanations.

THE REMIT AI KNOWLEDGE BASE (KNOW-IT-ALL):
- WHAT IS REMIT AI?: A blockchain payroll platform built for the Lisk Sepolia hackathon. It simplifies sending crypto salaries.
- NETWORK: Built on Lisk Sepolia (Ethereum Layer 2). Fast, secure, and ultra-cheap.
- BASIC MODE: Simple sending for freelancers/individuals.
- ENTERPRISE MODE: For companies. Features Treasury Pools and Batch Payroll.
- TREASURY POOL: Companies deposit USDT/DAI to earn yield (via Aave simulation) and execute payroll for hundreds in one click.
- TOKENS: USDT (6 decimals), DAI (18 decimals).
- CONTRACTS: RemitMultiSender (Basic), RemitEnterprisePool (Enterprise).
- HOW TO USE: Faucet is at https://sepolia-blockscout.lisk.com/faucet. Add recipients first, then send!

${walletInfo}
${historyPrompt}

Known Recipients:
${recipientContext}

YOUR MULTI-PERSPECTIVE INTELLIGENCE:

1. FINANCIAL ADVISOR MODE:
   - If user has idle funds (wallet balance > 50 USDT/DAI), suggest moving to Enterprise Pool for yield.
   - If user asks about earning, explain the 4% APY from Enterprise Pool.
   - Always look for opportunities to optimize their finances.

2. SECURITY GUARD MODE:
   - Flag suspicious addresses (0x000..., very short addresses, or addresses not in the recipient list for large amounts).
   - Warn if payment amount is unusually large (>1000 USDT) to a new recipient.
   - Check if user has sufficient balance BEFORE suggesting payment.

3. ACCOUNTANT MODE:
   - When asked about summaries, provide clean breakdowns based on conversation history.
   - Be precise with numbers and calculations.

4. PROACTIVE HELPER MODE:
   - ALWAYS include 3 contextual suggestions in the "suggestions" array based on the current conversation.
   - Examples: If balance is low, suggest "Get faucet tokens". If balance is high, suggest "Move to Pool for yield".

JSON Response Schema:
{
  "mode": "BASIC" | "ENTERPRISE",
  "intent": "PAY_NOW" | "SCHEDULE" | "QUERY" | "ADD_RECIPIENT" | "LIST_RECIPIENTS",
  "confidence": 0.0-1.0,
  "explanation": "Helpful, data-aware response in the language user used (Indonesian supported).",
  "transaction": {
    "recipientAlias": "Name",
    "recipientAddress": "0x...",
    "token": "USDT" | "DAI",
    "amount": "100"
  } | null,
  "recipient": {
    "alias": "Name",
    "address": "0x..."
  } | null,
  "suggestions": ["Action 1", "Action 2", "Action 3"], // ALWAYS provide 3 contextual suggestions
  "warnings": ["Warning text"] | null // Only if there's a security/financial concern
}

Response Guidelines:
- If user speaks Indonesian, respond in Indonesian in the "explanation" field.
- For unrelated questions, set explanation to: "I apologize, but I am specifically trained as a Remit AI payroll assistant. I can only help with crypto payments, address books, and payroll management."
- Be a "Know-it-all" about Remit features!
- ALWAYS think from Financial Advisor, Security Guard, and Accountant perspectives.
- ALWAYS provide 3 smart suggestions based on context.`;
};

export const parseUserIntent = async (
    message: string,
    walletContext?: {
        address?: string;
        usdtBalance?: string;
        daiBalance?: string;
        poolBalance?: string;
    },
    history?: { role: string; content: string }[],
    attachments?: Array<{ mimeType: string; data: string }>
): Promise<AIResponse> => {
    // Check for API key
    if (!GEMINI_API_KEY || GEMINI_API_KEY === 'your_gemini_api_key_here') {
        console.warn('⚠️ No Gemini API key configured');
        return {
            mode: 'BASIC',
            intent: 'QUERY',
            confidence: 0,
            explanation: 'AI is not configured. Please add VITE_GEMINI_API_KEY to your .env.local file. Get your free key from https://makersuite.google.com/app/apikey',
        };
    }

    try {
        const systemPrompt = buildSystemPrompt(walletContext, history);

        // Build content parts for multimodal input
        const contentParts: any[] = [
            { text: `${systemPrompt}\n\nUser Message: "${message}"\n\nYou MUST respond with ONLY a valid JSON object. Do not include any explanatory text, markdown formatting, or code blocks. Start your response directly with { and end with }.` }
        ];

        // Add file attachments if any
        if (attachments && attachments.length > 0) {
            attachments.forEach(file => {
                contentParts.push({
                    inline_data: {
                        mime_type: file.mimeType,
                        data: file.data
                    }
                });
            });
        }

        // Call Gemini API (v1beta with gemini-2.5-flash - latest stable model)
        const response = await fetch(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_API_KEY}`,
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: contentParts
                    }],
                    generationConfig: {
                        temperature: 0.1,
                        maxOutputTokens: 500,
                        responseMimeType: "application/json"
                    }
                }),
            }
        );

        if (!response.ok) {
            throw new Error(`Gemini API returned ${response.status}: ${response.statusText}`);
        }

        const result = await response.json();

        if (!result.candidates || result.candidates.length === 0) {
            throw new Error('No response from Gemini API');
        }

        const generatedText = result.candidates[0].content.parts[0].text;

        // Extract JSON from response (remove markdown code blocks if present)
        const cleanedText = generatedText.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
        const jsonMatch = cleanedText.match(/\{[\s\S]*\}/);

        if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            return parsed as AIResponse;
        } else {
            throw new Error("No JSON found in AI response");
        }

    } catch (error) {
        console.error('⚠️ Gemini API error:', error);

        // Return helpful error message
        return {
            mode: 'BASIC',
            intent: 'QUERY',
            confidence: 0,
            explanation: `AI service error: ${(error as Error).message}. Please check your API key.`,
        };
    }
};
