import type { ChatMessage } from '../components/ChatInterface';

export interface ChatThread {
    id: string;
    title: string;
    messages: ChatMessage[];
    createdAt: number;
    updatedAt: number;
}

const STORAGE_KEY = 'remit_chat_history';
const MAX_THREADS = 20; // Keep last 20 conversations

export class ChatHistoryStore {
    static getAllThreads(): ChatThread[] {
        try {
            const data = localStorage.getItem(STORAGE_KEY);
            if (!data) return [];
            const threads = JSON.parse(data) as ChatThread[];
            // Sort by most recent first
            return threads.sort((a, b) => b.updatedAt - a.updatedAt);
        } catch (error) {
            console.error('Error loading chat history:', error);
            return [];
        }
    }

    static getThread(id: string): ChatThread | null {
        const threads = this.getAllThreads();
        return threads.find(t => t.id === id) || null;
    }

    static saveThread(thread: ChatThread): void {
        try {
            let threads = this.getAllThreads();
            const existingIndex = threads.findIndex(t => t.id === thread.id);

            if (existingIndex >= 0) {
                threads[existingIndex] = thread;
            } else {
                threads.unshift(thread);
            }

            // Keep only MAX_THREADS
            if (threads.length > MAX_THREADS) {
                threads = threads.slice(0, MAX_THREADS);
            }

            localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
        } catch (error) {
            console.error('Error saving chat thread:', error);
        }
    }

    static deleteThread(id: string): void {
        try {
            const threads = this.getAllThreads().filter(t => t.id !== id);
            localStorage.setItem(STORAGE_KEY, JSON.stringify(threads));
        } catch (error) {
            console.error('Error deleting thread:', error);
        }
    }

    static clearAll(): void {
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (error) {
            console.error('Error clearing chat history:', error);
        }
    }

    static generateThreadId(): string {
        return `thread_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    static generateTitle(messages: ChatMessage[]): string {
        // Get first user message
        const firstUserMessage = messages.find(m => m.role === 'user');
        if (!firstUserMessage) return 'New Chat';

        // Extract first few words (max 4 words, 30 chars)
        const words = firstUserMessage.content.trim().split(/\s+/).slice(0, 4);
        let title = words.join(' ');

        if (title.length > 30) {
            title = title.substring(0, 27) + '...';
        }

        return title || 'New Chat';
    }
}
