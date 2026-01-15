import React, { useState, useEffect } from 'react';
import { X, Clock, Users, Check, ChevronRight, DollarSign } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { recipientBook, type Recipient } from '../utils/recipientBook';
import { scheduler } from '../utils/scheduler';

interface SchedulePayrollModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const SchedulePayrollModal: React.FC<SchedulePayrollModalProps> = ({ isOpen, onClose }) => {
    const [step, setStep] = useState(1); // 1: Details, 2: Recipients, 3: Confirm
    const [taskName, setTaskName] = useState('');
    const [frequency, setFrequency] = useState<'once' | 'weekly' | 'monthly'>('monthly');
    const [date, setDate] = useState('');
    const [selectedToken, setSelectedToken] = useState('USDT');
    const [amountPerPerson, setAmountPerPerson] = useState('');

    // Recipient Selection
    const [contacts, setContacts] = useState<Recipient[]>([]);
    const [selectedRecipients, setSelectedRecipients] = useState<string[]>([]); // List of aliases

    useEffect(() => {
        if (isOpen) {
            setContacts(recipientBook.getAll());
            // Default next month/week logic could go here
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            setDate(tomorrow.toISOString().split('T')[0]);
        }
    }, [isOpen]);

    const toggleRecipient = (alias: string) => {
        setSelectedRecipients(prev =>
            prev.includes(alias)
                ? prev.filter(a => a !== alias)
                : [...prev, alias]
        );
    };

