import React, { useState, useEffect } from 'react';
import { X, Check, Loader2, Sparkles, Wallet, Coins, Shield, ArrowRight, RefreshCw, Plus } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { CONTRACT_ADDRESSES } from '../config/contracts';
import { useWriteContract, useReadContract, useAccount, useBalance, useWaitForTransactionReceipt } from 'wagmi';
import { parseUnits, formatUnits } from 'viem';
import { REMIT_POOL_TS_ABI } from '../abis/RemitEnterprisePool';

console.log('🔍 Wizard Loaded with ABI:', {
    functions: REMIT_POOL_TS_ABI.map(i => (i as any).name).filter(Boolean),
    hasGetTotal: REMIT_POOL_TS_ABI.some(i => (i as any).name === 'getCompanyTotalBalance')
});
import MockUSDTABI from '../abis/MockUSDT.json';
import MockDAIABI from '../abis/MockDAI.json';

interface EnterpriseSetupWizardProps {
    isOpen: boolean;
    onClose: () => void;
}

const tokens = [
    { symbol: 'USDT', name: 'Tether USD', address: CONTRACT_ADDRESSES.MockUSDT, decimals: 6, abi: MockUSDTABI },
    { symbol: 'DAI', name: 'Dai Stablecoin', address: CONTRACT_ADDRESSES.MockDAI, decimals: 18, abi: MockDAIABI },
];

type SetupStep = 'register' | 'faucet' | 'deposit' | 'dashboard';

