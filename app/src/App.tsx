import { useState, useEffect } from 'react';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { useAccount, useWriteContract, useWaitForTransactionReceipt, useBalance, useReadContract } from 'wagmi';
import { formatUnits } from 'viem';
import { ArrowUpRight, ArrowDownLeft, Wallet, MoreHorizontal, Copy, Check, X, Plus, Menu } from 'lucide-react';
import ChatBar from './components/ChatBar';
import QuickActionOrb from './components/QuickActionOrb';
import ChatInterface from './components/ChatInterface';
import type { ChatMessage } from './components/ChatInterface';
import { ChatHistorySidebar } from './components/ChatHistorySidebar';
import TransactionPreview from './components/TransactionPreview';
import QuickActionModal from './components/QuickActionModal';
import AddRecipientModal from './components/AddRecipientModal';
import AddressBookModal from './components/AddressBookModal';
import ManualSendModal from './components/ManualSendModal';
import SchedulePayrollModal from './components/SchedulePayrollModal';
import EnterpriseToggle from './components/EnterpriseToggle';
import EnterpriseSetupWizard from './components/EnterpriseSetupWizard';
import type { AIResponse } from './utils/aiParser';
import { recipientBook } from './utils/recipientBook';
import { CONTRACT_ADDRESSES } from './config/contracts';
import RemitMultiSenderABI from './abis/RemitMultiSender.json';
import { REMIT_POOL_TS_ABI } from './abis/RemitEnterprisePool';
import { ChatHistoryStore } from './utils/chatHistoryStore';

console.log('📦 App Loaded with ABI:', {
  functions: REMIT_POOL_TS_ABI.map(i => (i as any).name).filter(Boolean),
  hasGetTotal: REMIT_POOL_TS_ABI.some(i => (i as any).name === 'getCompanyTotalBalance')
});
import './App.css';

