// Recipient Book - Local Storage Management

export interface Recipient {
    alias: string;
    address: string;
    addedAt: number;
}

const STORAGE_KEY = 'remit_recipients';

export const recipientBook = {
    // Get all recipients
    getAll(): Recipient[] {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    },

    // Add a new recipient
    add(alias: string, address: string): boolean {
        const recipients = this.getAll();

        // Check if alias already exists
        if (recipients.some(r => r.alias.toLowerCase() === alias.toLowerCase())) {
            return false;
        }

        recipients.push({
            alias,
            address,
            addedAt: Date.now(),
        });

        localStorage.setItem(STORAGE_KEY, JSON.stringify(recipients));
        return true;
    },

    // Find recipient by alias
    findByAlias(alias: string): Recipient | undefined {
        return this.getAll().find(r => r.alias.toLowerCase() === alias.toLowerCase());
    },

    // Remove recipient
    remove(alias: string): boolean {
        const recipients = this.getAll().filter(
            r => r.alias.toLowerCase() !== alias.toLowerCase()
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(recipients));
        return true;
    },

    // Get all as context for AI
    getContext(): string {
        const recipients = this.getAll();
        if (recipients.length === 0) return 'No recipients saved yet.';

        return recipients
            .map(r => `${r.alias}: ${r.address}`)
            .join('\n');
    },
};
