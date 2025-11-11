import Dexie, { type Table } from 'dexie';
import type { Note } from '../types/note';

class Database extends Dexie {
	notes!: Table<Note, number>;

	constructor() {
		super('EverythingBucketDB');
		this.version(1).stores({
			notes: '++id, content, createdAt, updatedAt, type'
		});
		this.version(2).stores({
			notes: '++id, content, createdAt, updatedAt, type'
		});
	}
}

export const db = new Database();

// Initialize database on import
if (typeof window !== 'undefined') {
	db.open().catch((err) => {
		console.error('Failed to open database:', err);
	});
}
