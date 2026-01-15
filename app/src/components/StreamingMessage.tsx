import React, { memo } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { useStreamingText } from '../hooks/useStreamingText';

interface StreamingMessageProps {
    content: string;
    isUser: boolean;
    enableStreaming?: boolean;
}

export const StreamingMessage: React.FC<StreamingMessageProps> = memo(({
    content,
    isUser,
    enableStreaming = false
}) => {
    const { displayedText } = useStreamingText(
        enableStreaming && !isUser ? content : '',
        15
    );

    const textToShow = (enableStreaming && !isUser) ? displayedText : content;

    return (
        <div className={`px-5 py-3.5 rounded-[20px] max-w-[85%] text-sm leading-relaxed shadow-sm ${isUser
                ? 'bg-slate-900 text-white rounded-br-none'
                : 'bg-white text-slate-700 border border-slate-100 rounded-bl-none'
            }`}>
            {isUser ? (
                // User message: Plain text is fine
                textToShow
            ) : (
                // AI message: Render Markdown
                <div className="markdown-body">
                    <ReactMarkdown
                        remarkPlugins={[remarkGfm]}
                        components={{
                            p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
                            ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                            ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                            li: ({ children }) => <li className="pl-1">{children}</li>,
                            strong: ({ children }) => <span className="font-bold text-slate-900">{children}</span>,
                            a: ({ href, children }) => <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue-500 hover:underline">{children}</a>,
                        }}
                    >
                        {textToShow}
                    </ReactMarkdown>
                </div>
            )}

            {enableStreaming && !isUser && displayedText !== content && (
                <span className="inline-block w-1.5 h-4 bg-orange-500 ml-1 animate-pulse align-middle" />
            )}
        </div>
    );
});

StreamingMessage.displayName = 'StreamingMessage';
