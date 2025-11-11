import { db } from './database';
import type { Note, LinkMetadata, ImageData, ProcessedImage } from '../types/note';

export async function createNote(
	content: string,
	type: Note['type'] = 'text',
	metadata?: {
		linkMetadata?: LinkMetadata;
		imageData?: ImageData;
		codeMetadata?: { language?: string; filename?: string };
	}
): Promise<Note> {
	const now = new Date();
	const note: Omit<Note, 'id'> = {
		content: content.trim(),
		createdAt: now,
		updatedAt: now,
		type,
		...(metadata?.linkMetadata && { linkMetadata: metadata.linkMetadata }),
		...(metadata?.imageData && { imageData: metadata.imageData }),
		...(metadata?.codeMetadata && { codeMetadata: metadata.codeMetadata })
	};

	try {
		const id = await db.notes.add(note as Note);
		return { ...note, id } as Note;
	} catch (error) {
		console.error('Error creating note:', error);
		throw new Error('Failed to create note');
	}
}

export async function createNoteWithImage(
	imageData: ProcessedImage,
	caption?: string
): Promise<Note> {
	const now = new Date();
	const note: Omit<Note, 'id'> = {
		content: caption || '',
		createdAt: now,
		updatedAt: now,
		type: 'image',
		imageData: {
			blob: imageData.original,
			thumbnail: imageData.thumbnail,
			mimeType: imageData.mimeType,
			width: imageData.width,
			height: imageData.height
		}
	};

	try {
		const id = await db.notes.add(note as Note);
		return { ...note, id } as Note;
	} catch (error) {
		console.error('Error creating image note:', error);
		throw new Error('Failed to create image note');
	}
}

export async function createNoteWithLink(
	url: string,
	metadata?: LinkMetadata,
	note?: string
): Promise<Note> {
	return createNote(note || url, 'link', {
		linkMetadata: metadata || { url }
	});
}

export async function createNoteWithCode(
	code: string,
	language?: string,
	note?: string
): Promise<Note> {
	return createNote(note || code, 'code', {
		codeMetadata: { language }
	});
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
