import React from 'react';
import { Mic, Sparkles } from 'lucide-react';
import { motion } from 'framer-motion';

interface ChatBarProps {
    onClick: () => void;
}

const ChatBar: React.FC<ChatBarProps> = ({ onClick }) => {
    return (
        <div className="fixed bottom-6 left-0 right-0 z-40 flex justify-center px-6">
            <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                className="w-full max-w-md"
            >
                <button
                    onClick={onClick}
                    className="w-full bg-white/90 backdrop-blur-xl rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.06)] border border-white/50 px-2 py-2 flex items-center gap-4 hover:scale-[1.01] active:scale-[0.99] transition-all group"
                >
                    <div className="w-10 h-10 bg-[#111] rounded-full flex items-center justify-center shrink-0 shadow-lg group-hover:rotate-12 transition-transform">
                        <Sparkles className="w-5 h-5 text-white" />
                    </div>

                    <span className="text-gray-400 flex-1 text-left font-medium text-sm ml-1">
                        Ask Remit AI...
                    </span>

                    <div className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400">
                        <Mic size={20} />
                    </div>
                </button>
            </motion.div>
        </div>
    );
};

export default ChatBar;
