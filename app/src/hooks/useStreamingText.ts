import { useState, useEffect } from 'react';

/**
 * Custom hook for streaming text effect (typing animation)
 */
export const useStreamingText = (fullText: string, speed: number = 20) => {
    const [displayedText, setDisplayedText] = useState('');
    const [isStreaming, setIsStreaming] = useState(false);
    const [isComplete, setIsComplete] = useState(false);

    useEffect(() => {
        if (!fullText) {
            setDisplayedText('');
            setIsComplete(true);
            return;
        }

        setIsStreaming(true);
        setIsComplete(false);
        setDisplayedText('');

        let currentIndex = 0;
        const interval = setInterval(() => {
            if (currentIndex < fullText.length) {
                setDisplayedText(fullText.substring(0, currentIndex + 1));
                currentIndex++;
            } else {
                setIsStreaming(false);
                setIsComplete(true);
                clearInterval(interval);
            }
        }, speed);

        return () => clearInterval(interval);
    }, [fullText, speed]);

    return { displayedText, isStreaming, isComplete };
};
