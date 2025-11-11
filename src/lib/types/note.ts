export interface LinkMetadata {
	url: string;
	title?: string;
	description?: string;
	favicon?: string;
}

export interface ImageData {
	blob: Blob;
	thumbnail?: Blob;
	mimeType: string;
	width?: number;
	height?: number;
}

export interface CodeMetadata {
	language?: string;
	filename?: string;
}

export interface ProcessedImage {
	original: Blob;
	thumbnail: Blob;
	mimeType: string;
	width: number;
	height: number;
}

export interface Note {
	id?: number;
	content: string;
	createdAt: Date;
	updatedAt: Date;
	type: 'text' | 'link' | 'code' | 'image';
	linkMetadata?: LinkMetadata;
	imageData?: ImageData;
	codeMetadata?: CodeMetadata;
}