const EnterpriseSetupWizard: React.FC<EnterpriseSetupWizardProps> = ({ isOpen, onClose }) => {
    const { writeContract, data: hash, isPending, reset } = useWriteContract();
    const { address } = useAccount();

    const [currentStep, setCurrentStep] = useState<SetupStep>('register');
    const [selectedToken, setSelectedToken] = useState(tokens[0]);
    const [depositAmount, setDepositAmount] = useState('100');
    // Track if we are in "Top Up" mode from dashboard
    const [isTopUpMode, setIsTopUpMode] = useState(false);
    // Track the last action to prevent "Ghost Success" on Approve
    const [lastAction, setLastAction] = useState<'register' | 'faucet' | 'approve' | 'deposit' | null>(null);
    // Track if approval just completed (to force UI update)
    const [approvalJustCompleted, setApprovalJustCompleted] = useState(false);

    // Wait for transaction confirmation
    const { isLoading: isConfirming, isSuccess: txSuccess } = useWaitForTransactionReceipt({ hash });

    // Check if company is registered
    const { data: companyData, refetch: refetchCompany } = useReadContract({
        address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
        abi: REMIT_POOL_TS_ABI,
        functionName: 'companyPools',
        args: [address as `0x${string}`],
        chainId: 4202,
    });

    // Check token balance
    const { data: tokenBalance, refetch: refetchBalance } = useBalance({
        address: address,
        token: selectedToken.address as `0x${string}`,
    });

    // Check token allowance
    const { data: allowance, refetch: refetchAllowance } = useReadContract({
        address: selectedToken.address as `0x${string}`,
        abi: selectedToken.abi,
        functionName: 'allowance',
        args: [address as `0x${string}`, CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`],
        chainId: 4202,
    });

    // Check pool balance using new getCompanyTotalBalance
    const { data: poolBalanceData, refetch: refetchPool, isLoading: isLoadingPool, isError: isErrorPool, error: poolError } = useReadContract({
        address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
        abi: REMIT_POOL_TS_ABI,
        functionName: 'getCompanyTotalBalance',
        args: [address as `0x${string}`, selectedToken.address as `0x${string}`],
        chainId: 4202, // Lisk Sepolia
        query: {
            refetchInterval: 5000,
            enabled: !!address, // Only run if address exists
        }
    });

    const { chain } = useAccount();

    // Check if contract is alive (test call)
    const { data: contractOwner, error: ownerError } = useReadContract({
        address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
        abi: REMIT_POOL_TS_ABI,
        functionName: 'owner',
        chainId: 4202,
        query: { enabled: !!address }
    });

    // Debug logging
    useEffect(() => {
        if (isErrorPool || poolError || ownerError) {
            console.error('🚨 CONTRACT ERROR:', {
                poolError: poolError?.message || poolError,
                ownerError: ownerError?.message || ownerError,
                contractOwner,
                currentChain: chain?.id,
                targetChain: 4202,
                poolContract: CONTRACT_ADDRESSES.RemitEnterprisePool,
                abiFunctions: REMIT_POOL_TS_ABI.map(i => (i as any).name).filter(Boolean)
            });
        }
    }, [isErrorPool, poolError, ownerError, contractOwner, chain, isLoadingPool]);

    // Parse data
    const isRegistered = companyData === true || (companyData as any)?.[0] === true;
    const hasTokens = tokenBalance ? Number(tokenBalance.formatted) > 0 : false;
    const hasPoolBalance = poolBalanceData ? (poolBalanceData as bigint) > 0n : false;

    // Smart Approval Check: Use bigint for precision
    const depositAmountBI = parseUnits(depositAmount || '0', selectedToken.decimals);
    const allowanceBI = (allowance as bigint) || 0n;
    // Override needsApproval if we just completed approval (force UI to show Deposit button)
    const needsApproval = approvalJustCompleted ? false : (depositAmountBI > allowanceBI);

    // Refetch data when transaction succeeds, or manually
    const refreshAll = () => {
        refetchCompany();
        refetchBalance();
        refetchAllowance();
        refetchPool();
    };

    useEffect(() => {
        if (isOpen) refreshAll();
    }, [isOpen]);

    useEffect(() => {
        if (txSuccess) {
            if (lastAction === 'approve') {
                // After Approve: Force UI to show Deposit button immediately
                console.log('✅ Approve Success! Forcing UI update...');
                setApprovalJustCompleted(true);

                // CRITICAL FIX: Reset txSuccess so the buttons re-appear!
                setTimeout(() => {
                    reset();
                    console.log('🔄 Transaction status reset. Button container should reappear.');
                }, 500);

                setTimeout(() => {
                    refetchAllowance();
                    refetchBalance();
                    console.log('🔄 Allowance refreshed. Deposit button should now be visible.');
                }, 1000);
            } else if (lastAction === 'deposit') {
                // After Deposit: Refresh all balances
                console.log('💰 Deposit Success! Refreshing balances...');
                setApprovalJustCompleted(false); // Reset flag
                setTimeout(() => {
                    refreshAll();
                    console.log('🔄 Balance refresh triggered. New wallet balance:', tokenBalance?.formatted);
                }, 1500);
            } else {
                // For Register/Faucet: Standard refresh
                setTimeout(refreshAll, 1000);
            }
        }
    }, [txSuccess, lastAction]);

    // Clear transaction state when changing steps
    useEffect(() => {
        if (isOpen) {
            reset();
        }
    }, [currentStep, isOpen]);

    // Initial State Logic (Run ONLY when opening)
    useEffect(() => {
        if (!isOpen) return;

        // If registered and has ANY pool balance, go straight to Dashboard
        if (isRegistered && hasPoolBalance) {
            setCurrentStep('dashboard');
            return;
        }

        // Only set initial step if we are NOT already navigating (prevent override)
        // This is simplified to just check registration on open.
        if (!isRegistered) {
            setCurrentStep('register');
        } else if (!hasTokens) {
            setCurrentStep('faucet');
        } else {
            setCurrentStep('deposit');
        }
    }, [isOpen]); // REMOVED isRegistered, hasPoolBalance to prevent auto-jumping loops

    const handleAction = async (action: 'register' | 'faucet' | 'approve' | 'deposit') => {
        try {
            setLastAction(action); // Track which action we're performing
            if (action === 'register') {
                await writeContract({
                    address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
                    abi: REMIT_POOL_TS_ABI,
                    functionName: 'registerCompany',
                });
            } else if (action === 'faucet') {
                await writeContract({
                    address: selectedToken.address as `0x${string}`,
                    abi: selectedToken.abi,
                    functionName: 'faucet',
                });
            } else if (action === 'approve') {
                const amount = parseUnits(depositAmount, selectedToken.decimals);
                await writeContract({
                    address: selectedToken.address as `0x${string}`,
                    abi: selectedToken.abi,
                    functionName: 'approve',
                    args: [CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`, amount],
                });
            } else if (action === 'deposit') {
                const amount = parseUnits(depositAmount, selectedToken.decimals);
                await writeContract({
                    address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
                    abi: REMIT_POOL_TS_ABI,
                    functionName: 'deposit',
                    args: [selectedToken.address as `0x${string}`, amount],
                });
            }
        } catch (error) {
            console.error(`${action} failed:`, error);
        }
    };

    const renderStepContent = () => {
        // --- STEP 1: REGISTER ---
        if (currentStep === 'register') {
            return (
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mx-auto flex items-center justify-center">
                        <Sparkles size={40} className="text-white" />
                    </div>
                    <div>
                        <h3 className="text-2xl font-bold mb-2">Welcome to Business Mode</h3>
                        <p className="text-gray-600 text-sm">Let's set up your company treasury in just a few steps</p>
                    </div>

                    {isConfirming && (
                        <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-3 text-sm text-yellow-800">
                            ⏳ Waiting for confirmation...
                        </div>
                    )}

                    <button
                        onClick={() => handleAction('register')}
                        disabled={isPending || isConfirming || isRegistered}
                        className={`w-full py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-xl ${isRegistered ? 'bg-green-600' : 'bg-gradient-to-r from-blue-600 to-purple-600'} text-white`}
                    >
                        {isPending || isConfirming ? <Loader2 className="animate-spin" /> :
                            isRegistered ? <><Check size={20} /> Company Registered!</> : "Register Company"}
                    </button>

                    {isRegistered && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                            <p className="text-green-600 font-bold mb-3">✅ Successfully registered!</p>
                            <button
                                onClick={() => setCurrentStep('faucet')}
                                className="w-full bg-gray-100 text-gray-800 py-3 rounded-xl font-bold hover:bg-gray-200"
                            >
                                Continue to Next Step →
                            </button>
                        </motion.div>
                    )}
                </div>
            );
        }

        // --- STEP 2: FAUCET ---
        if (currentStep === 'faucet') {
            return (
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mx-auto flex items-center justify-center">
                        <Coins size={40} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-bold">Get Test Tokens</h3>

                    {/* Token Selector */}
                    <div className="flex gap-2 justify-center">
                        {tokens.map(token => (
                            <button
                                key={token.symbol}
                                onClick={() => setSelectedToken(token)}
                                className={`px-4 py-2 rounded-xl border-2 font-bold ${selectedToken.symbol === token.symbol ? 'bg-black text-white border-black' : 'bg-white border-gray-200'}`}
                            >
                                {token.symbol}
                            </button>
                        ))}
                    </div>

                    <p className="text-gray-600">Balance: <strong>{tokenBalance ? Number(tokenBalance.formatted).toFixed(2) : '0.00'}</strong></p>

                    {isConfirming && <div className="bg-yellow-50 p-3 rounded-lg text-sm text-yellow-800">⏳ Confirming...</div>}

                    {txSuccess && !isConfirming ? (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
                            <div className="bg-green-50 border border-green-200 rounded-xl p-3 text-green-700 font-bold mb-3">
                                <Check size={16} className="inline mr-1" /> Tokens Received!
                            </div>
                            <button
                                onClick={() => setCurrentStep('deposit')}
                                className="w-full bg-indigo-600 text-white py-3 rounded-xl font-bold shadow-lg hover:bg-indigo-700"
                            >
                                Continue to Deposit →
                            </button>
                        </motion.div>
                    ) : (
                        <button
                            onClick={() => handleAction('faucet')}
                            disabled={isPending || isConfirming}
                            className="w-full bg-green-600 text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-xl"
                        >
                            {isPending || isConfirming ? <Loader2 className="animate-spin" /> : "Get 1,000 Tokens"}
                        </button>
                    )}

                    <div className="flex justify-between mt-4">
                        {/* Back to Dashboard if available */}
                        {isTopUpMode && (
                            <button onClick={() => setCurrentStep('dashboard')} className="text-gray-400 font-bold text-sm">
                                Cancel
                            </button>
                        )}
                        <button onClick={() => setCurrentStep('deposit')} className="text-blue-600 text-sm font-bold ml-auto">
                            Skip / Next Step →
                        </button>
                    </div>
                </div>
            );
        }

        // --- STEP 3: DEPOSIT & APPROVE (COMBINED) ---
        if (currentStep === 'deposit') {
            return (
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-indigo-500 to-blue-600 rounded-full mx-auto flex items-center justify-center">
                        <Wallet size={40} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-bold">Fund Your Treasury</h3>

                    {/* Token Selector (Small) */}
                    <div className="flex gap-2 justify-center scale-90">
                        {tokens.map(token => (
                            <button
                                key={token.symbol}
                                onClick={() => setSelectedToken(token)}
                                className={`px-4 py-2 rounded-xl border-2 font-bold ${selectedToken.symbol === token.symbol ? 'bg-black text-white border-black' : 'bg-white border-gray-200'}`}
                            >
                                {token.symbol}
                            </button>
                        ))}
                    </div>

                    {/* Error Banner */}
                    {(isErrorPool || poolError || ownerError || (chain?.id !== 4202)) && (
                        <div className="mb-6 p-4 bg-red-50 border border-red-100 rounded-2xl text-left">
                            <div className="flex items-center gap-2 text-red-600 mb-2">
                                <Shield size={16} />
                                <span className="text-xs font-bold uppercase">Diagnostic Alert</span>
                            </div>

                            {chain?.id !== 4202 ? (
                                <p className="text-xs text-red-600 font-bold mb-2">
                                    ⚠️ Wrong Network! Please switch to Lisk Sepolia (Chain ID 4202). Currently on {chain?.id || 'Unknown'}.
                                </p>
                            ) : (
                                <p className="text-xs text-red-500 font-mono break-all line-clamp-3 mb-2">
                                    {poolError?.message || (ownerError as any)?.message || "Contract call failed. The ABI might not match the deployed contract."}
                                </p>
                            )}

                            <div className="flex gap-2">
                                <button
                                    onClick={() => window.location.reload()}
                                    className="text-[10px] bg-red-100 text-red-700 px-2 py-1.5 rounded-lg font-bold hover:bg-red-200 transition-all flex items-center gap-1"
                                >
                                    <RefreshCw size={10} /> Force Reload
                                </button>
                                <a
                                    href={`https://sepolia-blockscout.lisk.com/address/${CONTRACT_ADDRESSES.RemitEnterprisePool}`}
                                    target="_blank"
                                    className="text-[10px] bg-white text-gray-700 px-2 py-1.5 rounded-lg font-bold border border-gray-200 hover:bg-gray-50 transition-all"
                                >
                                    View Contract on Explorer
                                </a>
                            </div>
                        </div>
                    )}

                    {/* Balance Info */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="bg-gray-50 p-3 rounded-xl border border-gray-100">
                            <p className="text-gray-500 text-[10px] font-bold uppercase">Wallet Balance</p>
                            <p className="font-bold text-lg">{tokenBalance ? Number(tokenBalance.formatted).toFixed(2) : '0.00'}</p>
                            <p className="text-[10px] text-gray-400 font-bold">{selectedToken.symbol}</p>
                        </div>
                        <div className="bg-indigo-50 p-3 rounded-xl border border-indigo-100">
                            <p className="text-indigo-600 text-[10px] font-bold uppercase">Treasury Pool</p>
                            <p className="font-bold text-lg text-indigo-900">{poolBalanceData ? Number(formatUnits(poolBalanceData as bigint, selectedToken.decimals)).toFixed(2) : '0.00'}</p>
                            <p className="text-[10px] text-indigo-400 font-bold">{selectedToken.symbol}</p>
                        </div>
                    </div>

                    {/* Input */}
                    <div>
                        <label className="text-xs font-bold text-gray-500 uppercase block mb-2">Amount</label>
                        <div className="relative">
                            <input
                                type="number"
                                value={depositAmount}
                                onChange={(e) => setDepositAmount(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3 px-4 text-lg font-bold outline-none focus:ring-2 focus:ring-indigo-200"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold text-sm">{selectedToken.symbol}</span>
                        </div>
                    </div>

                    {/* SUCCESS STATE VIEW - Only show for DEPOSIT, not APPROVE */}
                    {txSuccess && !isConfirming && lastAction === 'deposit' && (
                        <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center mt-4"
                        >
                            <div className="flex items-center justify-center gap-2 text-green-700 font-bold mb-1">
                                <Check size={18} /> Transaction Confirmed!
                            </div>
                            <p className="text-xs text-green-600 mb-3">Your funds are being processed and will appear in the treasury shortly.</p>
                            <button
                                onClick={() => setCurrentStep('dashboard')}
                                className="w-full bg-green-600 text-white py-2 rounded-xl text-sm font-bold shadow-lg"
                            >
                                Continue to Dashboard
                            </button>
                        </motion.div>
                    )}

                    {!txSuccess && (
                        <>
                            {/* SMART BUTTON LOGIC */}
                            {needsApproval ? (
                                <button
                                    onClick={() => handleAction('approve')}
                                    disabled={isPending || isConfirming}
                                    className="w-full bg-orange-500 text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-xl disabled:opacity-70"
                                >
                                    {isPending || isConfirming ? <><Loader2 className="animate-spin" size={20} /> Confirming...</> : <><Shield size={20} /> Enable Spending</>}
                                </button>
                            ) : (
                                <button
                                    onClick={() => handleAction('deposit')}
                                    disabled={isPending || isConfirming || !depositAmount}
                                    className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-bold text-lg flex items-center justify-center gap-2 shadow-xl disabled:opacity-70"
                                >
                                    {isPending || isConfirming ? <><Loader2 className="animate-spin" size={20} /> Confirming...</> : <><ArrowRight size={20} /> Deposit to Treasury</>}
                                </button>
                            )}
                        </>
                    )}

                    <div className="flex justify-between mt-4">
                        <button onClick={() => isTopUpMode ? setCurrentStep('dashboard') : onClose()} className="text-gray-400 font-bold text-sm">
                            {isTopUpMode ? 'Cancel' : 'Close'}
                        </button>
                    </div>
                </div>
            );
        }

        // --- STEP 4: DASHBOARD (COMPLETE) ---
        if (currentStep === 'dashboard') {
            return (
                <div className="text-center space-y-6">
                    <div className="w-20 h-20 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full mx-auto flex items-center justify-center">
                        <Check size={40} className="text-white" />
                    </div>
                    <h3 className="text-2xl font-bold">Treasury Ready!</h3>

                    <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                        <p className="text-sm text-green-900 font-bold mb-1">Total Balance</p>
                        <p className="text-4xl font-bold text-green-700">
                            {poolBalanceData ? Number(formatUnits(poolBalanceData as bigint, selectedToken.decimals)).toFixed(2) : '0.00'}
                        </p>
                        <p className="text-sm text-green-600 mt-1">{selectedToken.symbol}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <button
                            onClick={() => { setIsTopUpMode(true); setCurrentStep('faucet'); }}
                            className="p-4 rounded-2xl border border-gray-200 hover:bg-gray-50 font-bold text-sm flex flex-col items-center gap-2"
                        >
                            <Coins size={20} className="text-blue-500" />
                            Get Tokens
                        </button>
                        <button
                            onClick={() => { setIsTopUpMode(true); setCurrentStep('deposit'); }}
                            className="p-4 rounded-2xl border border-gray-200 hover:bg-gray-50 font-bold text-sm flex flex-col items-center gap-2"
                        >
                            <Plus size={20} className="text-indigo-500" />
                            Add Funds
                        </button>
                    </div>

                    <button
                        onClick={onClose}
                        className="w-full bg-black text-white py-4 rounded-2xl font-bold text-lg hover:scale-[1.02] shadow-xl"
                    >
                        Start Managing Payroll
                    </button>
                </div>
            );
        }
    };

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
                        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
                    >
                        <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden p-8 relative">
                            <button onClick={onClose} className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full">
                                <X size={18} className="text-gray-600" />
                            </button>

                            {/* Manual Refresh */}
                            <button onClick={refreshAll} className="absolute top-4 left-4 p-2 hover:bg-gray-100 rounded-full" title="Refresh Data">
                                <RefreshCw size={14} className="text-gray-400" />
                            </button>

                            {renderStepContent()}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default EnterpriseSetupWizard;
