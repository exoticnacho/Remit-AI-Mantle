import React, { useState, useEffect, useRef } from 'react';
import { Mic, Send, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { parseUserIntent } from '../utils/aiParser';
import type { AIResponse } from '../utils/aiParser';
import { useVoiceInput } from '../hooks/useVoiceInput';
import { VoiceMode } from './VoiceMode';
import { FileUpload } from './FileUpload';
import { StreamingMessage } from './StreamingMessage';
import { processFileForAI, MAX_FILES_PER_MESSAGE, type FileAttachment } from '../utils/fileProcessor';
import { playSound } from '../utils/soundEffects';

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
    aiResponse?: AIResponse;
    isStreaming?: boolean; // For streaming text effect
}

interface ChatInterfaceProps {
    messages: ChatMessage[];
    onAddMessage: (message: ChatMessage) => void;
    onTransactionRequest?: (aiResponse: AIResponse) => void;
    walletContext?: {
        address?: string;
        usdtBalance?: string;
        daiBalance?: string;
        poolBalance?: string;
    };
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onAddMessage, onTransactionRequest, walletContext }) => {
    const [message, setMessage] = useState('');
    const [isProcessing, setIsProcessing] = useState(false);
    const [viewMode, setViewMode] = useState<'text' | 'voice'>('text');
    const [dynamicSuggestions, setDynamicSuggestions] = useState<string[]>(['Check my balance', 'Add recipient', 'How to earn yield?']);
    const [attachedFiles, setAttachedFiles] = useState<File[]>([]);
    const [uploadError, setUploadError] = useState<string | null>(null);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const { isListening, transcript, clearTranscript } = useVoiceInput();

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    // Update message from voice transcript
    useEffect(() => {
        if (transcript) {
            setMessage(transcript);
        }
    }, [transcript]);

    const handleSend = async (textToPulse?: string) => {
        const textToUse = textToPulse || message;
        if ((!textToUse.trim() && attachedFiles.length === 0) || isProcessing) return;

        const userMessage = textToUse.trim() || "Please analyze the attached file(s)";
        if (!textToPulse) setMessage('');
        clearTranscript();

        // Show user message with file indicators
        const fileIndicator = attachedFiles.length > 0
            ? `\n📎 ${attachedFiles.map(f => f.name).join(', ')}`
            : '';
        onAddMessage({ role: 'user', content: userMessage + fileIndicator });
        playSound('sent'); // Play sent sound
        setIsProcessing(true);

        try {
            // Process files
            const processedFiles: Array<FileAttachment | { type: 'text'; content: string }> = [];
            let additionalContext = '';

            for (const file of attachedFiles) {
                try {
                    const processed = await processFileForAI(file);
                    if ('type' in processed && processed.type === 'text') {
                        // Excel/CSV converted to text
                        additionalContext += `\n\n${processed.content}`;
                    } else {
                        // Image/PDF as attachment
                        processedFiles.push(processed as FileAttachment);
                    }
                } catch (error) {
                    setUploadError((error as Error).message);
                    setIsProcessing(false);
                    return;
                }
            }

            // Pass the current messages as history (limiting to roles and content)
            const history = messages.map(m => ({ role: m.role, content: m.content }));

            // Prepare attachments for AI (only FileAttachment, not text)
            const attachments = processedFiles.length > 0
                ? processedFiles
                    .filter((f): f is FileAttachment => 'mimeType' in f)
                    .map(f => ({ mimeType: f.mimeType, data: f.data }))
                : undefined;

            const aiResponse = await parseUserIntent(
                userMessage + additionalContext,
                walletContext,
                history,
                attachments
            );

            // Update dynamic suggestions if AI provided them
            if (aiResponse.suggestions && aiResponse.suggestions.length > 0) {
                setDynamicSuggestions(aiResponse.suggestions.slice(0, 3));
            }

            // Display warnings if any
            let responseContent = aiResponse.explanation;
            if (aiResponse.warnings && aiResponse.warnings.length > 0) {
                responseContent = `⚠️ ${aiResponse.warnings.join('\n⚠️ ')}\n\n${aiResponse.explanation}`;
            }

            playSound('received'); // Play received sound
            onAddMessage({
                role: 'assistant',
                content: responseContent,
                aiResponse,
                isStreaming: true // Enable streaming effect for AI responses
            });

            if (aiResponse.transaction && onTransactionRequest) {
                onTransactionRequest(aiResponse);
            }

            // Clear files after successful send
            setAttachedFiles([]);
        } catch (error) {
            onAddMessage({
                role: 'assistant',
                content: 'Sorry, I encountered an error processing your request.'
            });
        } finally {
            setIsProcessing(false);
        }
    };

    const handleVoice = () => {
        // Switch to Voice Mode when mic is clicked
        setViewMode('voice');
    };

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = Array.from(e.target.files || []);
        setUploadError(null);

        // Validate file count
        if (attachedFiles.length + files.length > MAX_FILES_PER_MESSAGE) {
            setUploadError(`Maximum ${MAX_FILES_PER_MESSAGE} files per message`);
            return;
        }

        setAttachedFiles(prev => [...prev, ...files]);
    };

    const handleRemoveFile = (index: number) => {
        setAttachedFiles(prev => prev.filter((_, i) => i !== index));
        setUploadError(null);
    };

    return (
        <div className="w-full h-full flex flex-col relative overflow-hidden bg-[#F5F5F7]">
            <AnimatePresence mode="wait">
                {viewMode === 'voice' ? (
                    <motion.div
                        key="voice-mode"
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.3, ease: "easeInOut" }}
                        className="fixed inset-0 z-50"
                    >
                        <VoiceMode
                            transcript={transcript}
                            isListening={isListening}
                            isProcessing={isProcessing}
                            onClose={() => setViewMode('text')}
                            onToggleListen={() => { }} // Handled internally in VoiceMode
                            onSend={handleSend}
                            messages={messages}
                        />
                    </motion.div>
                ) : (
                    <motion.div
                        key="text-mode"
                        className="flex-1 flex flex-col px-6 pb-6 overflow-hidden"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                    >
                        {/* Improved Text Chat Layout */}
                        <div className="flex-1 overflow-y-auto mb-2 space-y-6 px-1 scrollbar-hide pt-10">
                            <AnimatePresence initial={false}>
                                {messages.length === 0 && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="h-full flex flex-col items-center justify-center -mt-20"
                                    >
                                        <div className="w-20 h-20 rounded-full bg-orange-50/50 flex items-center justify-center mb-6">
                                            <span className="text-3xl bg-gradient-to-tr from-amber-400 to-orange-500 bg-clip-text text-transparent transform scale-125">✨</span>
                                        </div>
                                        <h3 className="text-lg font-semibold text-slate-800 mb-2">
                                            Ask me to send money or
                                        </h3>
                                        <p className="text-md text-slate-400">
                                            schedule a payroll.
                                        </p>
                                    </motion.div>
                                )}
                                {messages.map((msg, i) => (
                                    <motion.div
                                        key={i}
                                        initial={{ opacity: 0, y: 10, scale: 0.98 }}
                                        animate={{ opacity: 1, y: 0, scale: 1 }}
                                        className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                    >
                                        <StreamingMessage
                                            content={msg.content}
                                            isUser={msg.role === 'user'}
                                            enableStreaming={msg.isStreaming}
                                        />
                                    </motion.div>
                                ))}
                                {isProcessing && (
                                    <motion.div
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        className="flex items-center gap-2 text-slate-400 ml-2"
                                    >
                                        <Loader2 size={14} className="animate-spin text-orange-400" />
                                        <span className="text-xs font-bold tracking-wider opacity-75">THINKING</span>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Dynamic AI Suggestions */}
                        <div className="flex justify-center gap-6 mb-8 mt-auto">
                            {dynamicSuggestions.map((suggestion, i) => (
                                <button
                                    key={i}
                                    onClick={() => handleSend(suggestion)}
                                    disabled={isProcessing}
                                    className="text-[11px] font-bold text-slate-500 hover:text-slate-800 transition-colors uppercase tracking-wide disabled:opacity-50"
                                >
                                    {suggestion}
                                </button>
                            ))}
                        </div>

                        {/* Premium Input Area */}
                        <div className="relative flex items-center gap-2 pb-2">
                            <div className="flex-1 relative group">
                                <input
                                    type="text"
                                    value={message}
                                    onChange={(e) => setMessage(e.target.value)}
                                    onKeyPress={(e) => e.key === 'Enter' && handleSend()}
                                    placeholder="Type a message..."
                                    disabled={isProcessing}
                                    className="w-full bg-white border border-slate-100 rounded-full py-3.5 pl-6 pr-6 text-sm font-medium placeholder:text-slate-300 focus:outline-none focus:border-orange-100 focus:ring-4 focus:ring-orange-50/50 transition-all shadow-sm group-hover:shadow-md"
                                />
                            </div>

                            {/* File Upload */}
                            <FileUpload
                                attachedFiles={attachedFiles}
                                onFileSelect={handleFileSelect}
                                onRemoveFile={handleRemoveFile}
                                uploadError={uploadError}
                                disabled={isProcessing}
                            />

                            {/* Dominant Voice Button */}
                            <button
                                onClick={handleVoice}
                                disabled={isProcessing}
                                className="p-3.5 rounded-full bg-gradient-to-tr from-violet-500 to-fuchsia-500 text-white shadow-lg shadow-violet-200 hover:shadow-violet-300 hover:scale-110 active:scale-95 transition-all duration-300 group"
                            >
                                <Mic size={22} className="group-hover:animate-pulse" />
                            </button>

                            {/* Send Button (Only shows when typing) */}
                            <AnimatePresence>
                                {(message.trim() || attachedFiles.length > 0) && (
                                    <motion.button
                                        initial={{ scale: 0, opacity: 0, width: 0, padding: 0, marginLeft: 0 }}
                                        animate={{ scale: 1, opacity: 1, width: 'auto', padding: '0.875rem', marginLeft: '0.5rem' }}
                                        exit={{ scale: 0, opacity: 0, width: 0, padding: 0, marginLeft: 0 }}
                                        transition={{ duration: 0.2, ease: "easeInOut" }}
                                        onClick={() => handleSend()}
                                        disabled={isProcessing}
                                        className="rounded-full bg-slate-900 text-white shadow-md hover:bg-black overflow-hidden whitespace-nowrap"
                                    >
                                        {isProcessing ? <Loader2 size={20} className="animate-spin" /> : <Send size={20} />}
                                    </motion.button>
                                )}
                            </AnimatePresence>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ChatInterface;
