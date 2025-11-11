import { db } from './database';
import type { Note } from '../types/note';

export async function createNote(content: string, type: Note['type'] = 'text'): Promise<Note> {
	const now = new Date();
	const note: Omit<Note, 'id'> = {
		content: content.trim(),
		createdAt: now,
		updatedAt: now,
		type
	};

	try {
		const id = await db.notes.add(note as Note);
		return { ...note, id } as Note;
	} catch (error) {
		console.error('Error creating note:', error);
		throw new Error('Failed to create note');
	}
}

export async function getAllNotes(): Promise<Note[]> {
	try {
		return await db.notes.orderBy('createdAt').reverse().toArray();
	} catch (error) {
		console.error('Error fetching notes:', error);
		throw new Error('Failed to fetch notes');
	}
}

export async function getNoteById(id: number): Promise<Note | undefined> {
	try {
		return await db.notes.get(id);
	} catch (error) {
		console.error('Error fetching note:', error);
		throw new Error('Failed to fetch note');
	}
}

export async function updateNote(id: number, content: string): Promise<number> {
	try {
		const updated = await db.notes.update(id, {
			content: content.trim(),
			updatedAt: new Date()
		});
		if (updated === 0) {
			throw new Error('Note not found');
		}
		return updated;
	} catch (error) {
		console.error('Error updating note:', error);
		throw new Error('Failed to update note');
	}
}

export async function deleteNote(id: number): Promise<void> {
	try {
		await db.notes.delete(id);
	} catch (error) {
		console.error('Error deleting note:', error);
		throw new Error('Failed to delete note');
	}
}
