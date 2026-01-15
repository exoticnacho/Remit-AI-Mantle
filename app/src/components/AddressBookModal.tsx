import React, { useState, useEffect } from 'react';
import { X, Users, Trash2, Copy, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { recipientBook, type Recipient } from '../utils/recipientBook';

interface AddressBookModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const AddressBookModal: React.FC<AddressBookModalProps> = ({ isOpen, onClose }) => {
    const [recipients, setRecipients] = useState<Recipient[]>([]);
    const [copiedAddress, setCopiedAddress] = useState<string | null>(null);

    useEffect(() => {
        if (isOpen) {
            setRecipients(recipientBook.getAll());
        }
    }, [isOpen]);

    const handleDelete = (alias: string) => {
        if (confirm(`Delete ${alias} from your address book?`)) {
            recipientBook.remove(alias);
            setRecipients(recipientBook.getAll());
        }
    };

    const handleCopy = (address: string) => {
        navigator.clipboard.writeText(address);
        setCopiedAddress(address);
        setTimeout(() => setCopiedAddress(null), 2000);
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
                        className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[60]"
                    />

                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.9, opacity: 0 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed inset-0 z-[60] flex items-center justify-center p-4"
                    >
                        <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden max-h-[80vh] flex flex-col">
                            {/* Header */}
                            <div className="flex justify-between items-center p-6 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                                        <Users size={20} className="text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Address Book</h3>
                                        <p className="text-xs text-gray-500">{recipients.length} saved contacts</p>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                                >
                                    <X size={20} className="text-gray-600" />
                                </button>
                            </div>

                            {/* Recipients List */}
                            <div className="flex-1 overflow-y-auto p-6">
                                {recipients.length === 0 ? (
                                    <div className="text-center py-12">
                                        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                                            <Users size={24} className="text-gray-400" />
                                        </div>
                                        <p className="text-sm font-semibold text-gray-600 mb-1">No recipients yet</p>
                                        <p className="text-xs text-gray-400">Add your first contact to get started</p>
                                    </div>
                                ) : (
                                    <div className="space-y-3">
                                        {recipients.map((recipient, index) => (
                                            <motion.div
                                                key={recipient.alias}
                                                initial={{ opacity: 0, y: 20 }}
                                                animate={{ opacity: 1, y: 0 }}
                                                transition={{ delay: index * 0.05 }}
                                                className="bg-gray-50 rounded-2xl p-4 hover:bg-gray-100 transition-colors group"
                                            >
                                                <div className="flex items-start justify-between gap-3">
                                                    <div className="flex-1 min-w-0">
                                                        {/* Name */}
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold text-sm">
                                                                {recipient.alias.charAt(0).toUpperCase()}
                                                            </div>
                                                            <h4 className="font-bold text-sm">{recipient.alias}</h4>
                                                        </div>

                                                        {/* Address */}
                                                        <div className="flex items-center gap-2">
                                                            <p className="text-xs font-mono text-gray-500 truncate flex-1">
                                                                {recipient.address}
                                                            </p>
                                                            <button
                                                                onClick={() => handleCopy(recipient.address)}
                                                                className="p-1.5 hover:bg-white rounded-lg transition-colors"
                                                            >
                                                                {copiedAddress === recipient.address ? (
                                                                    <Check size={14} className="text-green-500" />
                                                                ) : (
                                                                    <Copy size={14} className="text-gray-400" />
                                                                )}
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {/* Delete Button */}
                                                    <button
                                                        onClick={() => handleDelete(recipient.alias)}
                                                        className="p-2 hover:bg-red-50 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                                                    >
                                                        <Trash2 size={16} className="text-red-500" />
                                                    </button>
                                                </div>
                                            </motion.div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default AddressBookModal;
