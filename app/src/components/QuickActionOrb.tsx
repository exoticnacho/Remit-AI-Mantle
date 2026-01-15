import React from 'react';
import { motion } from 'framer-motion';
import { Plus, Mic, Sparkles } from 'lucide-react';

interface QuickActionOrbProps {
    state?: 'idle' | 'listening' | 'thinking';
}

const QuickActionOrb: React.FC<QuickActionOrbProps> = ({ state = 'idle' }) => {
    return (
        <div className="relative group">
            {/* Listening Glow Effect */}
            {state === 'listening' && (
                <motion.div
                    className="absolute inset-0 rounded-full"
                    style={{
                        background: 'linear-gradient(135deg, #FF6B6B, #5F6FFF)',
                        filter: 'blur(20px)',
                        opacity: 0.6
                    }}
                    animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0.7, 0.4] }}
                    transition={{ duration: 2, repeat: Infinity }}
                />
            )}

            {/* The Pearl Button */}
            <motion.div
                className="pearl-button flex items-center justify-center overflow-hidden"
                whileTap={{ scale: 0.9 }}
                animate={state === 'listening' ? {
                    boxShadow: [
                        '0 8px 20px rgba(180, 180, 200, 0.4)',
                        '0 0 30px rgba(99, 102, 241, 0.4)',
                        '0 8px 20px rgba(180, 180, 200, 0.4)'
                    ]
                } : {}}
            >
                {/* Content Icon */}
                <motion.div
                    animate={state === 'thinking' ? { rotate: 360 } : {}}
                    transition={state === 'thinking' ? { duration: 1.5, repeat: Infinity, ease: 'linear' } : {}}
                >
                    {state === 'idle' && <Plus size={28} className="text-slate-600/80" strokeWidth={2.5} />}
                    {state === 'listening' && <Mic size={24} className="text-indigo-600" />}
                    {state === 'thinking' && <Sparkles size={24} className="text-purple-600" />}
                </motion.div>
            </motion.div>
        </div>
    );
};

export default QuickActionOrb;
