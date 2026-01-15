import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, X, Loader2 } from 'lucide-react';
import type { ChatMessage } from './ChatInterface';
import { ThreeOrb } from './ThreeOrb';

interface VoiceModeProps {
    transcript: string;
    isListening: boolean;
    isProcessing: boolean;
    onClose: () => void;
    onToggleListen: () => void;
    onSend: (text?: string) => void;
    messages: ChatMessage[];
}

export const VoiceMode: React.FC<VoiceModeProps> = ({
    transcript,
    isListening,
    isProcessing,
    onClose,
    onToggleListen,
    onSend
}) => {
    const [isRecording, setIsRecording] = useState(false);

    // Determine current state for animation variants
    const orbState = isProcessing ? 'processing' : isListening ? 'listening' : 'idle';

    const handleMicClick = () => {
        setIsRecording(!isRecording);
        onToggleListen();
    };

    return (
        // Updated Background to match Pearl Mercury Reference (#f4f6ff -> #eef3f1)
        <div
            className="absolute inset-0 z-50 flex flex-col overflow-hidden"
            style={{
                background: 'linear-gradient(135deg, #f4f6ff 0%, #eef3f1 100%)'
            }}
        >


            {/* Main Content Area */}
            <div className="relative z-10 flex-1 flex flex-col items-center justify-center p-0 text-center mt-[-60px]">

                {/* 3D Orb Container */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-0">
                    <div className="w-[600px] h-[600px]">
                        <ThreeOrb state={orbState} />
                    </div>
                </div>

                {/* Status Text */}
                <div className="h-24 flex items-center justify-center relative z-20 mt-[380px]">
                    <AnimatePresence mode="wait">
                        {transcript ? (
                            <motion.p
                                key="transcript"
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                className="text-2xl font-semibold text-slate-800 max-w-xs leading-relaxed drop-shadow-sm tracking-tight px-4"
                            >
                                "{transcript}"
                            </motion.p>
                        ) : isProcessing ? (
                            <motion.p
                                key="processing"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="text-xl font-medium text-violet-600 flex items-center gap-2 bg-white/50 px-4 py-2 rounded-full backdrop-blur-sm shadow-sm"
                            >
                                <Loader2 className="animate-spin text-violet-500" /> Processing...
                            </motion.p>
                        ) : isListening ? (
                            <motion.p
                                key="listening"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                                className="text-xl font-medium text-slate-500 animate-pulse tracking-wide"
                            >
                                Listening...
                            </motion.p>
                        ) : (
                            <motion.div
                                key="idle"
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                exit={{ opacity: 0 }}
                            >
                                <p className="text-3xl font-bold text-slate-800 tracking-tight">
                                    How can I help?
                                </p>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>
            </div>

            {/* Bottom Controls */}
            <div className="relative z-10 p-8 pb-12 w-full max-w-md mx-auto">
                <div className="flex justify-center gap-3 mb-10 overflow-x-auto pb-2 scrollbar-none">
                    {['Send 10 USDT', 'Payroll stats', 'Create Invoice'].map((suggestion, i) => (
                        <button
                            key={i}
                            onClick={() => onSend(suggestion)}
                            className="px-5 py-2.5 rounded-2xl bg-white/50 backdrop-blur-xl border border-white/40 text-xs font-bold text-slate-600 shadow-sm hover:bg-white/80 hover:scale-105 active:scale-95 transition-all tracking-wide"
                        >
                            {suggestion}
                        </button>
                    ))}
                </div>

                <div className="flex justify-center items-center gap-8">
                    <button className="p-4 rounded-full text-slate-400 hover:bg-white/40 hover:text-slate-600 transition-all">
                        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                    </button>

                    <motion.button
                        onClick={handleMicClick}
                        whileTap={{ scale: 0.9 }}
                        className={`w-20 h-20 rounded-full flex items-center justify-center transition-all shadow-xl backdrop-blur-xl border border-white/40 ${isRecording
                            ? 'bg-gradient-to-tr from-rose-400 to-orange-400 text-white shadow-rose-200'
                            : 'bg-white text-slate-800 shadow-slate-200 hover:scale-105'
                            }`}
                    >
                        <motion.div
                            animate={isRecording ? { scale: [1, 1.2, 1] } : {}}
                            transition={{ duration: 1.5, repeat: Infinity }}
                        >
                            <Mic size={28} className={isRecording ? "text-white" : "text-slate-800"} />
                        </motion.div>
                    </motion.button>

                    <button
                        onClick={onClose}
                        className="p-4 rounded-full text-slate-400 hover:bg-white/40 hover:text-slate-600 transition-all"
                    >
                        <X size={24} />
                    </button>
                </div>
                <p className="text-center text-[10px] text-slate-400 font-bold mt-6 uppercase tracking-[0.2em] opacity-60">Push to Speak</p>
            </div>
        </div>
    );
};