    const handleSave = () => {
        if (!taskName || selectedRecipients.length === 0 || !amountPerPerson || !date) return;

        // Convert aliases to addresses
        const recipientsData = selectedRecipients.map(alias => {
            const contact = recipientBook.findByAlias(alias);
            return contact ? contact.address : null;
        }).filter(Boolean) as string[];

        // Create same amount for everyone for now
        const amountsList = new Array(recipientsData.length).fill(amountPerPerson);

        scheduler.add({
            name: taskName,
            recipients: selectedRecipients, // Store aliases for readability
            amounts: amountsList,
            token: selectedToken,
            frequency,
            nextDue: new Date(date).getTime(),
        });

        onClose();
        alert('Payroll Scheduled Successfully!');
        // Reset
        setStep(1);
        setTaskName('');
        setSelectedRecipients([]);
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
                        initial={{ y: '100%' }}
                        animate={{ y: 0 }}
                        exit={{ y: '100%' }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className="fixed bottom-0 left-0 right-0 z-[60] bg-white rounded-t-[32px] shadow-2xl max-w-md mx-auto h-[85vh] flex flex-col"
                    >
                        {/* Header */}
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <div>
                                <h3 className="font-bold text-xl">Schedule Payroll</h3>
                                <div className="flex gap-2 mt-1">
                                    <span className={`w-2 h-2 rounded-full ${step >= 1 ? 'bg-orange-500' : 'bg-gray-200'}`} />
                                    <span className={`w-2 h-2 rounded-full ${step >= 2 ? 'bg-orange-500' : 'bg-gray-200'}`} />
                                    <span className={`w-2 h-2 rounded-full ${step >= 3 ? 'bg-orange-500' : 'bg-gray-200'}`} />
                                </div>
                            </div>
                            <button onClick={onClose} className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                                <X size={20} className="text-gray-600" />
                            </button>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {step === 1 && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Payroll Name</label>
                                        <input
                                            value={taskName}
                                            onChange={e => setTaskName(e.target.value)}
                                            placeholder="e.g. Engineering Jan Salary"
                                            className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 font-medium outline-none focus:border-orange-500 transition-colors"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Frequency</label>
                                            <select
                                                value={frequency}
                                                onChange={(e: any) => setFrequency(e.target.value)}
                                                className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 font-medium outline-none"
                                            >
                                                <option value="once">One-time</option>
                                                <option value="weekly">Weekly</option>
                                                <option value="monthly">Monthly</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-sm font-bold text-gray-700 mb-2">Next Due Date</label>
                                            <input
                                                type="date"
                                                value={date}
                                                onChange={e => setDate(e.target.value)}
                                                className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 font-medium outline-none"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-sm font-bold text-gray-700 mb-2">Asset & Amount (Per Person)</label>
                                        <div className="flex gap-4">
                                            <div className="w-1/3">
                                                <select
                                                    value={selectedToken}
                                                    onChange={e => setSelectedToken(e.target.value)}
                                                    className="w-full p-4 bg-gray-50 rounded-xl border border-gray-100 font-bold outline-none"
                                                >
                                                    <option value="USDT">USDT</option>
                                                    <option value="DAI">DAI</option>
                                                    <option value="ETH">ETH</option>
                                                </select>
                                            </div>
                                            <div className="flex-1 relative">
                                                <input
                                                    type="number"
                                                    value={amountPerPerson}
                                                    onChange={e => setAmountPerPerson(e.target.value)}
                                                    placeholder="0.00"
                                                    className="w-full p-4 pl-8 bg-gray-50 rounded-xl border border-gray-100 font-bold outline-none focus:border-orange-500 transition-colors"
                                                />
                                                <DollarSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div>
                                    <div className="flex justify-between items-center mb-4">
                                        <h4 className="font-bold text-gray-900">Select Recipients</h4>
                                        <span className="text-sm font-bold text-orange-600 bg-orange-50 px-3 py-1 rounded-full">
                                            {selectedRecipients.length} Selected
                                        </span>
                                    </div>

                                    {contacts.length === 0 ? (
                                        <div className="text-center py-10 bg-gray-50 rounded-2xl border border-dashed border-gray-200">
                                            <Users className="mx-auto text-gray-300 mb-2" size={32} />
                                            <p className="text-sm text-gray-500">Address book is empty.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-3">
                                            {contacts.map(contact => (
                                                <div
                                                    key={contact.alias}
                                                    onClick={() => toggleRecipient(contact.alias)}
                                                    className={`flex items-center justify-between p-4 rounded-xl border transition-all cursor-pointer ${selectedRecipients.includes(contact.alias)
                                                        ? 'bg-orange-50 border-orange-200'
                                                        : 'bg-white border-gray-100 hover:border-gray-200'
                                                        }`}
                                                >
                                                    <div className="flex items-center gap-3">
                                                        <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm ${selectedRecipients.includes(contact.alias)
                                                            ? 'bg-orange-500 text-white'
                                                            : 'bg-gray-100 text-gray-500'
                                                            }`}>
                                                            {contact.alias[0]}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-sm">{contact.alias}</p>
                                                            <p className="text-xs text-gray-400 truncate w-32">{contact.address}</p>
                                                        </div>
                                                    </div>
                                                    {selectedRecipients.includes(contact.alias) && (
                                                        <Check size={20} className="text-orange-500" />
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            )}

                            {step === 3 && (
                                <div className="space-y-6">
                                    <div className="bg-orange-50 rounded-2xl p-6 text-center">
                                        <p className="text-sm text-gray-500 font-medium mb-1">Total Estimated Payroll</p>
                                        <h2 className="text-4xl font-black text-gray-900 mb-2">
                                            ${(Number(amountPerPerson || 0) * selectedRecipients.length).toFixed(2)}
                                        </h2>
                                        <div className="inline-flex items-center gap-2 bg-white px-3 py-1 rounded-full border border-orange-100 shadow-sm">
                                            <Clock size={14} className="text-orange-500" />
                                            <span className="text-xs font-bold text-gray-600">
                                                Next run: {date}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="bg-gray-50 rounded-2xl p-4">
                                        <h5 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Summary</h5>
                                        <div className="space-y-3 text-sm">
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Recipients</span>
                                                <span className="font-bold">{selectedRecipients.length} people</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Amount per person</span>
                                                <span className="font-bold">{amountPerPerson} {selectedToken}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-500">Frequency</span>
                                                <span className="font-bold capitalize">{frequency}</span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Footer / Actions */}
                        <div className="p-6 border-t border-gray-100 bg-white pb-8">
                            {step < 3 ? (
                                <button
                                    onClick={() => setStep(s => s + 1)}
                                    disabled={
                                        (step === 1 && (!taskName || !amountPerPerson || !date)) ||
                                        (step === 2 && selectedRecipients.length === 0)
                                    }
                                    className="w-full py-4 bg-black text-white rounded-xl font-bold flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    Continue <ChevronRight size={18} />
                                </button>
                            ) : (
                                <button
                                    onClick={handleSave}
                                    className="w-full py-4 bg-orange-500 text-white rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-200"
                                >
                                    Confirm Schedule
                                </button>
                            )}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default SchedulePayrollModal;
