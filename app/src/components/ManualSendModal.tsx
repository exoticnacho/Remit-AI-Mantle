import React, { useState } from 'react';
import { X, ArrowDown, HelpCircle, Copy, Check, Users, User, Settings2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CONTRACT_ADDRESSES } from '../config/contracts';
import { useWriteContract } from 'wagmi';
import { parseUnits } from 'viem';
import RemitMultiSenderABI from '../abis/RemitMultiSender.json';

interface ManualSendModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const tokens = [
    { symbol: 'ETH', name: 'Ethereum', address: 'NATIVE', decimals: 18 },
    { symbol: 'USDT', name: 'Tether USD', address: CONTRACT_ADDRESSES.MockUSDT, decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: CONTRACT_ADDRESSES.MockDAI, decimals: 18 },
];

type SendMode = 'single' | 'bulk';

const ManualSendModal: React.FC<ManualSendModalProps> = ({ isOpen, onClose }) => {
    const { writeContract, isPending } = useWriteContract();

    const [sendMode, setSendMode] = useState<SendMode>('single');
    const [recipient, setRecipient] = useState('');
    const [amount, setAmount] = useState('');
    const [selectedToken, setSelectedToken] = useState(tokens[0]);
    const [isExampleCopied, setIsExampleCopied] = useState(false);
    const [showDefaults, setShowDefaults] = useState(false);

    const handleCopyExample = (e: React.MouseEvent) => {
        e.stopPropagation();
        navigator.clipboard.writeText(`0xf933d2f0bFd7A985f9D272A987Cb0D3b71FBb5f7, 10, USDT`);
        setIsExampleCopied(true);
        setTimeout(() => setIsExampleCopied(false), 2000);
    };

    const handleSend = async () => {
        try {
            const recipientsArray: string[] = [];
            const tokensArray: string[] = [];
            const amountsArray: bigint[] = [];
            let totalNativeValue = 0n;

            if (sendMode === 'single') {
                if (!recipient || !amount) return;

                const tokenAddr = selectedToken.address === 'NATIVE'
                    ? '0x0000000000000000000000000000000000000000'
                    : selectedToken.address;

                const parsedAmount = parseUnits(amount, selectedToken.decimals);
                recipientsArray.push(recipient.trim());
                tokensArray.push(tokenAddr);
                amountsArray.push(parsedAmount);

                if (selectedToken.address === 'NATIVE') {
                    totalNativeValue = parsedAmount;
                }
            } else {
                const lines = recipient.split('\n').filter(line => line.trim().length > 0);
                if (lines.length === 0) {
                    alert('Please enter at least one recipient');
                    return;
                }

                for (const line of lines) {
                    const parts = line.split(',').map(s => s.trim());
                    const addr = parts[0];
                    if (!addr) continue;

                    const rawAmount = (parts[1] && !isNaN(parseFloat(parts[1]))) ? parts[1] : amount;
                    const tokenSymbol = parts[2] || selectedToken.symbol;

                    const token = tokens.find(t => t.symbol.toUpperCase() === tokenSymbol.toUpperCase());
                    if (!token) {
                        alert(`Error in line: "${line}"\nUnknown token symbol: ${tokenSymbol}`);
                        return;
                    }

                    const tokenAddr = token.address === 'NATIVE'
                        ? '0x0000000000000000000000000000000000000000'
                        : token.address;

                    const parsedAmount = parseUnits(rawAmount || '0', token.decimals);

                    recipientsArray.push(addr);
                    tokensArray.push(tokenAddr);
                    amountsArray.push(parsedAmount);

                    if (token.address === 'NATIVE') {
                        totalNativeValue += parsedAmount;
                    }
                }
            }

            await writeContract({
                address: CONTRACT_ADDRESSES.RemitMultiSender as `0x${string}`,
                abi: RemitMultiSenderABI,
                functionName: 'multiPay',
                args: [recipientsArray, tokensArray, amountsArray],
                value: totalNativeValue
            });

            onClose();
        } catch (error) {
            console.error('Send failed:', error);
            alert('Transaction failed. Check console for details.');
        }
    };

    const isButtonDisabled = isPending || (sendMode === 'single' ? (!recipient || !amount) : !recipient);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
                    />

                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        className="fixed inset-0 z-[60] flex items-center justify-center p-4 pointer-events-none"
                    >
                        <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-sm overflow-hidden p-6 relative pointer-events-auto">
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                            >
                                <X size={18} className="text-gray-600" />
                            </button>

                            <div className="text-center mb-6">
                                <h3 className="font-bold text-xl mb-1">Send Assets</h3>
                                <p className="text-gray-500 text-sm">Transfer assets instantly</p>
                            </div>

                            {/* Mode Switcher */}
                            <div className="flex bg-gray-100 p-1 rounded-2xl mb-6">
                                <button
                                    onClick={() => setSendMode('single')}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${sendMode === 'single' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
                                >
                                    <User size={14} /> Individual
                                </button>
                                <button
                                    onClick={() => setSendMode('bulk')}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${sendMode === 'bulk' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
                                >
                                    <Users size={14} /> Bulk Send
                                </button>
                            </div>

                            <div className="space-y-4">
                                {sendMode === 'single' ? (
                                    <>
                                        {/* SINGLE MODE LAYOUT */}
                                        <div>
                                            <label className="text-xs font-bold text-gray-900 uppercase ml-2 mb-1 block">Asset</label>
                                            <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                                                {tokens.map(token => (
                                                    <button
                                                        key={token.symbol}
                                                        onClick={() => setSelectedToken(token)}
                                                        className={`flex items-center gap-2 px-4 py-3 rounded-xl border transition-all flex-shrink-0 ${selectedToken.symbol === token.symbol ? 'bg-black text-white border-black shadow-lg' : 'bg-white border-gray-100 hover:border-gray-300'}`}
                                                    >
                                                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${selectedToken.symbol === token.symbol ? 'bg-white/20' : 'bg-gray-100'}`}>
                                                            {token.symbol[0]}
                                                        </div>
                                                        <span className="text-sm font-bold">{token.symbol}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-900 uppercase ml-2 mb-1 block">Amount</label>
                                            <div className="relative">
                                                <input
                                                    type="number"
                                                    value={amount}
                                                    onChange={(e) => setAmount(e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 pl-4 pr-12 text-lg font-bold outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                                                />
                                                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-xs">{selectedToken.symbol}</span>
                                            </div>
                                        </div>
                                        <div>
                                            <label className="text-xs font-bold text-gray-900 uppercase ml-2 mb-1 block">Recipient Address</label>
                                            <input
                                                type="text"
                                                value={recipient}
                                                onChange={(e) => setRecipient(e.target.value)}
                                                placeholder="0x..."
                                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-3 px-4 text-sm font-mono outline-none focus:ring-2 focus:ring-blue-100 transition-all"
                                            />
                                        </div>
                                    </>
                                ) : (
                                    <>
                                        {/* BULK MODE LAYOUT - Focus on Textarea */}
                                        <div>
                                            <div className="flex items-center justify-between mb-1 ml-2">
                                                <label className="text-xs font-bold text-gray-900 uppercase">Recipients & Details</label>
                                                <div className="group relative">
                                                    <HelpCircle size={14} className="text-gray-400 cursor-help" />
                                                    {/* Tooltip Fix: Added invisible and pointer-events-none to prevent interception when hidden */}
                                                    <div className="absolute right-0 bottom-full mb-3 w-72 bg-slate-900 text-white p-4 rounded-2xl opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-[70] shadow-2xl pointer-events-none group-hover:pointer-events-auto border border-white/10 translate-y-2 group-hover:translate-y-0 text-left">
                                                        <div className="flex justify-between items-center mb-3">
                                                            <p className="font-bold text-sm">Bulk Format Guide</p>
                                                            <button
                                                                onClick={handleCopyExample}
                                                                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all ${isExampleCopied ? 'bg-green-500' : 'bg-white/10 hover:bg-white/20'}`}
                                                            >
                                                                {isExampleCopied ? <Check size={12} /> : <Copy size={12} />}
                                                                {isExampleCopied ? 'Copied' : 'Copy'}
                                                            </button>
                                                        </div>
                                                        <div className="space-y-2">
                                                            <div className="bg-black/40 p-2.5 rounded-xl font-mono text-[11px] leading-relaxed text-blue-300">
                                                                Address, Amount, Token
                                                            </div>
                                                            <p className="text-[11px] text-gray-400 leading-relaxed">
                                                                Type one per line. If you skip amount or token, we'll use the fallbacks below.
                                                            </p>
                                                        </div>
                                                        <div className="absolute right-1 top-full w-3 h-3 bg-slate-900 rotate-45 border-r border-b border-white/10"></div>
                                                    </div>
                                                </div>
                                            </div>
                                            <textarea
                                                value={recipient}
                                                onChange={(e) => setRecipient(e.target.value)}
                                                placeholder={`0x123..., 10, USDT\n0xf933..., 5.2, ETH\n0x789...`}
                                                className="w-full bg-gray-50 border border-gray-100 rounded-2xl py-4 px-4 text-xs font-mono outline-none focus:ring-2 focus:ring-blue-100 transition-all h-40 resize-none leading-relaxed"
                                            />
                                        </div>

                                        {/* Optional Fallbacks Section */}
                                        <div className="pt-2">
                                            <button
                                                onClick={() => setShowDefaults(!showDefaults)}
                                                className="flex items-center gap-2 text-[10px] font-bold text-gray-400 uppercase tracking-wider hover:text-gray-600 transition-colors ml-2"
                                            >
                                                <Settings2 size={12} />
                                                {showDefaults ? 'Hide Fallback Options' : 'Set Default Asset / Amount'}
                                            </button>

                                            <AnimatePresence>
                                                {showDefaults && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="space-y-4 pt-4 px-2">
                                                            <div>
                                                                <label className="text-[9px] font-bold text-gray-400 uppercase block mb-2">Fallback Asset</label>
                                                                <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none">
                                                                    {tokens.map(token => (
                                                                        <button
                                                                            key={token.symbol}
                                                                            onClick={() => setSelectedToken(token)}
                                                                            className={`px-3 py-2 rounded-lg border text-[10px] font-bold transition-all ${selectedToken.symbol === token.symbol ? 'bg-slate-800 text-white border-slate-800' : 'bg-white border-gray-100'}`}
                                                                        >
                                                                            {token.symbol}
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                            <div>
                                                                <label className="text-[9px] font-bold text-gray-400 uppercase block mb-1">Fallback Amount</label>
                                                                <div className="relative">
                                                                    <input
                                                                        type="number"
                                                                        value={amount}
                                                                        onChange={(e) => setAmount(e.target.value)}
                                                                        placeholder="0.00"
                                                                        className="w-full bg-gray-50 border border-gray-100 rounded-xl py-2 px-3 text-sm font-bold outline-none"
                                                                    />
                                                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-[10px]">{selectedToken.symbol}</span>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </>
                                )}
                            </div>

                            <button
                                onClick={handleSend}
                                disabled={isButtonDisabled}
                                className="w-full mt-8 bg-black text-white py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xl shadow-black/10"
                            >
                                {isPending ? 'Confirming...' : (
                                    <>
                                        {sendMode === 'bulk' ? 'Send Batch' : 'Send Now'} <ArrowDown size={20} className="-rotate-90" />
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default ManualSendModal;