function App() {
  const { address, isConnected } = useAccount();
  const [showChat, setShowChat] = useState(false);
  const [showReceive, setShowReceive] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showAddRecipient, setShowAddRecipient] = useState(false);
  const [showAddressBook, setShowAddressBook] = useState(false);
  const [showManualSend, setShowManualSend] = useState(false);
  const [showSchedulePayroll, setShowSchedulePayroll] = useState(false);
  const [showPoolManager, setShowPoolManager] = useState(false);
  const [pendingTx, setPendingTx] = useState<AIResponse | null>(null);
  const [copied, setCopied] = useState(false);
  const [isEnterprise, setIsEnterprise] = useState(false);
  const [poolDisplayMode, setPoolDisplayMode] = useState<'total' | 'usdt' | 'dai' | 'lsk'>('total');

  // Chat History State
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [currentThreadId, setCurrentThreadId] = useState<string | null>(null);
  const [showChatHistory, setShowChatHistory] = useState(false);
  const [chatThreads, setChatThreads] = useState<any[]>([]);

  const { writeContract, data: hash, isPending } = useWriteContract();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash });

  // Load chat threads on mount
  useEffect(() => {
    const threads = ChatHistoryStore.getAllThreads();
    setChatThreads(threads);

    // Load most recent thread if exists
    if (threads.length > 0 && !currentThreadId) {
      const latestThread = threads[0];
      setCurrentThreadId(latestThread.id);
      setMessages(latestThread.messages);
    }
  }, []);

  // Auto-save current thread
  useEffect(() => {
    if (messages.length === 0) return;

    if (!currentThreadId) {
      // Create new thread
      const newId = ChatHistoryStore.generateThreadId();
      const newThread = {
        id: newId,
        title: ChatHistoryStore.generateTitle(messages),
        messages,
        createdAt: Date.now(),
        updatedAt: Date.now()
      };
      ChatHistoryStore.saveThread(newThread);
      setCurrentThreadId(newId);
      setChatThreads(ChatHistoryStore.getAllThreads());
    } else {
      // Update existing thread
      const existingThread = ChatHistoryStore.getThread(currentThreadId);
      if (existingThread) {
        const updatedThread = {
          ...existingThread,
          messages,
          updatedAt: Date.now()
        };
        ChatHistoryStore.saveThread(updatedThread);
        setChatThreads(ChatHistoryStore.getAllThreads());
      }
    }
  }, [messages]);

  // Helper to add chat message
  const addChatMessage = (message: ChatMessage) => {
    setMessages(prev => [...prev, message]);
  };

  // Chat History Handlers
  const handleNewChat = () => {
    setMessages([]);
    setCurrentThreadId(null);
    setShowChatHistory(false);
  };

  const handleSelectThread = (threadId: string) => {
    const thread = ChatHistoryStore.getThread(threadId);
    if (thread) {
      setMessages(thread.messages);
      setCurrentThreadId(threadId);
    }
  };

  const handleDeleteThread = (threadId: string) => {
    ChatHistoryStore.deleteThread(threadId);
    setChatThreads(ChatHistoryStore.getAllThreads());

    // If deleted current thread, start new chat
    if (threadId === currentThreadId) {
      handleNewChat();
    }
  };

  // Transaction Success Feedback
  useEffect(() => {
    if (isSuccess && hash) {
      const txUrl = `https://sepolia-blockscout.lisk.com/tx/${hash}`;
      addChatMessage({
        role: 'assistant',
        content: `✅ Transaction confirmed!\n\nView on explorer: ${txUrl}`
      });
      setPendingTx(null);
    }
  }, [isSuccess, hash]); // Removed hash dependency to prevent double firing, but keeping for correctness

  // 1. Fetch Native Balance (ETH/Lisk)
  const { data: nativeBalance } = useBalance({ address });

  // 2. Fetch User Token Balances
  const { data: usdtBalance } = useBalance({
    address: address,
    token: CONTRACT_ADDRESSES.MockUSDT as `0x${string}`,
  });

  const { data: daiBalance } = useBalance({ // MockDAI
    address: address,
    token: CONTRACT_ADDRESSES.MockDAI as `0x${string}`,
  });
  // Read Enterprise Pool Balance (USDT)
  const { data: poolUsdtBalance } = useReadContract({
    address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
    abi: REMIT_POOL_TS_ABI,
    functionName: 'getCompanyTotalBalance',
    args: [address as `0x${string}`, CONTRACT_ADDRESSES.MockUSDT as `0x${string}`],
    chainId: 4202,
    query: {
      refetchInterval: 5000,
      enabled: !!address,
    }
  });

  const { data: poolDaiBalance, error: daiError } = useReadContract({
    address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
    abi: REMIT_POOL_TS_ABI,
    functionName: 'getCompanyTotalBalance',
    args: [address as `0x${string}`, CONTRACT_ADDRESSES.MockDAI as `0x${string}`],
    query: {
      refetchInterval: 5000,
      enabled: !!address,
    }
  });

  // Diagnostic: Check contract connectivity
  const { data: contractOwner } = useReadContract({
    address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
    abi: REMIT_POOL_TS_ABI,
    functionName: 'owner',
    chainId: 4202,
    query: { enabled: !!address }
  });

  useEffect(() => {
    if (poolUsdtBalance === undefined || poolDaiBalance === undefined) {
      console.log('📊 Dashboard Balance Debug:', {
        address,
        contractOwner,
        usdtBalance: poolUsdtBalance,
        daiBalance: poolDaiBalance,
        daiError: daiError?.message || daiError
      });
    }
  }, [address, poolUsdtBalance, poolDaiBalance, daiError, contractOwner]);

  // Calculate total aggregate balance (Enterprise Pool)
  const totalPoolBalance = (poolUsdtBalance ? Number(formatUnits(poolUsdtBalance as bigint, 6)) : 0) +
    (poolDaiBalance ? Number(formatUnits(poolDaiBalance as bigint, 18)) : 0);

  // Calculate Personal Wallet Balance
  // Mock LSK Price for Hackathon Demo ($2.50) to make wallet look richer
  const LSK_PRICE = 2.50;
  const walletLskBalance = nativeBalance ? Number(nativeBalance.formatted) : 0;
  const walletUsdtBalance = usdtBalance ? Number(usdtBalance.formatted) : 0;
  const walletDaiBalance = daiBalance ? Number(daiBalance.formatted) : 0;

  const totalWalletBalance = (walletLskBalance * LSK_PRICE) + walletUsdtBalance + walletDaiBalance;

  // Calculate display balance based on active mode (Enterprise vs Personal)
  let displayValue = 0;
  let displayLabel = 'USD';

  if (isEnterprise) {
    // Business Mode: Show Pool Balances
    if (poolDisplayMode === 'lsk') setPoolDisplayMode('total'); // Safety: LSK not in pool

    displayValue = poolDisplayMode === 'total' ? totalPoolBalance :
      poolDisplayMode === 'usdt' ? (poolUsdtBalance ? Number(formatUnits(poolUsdtBalance as bigint, 6)) : 0) :
        (poolDaiBalance ? Number(formatUnits(poolDaiBalance as bigint, 18)) : 0);

    displayLabel = poolDisplayMode === 'total' ? 'USD' : poolDisplayMode.toUpperCase();
  } else {
    // Personal Mode: Show Wallet Balances
    displayValue = poolDisplayMode === 'total' ? totalWalletBalance :
      poolDisplayMode === 'usdt' ? walletUsdtBalance :
        poolDisplayMode === 'dai' ? walletDaiBalance :
          (walletLskBalance * LSK_PRICE); // LSK value in USD

    displayLabel = poolDisplayMode === 'total' ? 'USD (Est.)' :
      poolDisplayMode === 'lsk' ? 'USD (LSK Value)' :
        poolDisplayMode.toUpperCase();
  }

  const displayPoolBalance = displayValue;
  const displayTokenLabel = displayLabel;

  // Check if company is registered
  const { data: companyData } = useReadContract({
    address: CONTRACT_ADDRESSES.RemitEnterprisePool as `0x${string}`,
    abi: REMIT_POOL_TS_ABI,
    functionName: 'companyPools',
    args: [address as `0x${string}`],
  });

  const isCompanyRegistered = companyData === true || (companyData as any)?.[0] === true;

  const handleTransactionRequest = (aiResponse: AIResponse) => {
    // Handle ADD_RECIPIENT intent
    if (aiResponse.intent === 'ADD_RECIPIENT' && aiResponse.recipient) {
      const { alias, address: addr } = aiResponse.recipient;
      recipientBook.add(alias, addr);
      console.log(`✅ Added ${alias} (${addr}) to address book`);

      // Add success message to chat
      addChatMessage({
        role: 'assistant',
        content: `✅ Successfully added ${alias} to your address book! You can now send payments by saying "Pay [amount] to ${alias}".`
      });
    }

    // Handle PAY_NOW intent - Auto-open payment modal
    if (aiResponse.intent === 'PAY_NOW' && aiResponse.transaction) {
      console.log('🚀 Opening payment modal with:', aiResponse.transaction);

      // Auto-open ManualSendModal
      setShowManualSend(true);

      // Store transaction data for modal to use
      setPendingTx(aiResponse);
    }

    // Handle SCHEDULE intent - Auto-open schedule modal
    if (aiResponse.intent === 'SCHEDULE') {
      console.log('📅 Opening schedule modal');
      setShowSchedulePayroll(true);
    }

    // Legacy transaction handling
    if (aiResponse.transaction && !aiResponse.recipient && aiResponse.intent !== 'PAY_NOW') {
      setPendingTx(aiResponse);
    }
  };

  const handleConfirmTransaction = async () => {
    if (!pendingTx?.transaction) return;

    // New structure: transaction has recipientAddress, token, amount
    const { recipientAddress, token, amount } = pendingTx.transaction;

    if (!recipientAddress || !token || !amount) {
      console.error('Missing transaction data');
      return;
    }

    try {
      // Convert amount to wei (assuming 6 decimals for USDT, 18 for DAI)
      const decimals = token === 'USDT' ? 6 : 18;
      const amountWei = BigInt(parseFloat(amount) * (10 ** decimals));

      const tokenAddress = token === 'USDT'
        ? CONTRACT_ADDRESSES.MockUSDT
        : CONTRACT_ADDRESSES.MockDAI;

      await writeContract({
        address: CONTRACT_ADDRESSES.RemitMultiSender as `0x${string}`,
        abi: RemitMultiSenderABI,
        functionName: 'multiPay',
        args: [[recipientAddress], [tokenAddress], [amountWei.toString()]],
      });

      setPendingTx(null);
    } catch (error) {
      console.error('Transaction error:', error);
      alert('Transaction failed: ' + (error as Error).message);
    }
  };

  const copyToClipboard = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleManualSend = () => {
    setShowManualSend(true);
  };

  // Quick Action Handler (Plus Button)
  const handleQuickAction = () => {
    setShowQuickActions(true);
  };

  // Handle Quick Action Selection
  const handleQuickActionSelect = (action: 'add-recipient' | 'schedule' | 'view-recipients' | 'manual-send') => {
    switch (action) {
      case 'add-recipient':
        setShowAddRecipient(true);
        break;
      case 'view-recipients':
        setShowAddressBook(true);
        break;
      case 'schedule':
        setShowSchedulePayroll(true);
        break;
      case 'manual-send':
        handleManualSend();
        break;
    }
  };

  return (
    <div className="min-h-screen pb-24" style={{ backgroundColor: '#F5F5F7' }}> {/* Increased pb for ChatBar */}

      {/* Top Navigation Bar */}
      <div className="max-w-md mx-auto px-4 pt-24 mb-8 relative h-12 z-30">

        {/* Left: Avatar */}
        <div className="absolute left-4 top-1/2 -translate-y-1/2 z-20">
          <div className="relative">
            <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-white shadow-sm bg-gradient-to-br from-orange-100 to-orange-300">
              <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${address || 'Felix'}`} alt="Profile" />
            </div>
            {isConnected && (
              <div className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-[10px] text-white font-bold border-2 border-white">1</div>
            )}
          </div>
        </div>

        {/* Center: Connect Wallet (Perfectly Centered) */}
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <ConnectButton.Custom>
            {({
              account,
              chain,
              openAccountModal,
              openChainModal,
              openConnectModal,
              authenticationStatus,
              mounted,
            }) => {
              const ready = mounted && authenticationStatus !== 'loading';
              const connected = ready && account && chain && (!authenticationStatus || authenticationStatus === 'authenticated');

              return (
                <div {...(!ready && { 'aria-hidden': true, 'style': { opacity: 0, pointerEvents: 'none', userSelect: 'none' } })}>
                  {(() => {
                    if (!connected) {
                      return (
                        <button onClick={openConnectModal} className="bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2 shadow-sm border border-white/50 transform active:scale-95 transition-all">
                          <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold">L</div>
                          <span className="text-xs font-bold text-slate-700">Connect</span>
                        </button>
                      );
                    }
                    if (chain.unsupported) {
                      return <button onClick={openChainModal} className="bg-red-500 text-white px-3 py-1.5 rounded-full font-bold text-xs">Wrong Net</button>;
                    }
                    return (
                      <button onClick={openAccountModal} className="bg-white/80 backdrop-blur-sm px-3 py-2 rounded-full flex items-center gap-2 shadow-sm border border-white/50 hover:bg-white active:scale-95 transition-all max-w-full">
                        <div className="w-5 h-5 bg-blue-600 rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0">L</div>
                        <span className="text-xs font-bold text-slate-700 font-mono truncate">
                          {account.displayName}
                        </span>
                      </button>
                    );
                  })()}
                </div>
              );
            }}
          </ConnectButton.Custom>
        </div>

        {/* Right: Enterprise Toggle */}
        <div className="absolute right-4 top-1/2 -translate-y-1/2 z-20">
          <EnterpriseToggle
            isEnterprise={isEnterprise}
            onToggle={setIsEnterprise}
          />
        </div>
      </div>

      <div className="max-w-md mx-auto px-6">

        {/* Portfolio Section */}
        <div className="text-center mb-10">
          <p className="text-sm font-semibold text-slate-500 mb-2">
            {isEnterprise ? 'Pool Liquidity' : 'Total Balance'}
          </p>
          <h1 className="text-[52px] leading-tight font-bold text-slate-900 tracking-tighter mb-1">
            {nativeBalance ? Number(nativeBalance.formatted).toFixed(4) : '0.00'} <span className="text-slate-300">{nativeBalance?.symbol}</span>
          </h1>
          {isEnterprise ? (
            <div className="inline-flex items-center gap-2 bg-emerald-100 px-3 py-1 rounded-full">
              <span className="text-xs font-bold text-emerald-700">Enterprise Pool</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 bg-green-100 px-3 py-1 rounded-full">
              <span className="text-xs font-bold text-green-700">+2.45%</span>
            </div>
          )}
        </div>

        {/* Floating Action Island (Restored) */}
        <div className="relative z-20 mb-10">
          <div className="action-island">
            <button
              onClick={() => setShowReceive(true)}
              className="action-btn"
            >
              <ArrowDownLeft size={20} />
              Receive
            </button>

            {/* Quick Action Button (Central Orb) */}
            <div
              className="-mt-12 p-2 rounded-full bg-[#F5F5F7] cursor-pointer hover:scale-105 transition-transform z-30 ring-4 ring-[#F5F5F7]"
              onClick={handleQuickAction}
            >
              <QuickActionOrb state="idle" />
            </div>

            <button
              onClick={handleManualSend}
              className="action-btn"
            >
              Send
              <ArrowUpRight size={20} />
            </button>
          </div>
        </div>

        {/* Enterprise Setup Banner (if not registered) */}
        {isEnterprise && !isCompanyRegistered && (
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-[32px] p-6 mb-6 text-white">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center flex-shrink-0">
                <Wallet size={24} />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg mb-1">Set Up Your Company Treasury</h3>
                <p className="text-sm text-white/90 mb-4">Get started in just a few simple steps - no technical knowledge required!</p>
                <button
                  onClick={() => setShowPoolManager(true)}
                  className="bg-white text-blue-600 px-6 py-2.5 rounded-xl font-bold text-sm hover:scale-105 active:scale-95 transition-all shadow-lg"
                >
                  Start Setup →
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Vault Card */}
        <div className="bg-[#EAEBED] rounded-[32px] p-6 mb-6 flex items-center justify-between shadow-inner">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-slate-200 rounded-full flex items-center justify-center text-slate-600">
              <Wallet size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <p className="text-xs font-bold text-slate-400 uppercase tracking-wide">
                  {isEnterprise ? 'Enterprise Pool' : 'My Wallet Assets'}
                </p>
                {/* Compact Token Selector */}
                <div className="relative group">
                  <button className="text-[10px] font-bold text-slate-400 hover:text-slate-600 transition-colors flex items-center gap-0.5">
                    {poolDisplayMode === 'total' ? 'ALL' : poolDisplayMode.toUpperCase()}
                    <svg width="10" height="10" viewBox="0 0 10 10" fill="currentColor">
                      <path d="M5 6L3 4h4L5 6z" />
                    </svg>
                  </button>
                  <div className="absolute top-full left-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-100 overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all z-10 w-24">
                    <button
                      onClick={() => setPoolDisplayMode('total')}
                      className={`block w-full text-left px-3 py-1.5 text-[10px] font-bold hover:bg-gray-50 transition-colors ${poolDisplayMode === 'total' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600'}`}
                    >
                      ALL
                    </button>
                    {!isEnterprise && (
                      <button
                        onClick={() => setPoolDisplayMode('lsk')}
                        className={`block w-full text-left px-3 py-1.5 text-[10px] font-bold hover:bg-gray-50 transition-colors ${poolDisplayMode === 'lsk' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600'}`}
                      >
                        LSK
                      </button>
                    )}
                    <button
                      onClick={() => setPoolDisplayMode('usdt')}
                      className={`block w-full text-left px-3 py-1.5 text-[10px] font-bold hover:bg-gray-50 transition-colors ${poolDisplayMode === 'usdt' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600'}`}
                    >
                      USDT
                    </button>
                    <button
                      onClick={() => setPoolDisplayMode('dai')}
                      className={`block w-full text-left px-3 py-1.5 text-[10px] font-bold hover:bg-gray-50 transition-colors ${poolDisplayMode === 'dai' ? 'text-indigo-600 bg-indigo-50' : 'text-gray-600'}`}
                    >
                      DAI
                    </button>
                  </div>
                </div>
              </div>
              <p className="text-xl font-bold text-slate-900">
                ${displayPoolBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} <span className="text-xs text-slate-400 font-normal">{displayTokenLabel}</span>
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowPoolManager(true)}
            className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white hover:scale-110 active:scale-95 transition-transform"
          >
            <Plus size={20} />
          </button>
        </div>

        {/* Token Cards Grid */}
        <div className="grid grid-cols-2 gap-4 mb-24">
          {/* MockDAI Card */}
          <div className="modern-card relative overflow-hidden group">
            <div className="flex justify-between items-start mb-8">
              <div className="w-10 h-10 rounded-full bg-black/5 flex items-center justify-center">
                <div className="w-6 h-6 bg-yellow-400 rounded-full"></div>
              </div>
              <button className="text-slate-400"><MoreHorizontal size={20} /></button>
            </div>
            <p className="text-2xl font-bold mb-1">
              {daiBalance ? Number(daiBalance.formatted).toFixed(2) : '0.00'} <span className="text-sm font-normal text-slate-400">DAI</span>
            </p>
            <p className="text-xs text-slate-400 font-medium">Stablecoin</p>
          </div>

          {/* MockUSDT Card */}
          <div className="modern-card relative overflow-hidden">
            <div className="flex justify-between items-start mb-8">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center">
                <div className="w-6 h-6 bg-green-500 rounded-full"></div>
              </div>
              <button className="text-slate-400"><MoreHorizontal size={20} /></button>
            </div>
            <p className="text-2xl font-bold mb-1">
              {usdtBalance ? Number(usdtBalance.formatted).toFixed(2) : '0.00'} <span className="text-sm font-normal text-slate-400">USDT</span>
            </p>
            <p className="text-xs text-slate-400 font-medium">Tether USD</p>
          </div>
        </div>

      </div>

      {/* Receive Modal */}
      {showReceive && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
          <div className="bg-white rounded-[32px] p-8 w-full max-w-sm relative animate-in fade-in zoom-in duration-300">
            <button
              onClick={() => setShowReceive(false)}
              className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200"
            >
              ✕
            </button>
            <div className="text-center mb-6">
              <h3 className="text-xl font-bold mb-2">Receive Assets</h3>
              <p className="text-sm text-gray-500">Scan this QR code to deposit funds</p>
            </div>
            <div className="bg-white p-4 rounded-2xl border-2 border-dashed border-gray-200 mb-6 flex justify-center">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${address}`}
                alt="Wallet QR"
                className="w-48 h-48 rounded-lg"
              />
            </div>
            <div className="bg-gray-50 p-4 rounded-xl flex items-center justify-between gap-2 cursor-pointer hover:bg-gray-100 transition-colors" onClick={copyToClipboard}>
              <p className="text-xs font-mono font-medium truncate text-gray-600">
                {address}
              </p>
              <div className="text-gray-400">
                {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Chat Bar (Bottom) - Only show when chat is closed */}
      {!showChat && <ChatBar onClick={() => setShowChat(true)} />}

      {/* Chat Overlay - Full Screen */}
      {showChat && (
        <div className="fixed inset-0 bg-white z-50 flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              {/* History Button */}
              <button
                onClick={() => setShowChatHistory(true)}
                className="w-10 h-10 bg-slate-100 rounded-full flex items-center justify-center hover:bg-slate-200 transition-colors"
                title="Chat History"
              >
                <Menu size={20} className="text-slate-600" />
              </button>
              <h3 className="font-bold text-xl text-slate-900 tracking-tight">Remit AI</h3>
            </div>
            <button
              onClick={() => setShowChat(false)}
              className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
            >
              <X size={20} className="text-gray-600" />
            </button>
          </div>

          {/* Chat History Sidebar */}
          <ChatHistorySidebar
            isOpen={showChatHistory}
            onClose={() => setShowChatHistory(false)}
            threads={chatThreads}
            currentThreadId={currentThreadId}
            onSelectThread={handleSelectThread}
            onNewChat={handleNewChat}
            onDeleteThread={handleDeleteThread}
          />

          <div className="flex-1 overflow-hidden">
            <ChatInterface
              messages={messages}
              onAddMessage={addChatMessage}
              onTransactionRequest={handleTransactionRequest}
              walletContext={{
                address: address,
                usdtBalance: formatUnits(poolUsdtBalance || BigInt(0), 6),
                daiBalance: formatUnits(poolDaiBalance || BigInt(0), 18),
                poolBalance: `${formatUnits(poolUsdtBalance || BigInt(0), 6)} USDT + ${formatUnits(poolDaiBalance || BigInt(0), 18)} DAI`
              }}
            />
          </div>
        </div>
      )}

      {/* Transaction Preview */}
      {pendingTx?.transaction && (
        <TransactionPreview
          isOpen={!!pendingTx}
          onClose={() => setPendingTx(null)}
          onConfirm={handleConfirmTransaction}
          transaction={{
            recipients: pendingTx.transaction.recipientAddress ? [pendingTx.transaction.recipientAddress] : [],
            tokens: pendingTx.transaction.token ? [pendingTx.transaction.token === 'USDT' ? CONTRACT_ADDRESSES.MockUSDT : CONTRACT_ADDRESSES.MockDAI] : [],
            amounts: pendingTx.transaction.amount ? [pendingTx.transaction.amount] : []
          }}
          isLoading={isPending || isConfirming}
        />
      )}

      {/* Quick Action Modal */}
      <QuickActionModal
        isOpen={showQuickActions}
        onClose={() => setShowQuickActions(false)}
        onSelectAction={handleQuickActionSelect}
      />

      {/* Add Recipient Modal */}
      <AddRecipientModal
        isOpen={showAddRecipient}
        onClose={() => setShowAddRecipient(false)}
      />

      {/* Address Book Modal */}
      <AddressBookModal
        isOpen={showAddressBook}
        onClose={() => setShowAddressBook(false)}
      />

      {/* Manual Send Modal */}
      <ManualSendModal
        isOpen={showManualSend}
        onClose={() => setShowManualSend(false)}
      />

      {/* Schedule Payroll Modal */}
      <SchedulePayrollModal
        isOpen={showSchedulePayroll}
        onClose={() => setShowSchedulePayroll(false)}
      />

      {/* Enterprise Setup Wizard */}
      <EnterpriseSetupWizard
        isOpen={showPoolManager}
        onClose={() => setShowPoolManager(false)}
      />
    </div>
  );
}

export default App;
