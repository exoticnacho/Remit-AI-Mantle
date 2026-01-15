import React, { useState } from 'react';
import { X, UserPlus, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { recipientBook } from '../utils/recipientBook';

interface AddRecipientModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess?: () => void;
}

const AddRecipientModal: React.FC<AddRecipientModalProps> = ({ isOpen, onClose, onSuccess }) => {
    const [alias, setAlias] = useState('');
    const [address, setAddress] = useState('');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        // Validation
        if (!alias.trim()) {
            setError('Please enter a name');
            return;
        }

        if (!address.trim()) {
            setError('Please enter an address');
            return;
        }

        // Basic Ethereum address validation
        if (!/^0x[a-fA-F0-9]{40}$/.test(address)) {
            setError('Invalid Ethereum address format');
            return;
        }

        // Check if alias already exists
        if (recipientBook.findByAlias(alias)) {
            setError('This name is already used');
            return;
        }

        // Save to recipient book
        try {
            recipientBook.add(alias, address);
            setSuccess(true);

            // Reset form and close after short delay
            setTimeout(() => {
                setAlias('');
                setAddress('');
                setSuccess(false);
                onSuccess?.();
                onClose();
            }, 1500);
        } catch (err) {
            setError('Failed to save recipient');
        }
    };

    const handleClose = () => {
        setAlias('');
        setAddress('');
        setError('');
        setSuccess(false);
        onClose();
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
                        onClick={handleClose}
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
                        <div className="bg-white rounded-[32px] shadow-2xl w-full max-w-md overflow-hidden">
                            {/* Header */}
                            <div className="flex justify-between items-center p-6 border-b border-gray-100">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                                        <UserPlus size={20} className="text-white" />
                                    </div>
                                    <div>
                                        <h3 className="font-bold text-lg">Add Recipient</h3>
                                        <p className="text-xs text-gray-500">Save a new contact</p>
                                    </div>
                                </div>
                                <button
                                    onClick={handleClose}
                                    className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center hover:bg-gray-200 transition-colors"
                                >
                                    <X size={20} className="text-gray-600" />
                                </button>
                            </div>

                            {/* Form */}
                            <form onSubmit={handleSubmit} className="p-6 space-y-4">
                                {/* Name Input */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Name
                                    </label>
                                    <input
                                        type="text"
                                        value={alias}
                                        onChange={(e) => setAlias(e.target.value)}
                                        placeholder="e.g., Alice, Bob, Team Lead"
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-medium focus:outline-none focus:border-blue-400 focus:bg-white transition-all"
                                        disabled={success}
                                    />
                                </div>

                                {/* Address Input */}
                                <div>
                                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                                        Wallet Address
                                    </label>
                                    <input
                                        type="text"
                                        value={address}
                                        onChange={(e) => setAddress(e.target.value)}
                                        placeholder="0x..."
                                        className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm font-mono focus:outline-none focus:border-blue-400 focus:bg-white transition-all"
                                        disabled={success}
                                    />
                                </div>

                                {/* Error Message */}
                                {error && (
                                    <motion.div
                                        initial={{ opacity: 0, y: -10 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        className="bg-red-50 border border-red-200 rounded-xl p-3 text-sm text-red-600 font-medium"
                                    >
                                        {error}
                                    </motion.div>
                                )}

                                {/* Success Message */}
                                {success && (
                                    <motion.div
                                        initial={{ opacity: 0, scale: 0.9 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-center gap-3"
                                    >
                                        <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center">
                                            <Check size={16} className="text-white" />
                                        </div>
                                        <div>
                                            <p className="text-sm font-bold text-green-700">Recipient Added!</p>
                                            <p className="text-xs text-green-600">You can now send payments to {alias}</p>
                                        </div>
                                    </motion.div>
                                )}

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    disabled={success}
                                    className="w-full bg-black text-white py-4 rounded-xl font-bold hover:bg-gray-800 disabled:bg-gray-300 disabled:cursor-not-allowed transition-all"
                                >
                                    {success ? 'Saved!' : 'Add Recipient'}
                                </button>
                            </form>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default AddRecipientModal;
