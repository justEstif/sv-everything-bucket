export interface Note {
	id?: number;
	content: string;
	createdAt: Date;
	updatedAt: Date;
	type: 'text' | 'link' | 'code' | 'image';
}
