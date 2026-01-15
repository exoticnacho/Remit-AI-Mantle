import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Plus, Trash2, X } from 'lucide-react';
import type { ChatThread } from '../utils/chatHistoryStore';

interface ChatHistorySidebarProps {
    isOpen: boolean;
    onClose: () => void;
    threads: ChatThread[];
    currentThreadId: string | null;
    onSelectThread: (threadId: string) => void;
    onNewChat: () => void;
    onDeleteThread: (threadId: string) => void;
}

export const ChatHistorySidebar: React.FC<ChatHistorySidebarProps> = ({
    isOpen,
    onClose,
    threads,
    currentThreadId,
    onSelectThread,
    onNewChat,
    onDeleteThread
}) => {
    const formatDate = (timestamp: number) => {
        const date = new Date(timestamp);
        const now = new Date();
        const diffDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));

        if (diffDays === 0) return 'Today';
        if (diffDays === 1) return 'Yesterday';
        if (diffDays < 7) return `${diffDays} days ago`;
        return date.toLocaleDateString();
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
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[70]"
                    />

                    {/* Sidebar */}
                    <motion.div
                        initial={{ x: -320 }}
                        animate={{ x: 0 }}
                        exit={{ x: -320 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                        className="fixed left-0 top-0 bottom-0 w-80 bg-white shadow-2xl z-[80] flex flex-col"
                    >
                        {/* Header */}
                        <div className="p-6 border-b border-slate-100">
                            <div className="flex items-center justify-between mb-4">
                                <h2 className="text-lg font-bold text-slate-900">Chat History</h2>
                                <button
                                    onClick={onClose}
                                    className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 flex items-center justify-center transition-colors"
                                >
                                    <X size={16} />
                                </button>
                            </div>

                            {/* New Chat Button */}
                            <button
                                onClick={() => {
                                    onNewChat();
                                    onClose();
                                }}
                                className="w-full py-3 px-4 rounded-xl bg-slate-900 text-white font-bold text-sm flex items-center justify-center gap-2 hover:bg-black hover:scale-105 active:scale-95 transition-all shadow-lg shadow-slate-200"
                            >
                                <Plus size={18} />
                                New Chat
                            </button>
                        </div>

                        {/* Thread List */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-2">
                            {threads.length === 0 ? (
                                <div className="text-center py-12">
                                    <MessageSquare size={48} className="mx-auto text-slate-300 mb-3" />
                                    <p className="text-sm text-slate-400">No chat history yet</p>
                                    <p className="text-xs text-slate-300 mt-1">Start a conversation!</p>
                                </div>
                            ) : (
                                threads.map((thread) => (
                                    <div
                                        key={thread.id}
                                        className={`group relative p-3 rounded-xl cursor-pointer transition-all ${currentThreadId === thread.id
                                            ? 'bg-slate-100 border border-slate-200'
                                            : 'hover:bg-slate-50 border border-transparent'
                                            }`}
                                        onClick={() => {
                                            onSelectThread(thread.id);
                                            onClose();
                                        }}
                                    >
                                        <div className="flex items-start gap-3">
                                            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center flex-shrink-0">
                                                <MessageSquare size={16} className="text-slate-600" />
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-sm font-semibold text-slate-900 truncate mb-1">
                                                    {thread.title}
                                                </h3>
                                                <p className="text-xs text-slate-400">
                                                    {formatDate(thread.updatedAt)} · {thread.messages.length} messages
                                                </p>
                                            </div>
                                        </div>

                                        {/* Delete Button */}
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                if (confirm('Delete this conversation?')) {
                                                    onDeleteThread(thread.id);
                                                }
                                            }}
                                            className="absolute top-3 right-3 w-7 h-7 rounded-lg bg-red-50 text-red-500 opacity-0 group-hover:opacity-100 hover:bg-red-100 flex items-center justify-center transition-all"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Footer */}
                        <div className="p-4 border-t border-slate-100">
                            <p className="text-xs text-slate-400 text-center">
                                {threads.length} conversation{threads.length !== 1 ? 's' : ''} saved
                            </p>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
