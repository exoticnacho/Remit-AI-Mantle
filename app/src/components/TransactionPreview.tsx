import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ArrowRight, ShieldCheck, Loader2 } from 'lucide-react';

interface TransactionPreviewProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    transaction: {
        recipients?: string[];
        tokens?: string[];
        amounts?: string[];
    };
    isLoading?: boolean;
}

const TransactionPreview: React.FC<TransactionPreviewProps> = ({
    isOpen,
    onClose,
    onConfirm,
    transaction,
    isLoading = false
}) => {
    const formatAmount = (amount: string) => {
        try {
            return (Number(amount) / 1e18).toFixed(2);
        } catch {
            return '0.00';
        }
    };

    const getTokenSymbol = (address: string) => {
        if (!address) return 'TOKEN';
        if (address.toLowerCase().includes('59150c')) return 'DAI';
        if (address.toLowerCase().includes('35fa5e')) return 'USDT';
        return 'TOKEN';
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 px-6"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ opacity: 0, y: 100 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 100 }}
                        className="fixed inset-x-0 bottom-0 z-[60] p-6 pb-12 max-w-lg mx-auto"
                    >
                        <div className="premium-card p-1">
                            <div className="bg-white rounded-[23px] overflow-hidden">
                                {/* Header */}
                                <div className="p-6 flex items-center justify-between border-b border-gray-50">
                                    <div>
                                        <h3 className="text-xl font-bold">Review Payment</h3>
                                        <p className="text-xs text-gray-500 font-medium">Please confirm these details</p>
                                    </div>
                                    <button
                                        onClick={onClose}
                                        className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center hover:bg-gray-100 transition-colors"
                                    >
                                        <X size={20} className="text-gray-400" />
                                    </button>
                                </div>

                                {/* Content */}
                                <div className="p-6 space-y-4">
                                    {(transaction.recipients || []).map((recipient, i) => (
                                        <div key={i} className="flex items-center justify-between p-5 rounded-2xl bg-gray-50 border border-gray-100">
                                            <div className="space-y-1">
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">To Recipient</p>
                                                <div className="flex items-center gap-2">
                                                    <div className="w-2 h-2 rounded-full bg-green-500" />
                                                    <p className="text-sm font-bold font-mono text-black">
                                                        {recipient.slice(0, 8)}...{recipient.slice(-6)}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="text-right space-y-1">
                                                <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">Amount</p>
                                                <p className="text-lg font-black text-black">
                                                    {formatAmount((transaction.amounts || [])[i])} <span className="text-xs font-bold text-gray-400 font-sans">{getTokenSymbol((transaction.tokens || [])[i])}</span>
                                                </p>
                                            </div>
                                        </div>
                                    ))}

                                    <div className="flex items-start gap-3 p-4 bg-orange-50 border border-orange-100 rounded-2xl">
                                        <ShieldCheck size={18} className="text-orange-500 flex-shrink-0 mt-0.5" />
                                        <p className="text-[11px] text-orange-900 leading-normal font-medium">
                                            This is a direct wallet-to-wallet transaction. Remit AI does not hold your funds.
                                        </p>
                                    </div>
                                </div>

                                {/* Footer Actions */}
                                <div className="p-6 pt-0 flex gap-3">
                                    <button
                                        onClick={onClose}
                                        disabled={isLoading}
                                        className="flex-1 btn-pill py-4 text-sm font-bold text-gray-500 hover:bg-gray-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={onConfirm}
                                        disabled={isLoading}
                                        className="flex-[2] btn-pill btn-primary py-4 text-sm flex items-center justify-center gap-2 shadow-accent hover:scale-[1.02] active:scale-[0.98]"
                                    >
                                        {isLoading ? (
                                            <Loader2 size={18} className="animate-spin" />
                                        ) : (
                                            <>
                                                Confirm Payment <ArrowRight size={18} />
                                            </>
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default TransactionPreview;
