import React from 'react';
import { X, UserPlus, Calendar, Users, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface QuickActionModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectAction: (action: 'add-recipient' | 'schedule' | 'view-recipients' | 'manual-send') => void;
}

const QuickActionModal: React.FC<QuickActionModalProps> = ({ isOpen, onClose, onSelectAction }) => {
    const actions = [
        {
            id: 'add-recipient' as const,
            icon: UserPlus,
            label: 'Add Recipient',
            description: 'Save a new contact',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            id: 'view-recipients' as const,
            icon: Users,
            label: 'Address Book',
            description: 'Manage your contacts',
            color: 'from-purple-500 to-pink-500'
        },
        {
            id: 'schedule' as const,
            icon: Calendar,
            label: 'Schedule Payroll',
            description: 'Set up recurring payments',
            color: 'from-orange-500 to-red-500'
        },
        {
            id: 'manual-send' as const,
            icon: Send,
            label: 'Manual Send',
            description: 'Send to any address',
            color: 'from-green-500 to-emerald-500'
        }
    ];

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
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-[32px] shadow-2xl max-w-md mx-auto"
                    >
                        {/* Header */}
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <div>
                                <h3 className="font-bold text-xl">Quick Actions</h3>
                                <p className="text-sm text-gray-500">What would you like to do?</p>
                            </div>
                            <button
                                onClick={onClose}
                                className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                            >
                                <X size={20} className="text-gray-600" />
                            </button>
                        </div>

                        {/* Actions Grid */}
                        <div className="p-6 grid grid-cols-2 gap-4 pb-8">
                            {actions.map((action) => {
                                const Icon = action.icon;
                                return (
                                    <motion.button
                                        key={action.id}
                                        whileHover={{ scale: 1.02 }}
                                        whileTap={{ scale: 0.98 }}
                                        onClick={() => {
                                            onSelectAction(action.id);
                                            onClose();
                                        }}
                                        className="bg-white border-2 border-gray-100 rounded-2xl p-6 text-left hover:border-gray-200 transition-all group"
                                    >
                                        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                                            <Icon size={24} className="text-white" />
                                        </div>
                                        <h4 className="font-bold text-sm mb-1">{action.label}</h4>
                                        <p className="text-xs text-gray-500">{action.description}</p>
                                    </motion.button>
                                );
                            })}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default QuickActionModal;
