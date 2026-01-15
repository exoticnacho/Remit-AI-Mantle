export interface ScheduledTask {
    id: string;
    name: string;      // e.g., "Monthly Dev Team Salary"
    recipients: string[]; // List of aliases or addresses
    amounts: string[];    // Corresponding amounts
    token: string;        // Token symbol or address
    frequency: 'once' | 'daily' | 'weekly' | 'monthly';
    nextDue: number;      // Timestamp
    lastRun?: number;     // Timestamp
    createdAt: number;
    status: 'active' | 'paused' | 'completed';
}

const STORAGE_KEY = 'remit_schedules';

export const scheduler = {
    getAll(): ScheduledTask[] {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    },

    add(task: Omit<ScheduledTask, 'id' | 'createdAt' | 'lastRun' | 'status'>): ScheduledTask {
        const tasks = this.getAll();
        const newTask: ScheduledTask = {
            ...task,
            id: crypto.randomUUID(),
            createdAt: Date.now(),
            status: 'active'
        };
        tasks.push(newTask);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        return newTask;
    },

    update(id: string, updates: Partial<ScheduledTask>): void {
        const tasks = this.getAll();
        const index = tasks.findIndex(t => t.id === id);
        if (index !== -1) {
            tasks[index] = { ...tasks[index], ...updates };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
        }
    },

    remove(id: string): void {
        const tasks = this.getAll().filter(t => t.id !== id);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
    },

    getDueTasks(): ScheduledTask[] {
        const now = Date.now();
        return this.getAll().filter(t => t.status === 'active' && t.nextDue <= now);
    }
};
