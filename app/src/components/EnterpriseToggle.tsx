import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Building2, User, ChevronDown } from 'lucide-react';

interface EnterpriseToggleProps {
    isEnterprise: boolean;
    onToggle: (value: boolean) => void;
}

const EnterpriseToggle: React.FC<EnterpriseToggleProps> = ({ isEnterprise, onToggle }) => {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="bg-white/80 backdrop-blur-sm px-3 py-2 rounded-full flex items-center gap-2 shadow-sm border border-white/50 hover:bg-white active:scale-95 transition-all"
            >
                {isEnterprise ? (
                    <>
                        <div className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-white">
                            <Building2 size={12} />
                        </div>
                        <span className="text-xs font-bold text-slate-700">Business</span>
                    </>
                ) : (
                    <>
                        <div className="w-5 h-5 bg-blue-100 rounded-full flex items-center justify-center text-blue-600">
                            <User size={12} />
                        </div>
                        <span className="text-xs font-bold text-slate-700">Personal</span>
                    </>
                )}
                <ChevronDown size={14} className={`text-slate-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
            </button>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-36 bg-white rounded-2xl shadow-xl border border-gray-100 overflow-hidden z-50 p-1"
                    >
                        <button
                            onClick={() => {
                                onToggle(false);
                                setIsOpen(false);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl transition-colors ${!isEnterprise ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-50 text-slate-600'}`}
                        >
                            <User size={14} />
                            <span className="text-xs font-bold">Personal Mode</span>
                        </button>
                        <button
                            onClick={() => {
                                onToggle(true);
                                setIsOpen(false);
                            }}
                            className={`w-full flex items-center gap-2 px-3 py-2.5 rounded-xl transition-colors ${isEnterprise ? 'bg-slate-800 text-white' : 'hover:bg-gray-50 text-slate-600'}`}
                        >
                            <Building2 size={14} />
                            <span className="text-xs font-bold">Business Mode</span>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default EnterpriseToggle;
