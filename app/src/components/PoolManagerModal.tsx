import React, { useState } from 'react';
import { X, Plus, Minus, Wallet } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CONTRACT_ADDRESSES } from '../config/contracts';
import { useWriteContract, useReadContract, useAccount } from 'wagmi';
import { parseUnits, formatUnits } from 'viem';
import { REMIT_POOL_TS_ABI } from '../abis/RemitEnterprisePool';

interface PoolManagerModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const tokens = [
    { symbol: 'USDT', name: 'Tether USD', address: CONTRACT_ADDRESSES.MockUSDT, decimals: 6 },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: CONTRACT_ADDRESSES.MockDAI, decimals: 18 },
];

type TabType = 'deposit' | 'withdraw';

const PoolManagerModal: React.FC<PoolManagerModalProps> = ({ isOpen, onClose }) => {
    const { writeContract, isPending } = useWriteContract();
    const { address } = useAccount();

    const [activeTab, setActiveTab] = useState<TabType>('deposit');
    const [selectedToken, setSelectedToken] = useState(tokens[0]);
    const [amount, setAmount] = useState('');

    // Read pool balance for selected token using getCompanyTotalBalance
    const { data: poolBalance } = useReadContract({
        address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
        abi: REMIT_POOL_TS_ABI,
        functionName: 'getCompanyTotalBalance',
        args: [address as `0x${string}`, selectedToken.address as `0x${string}`],
        chainId: 4202,
    });

    const handleDeposit = async () => {
        if (!amount) return;

        try {
            const parsedAmount = parseUnits(amount, selectedToken.decimals);

            await writeContract({
                address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
                abi: REMIT_POOL_TS_ABI,
                functionName: 'deposit',
                args: [selectedToken.address as `0x${string}`, parsedAmount],
            });

            setAmount('');
        } catch (error) {
            console.error('Deposit failed:', error);
            alert('Deposit failed. Check console for details.');
        }
    };

    const handleWithdraw = async () => {
        if (!amount) return;

        try {
            const parsedAmount = parseUnits(amount, selectedToken.decimals);

            await writeContract({
                address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
                abi: REMIT_POOL_TS_ABI,
                functionName: 'withdraw',
                args: [selectedToken.address as `0x${string}`, parsedAmount],
            });

            setAmount('');
        } catch (error) {
            console.error('Withdraw failed:', error);
            alert('Withdraw failed. Check console for details.');
        }
    };

    const formattedBalance = poolBalance
        ? formatUnits(poolBalance as bigint, selectedToken.decimals)
        : '0';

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
                        <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden p-6 relative pointer-events-auto max-h-[90vh] overflow-y-auto">
                            <button
                                onClick={onClose}
                                className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors z-10"
                            >
                                <X size={18} className="text-gray-600" />
                            </button>

                            <div className="text-center mb-6">
                                <h3 className="font-bold text-xl mb-1">Enterprise Pool</h3>
                                <p className="text-gray-500 text-sm">Manage your business treasury</p>
                            </div>

                            {/* Tab Switcher */}
                            <div className="flex bg-gray-100 p-1 rounded-2xl mb-6">
                                <button
                                    onClick={() => setActiveTab('deposit')}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'deposit' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
                                >
                                    <Plus size={14} /> Deposit
                                </button>
                                <button
                                    onClick={() => setActiveTab('withdraw')}
                                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all ${activeTab === 'withdraw' ? 'bg-white shadow-sm text-black' : 'text-gray-500'}`}
                                >
                                    <Minus size={14} /> Withdraw
                                </button>
                            </div>

                            {/* Pool Balance Display */}
                            <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl p-5 mb-6 text-white">
                                <div className="flex items-center gap-2 mb-2">
                                    <Wallet size={16} className="text-blue-400" />
                                    <span className="text-xs font-bold text-gray-300 uppercase">Pool Balance</span>
                                </div>
                                <div className="flex items-baseline gap-2">
                                    <span className="text-3xl font-bold">{parseFloat(formattedBalance).toFixed(4)}</span>
                                    <span className="text-lg text-gray-400">{selectedToken.symbol}</span>
                                </div>
                            </div>

                            {/* Token Selector */}
                            <div className="mb-4">
                                <label className="text-xs font-bold text-gray-900 uppercase ml-2 mb-2 block">Select Asset</label>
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

                            {/* Amount Input */}
                            <div className="mb-6">
                                <label className="text-xs font-bold text-gray-900 uppercase ml-2 mb-2 block">Amount</label>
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

                            {/* Action Button */}
                            <button
                                onClick={activeTab === 'deposit' ? handleDeposit : handleWithdraw}
                                disabled={!amount || isPending}
                                className={`w-full py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 shadow-xl ${activeTab === 'deposit'
                                    ? 'bg-green-600 text-white shadow-green-600/20'
                                    : 'bg-red-600 text-white shadow-red-600/20'
                                    }`}
                            >
                                {isPending ? 'Processing...' : (
                                    <>
                                        {activeTab === 'deposit' ? (
                                            <>
                                                <Plus size={20} /> Deposit to Pool
                                            </>
                                        ) : (
                                            <>
                                                <Minus size={20} /> Withdraw from Pool
                                            </>
                                        )}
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

export default PoolManagerModal;
