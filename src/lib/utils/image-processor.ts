/**
 * Image processing utilities for thumbnails and compression
 */

import type { ProcessedImage } from '../types/note';

const MAX_THUMBNAIL_SIZE = 200;
const MAX_IMAGE_WIDTH = 1920;
const THUMBNAIL_QUALITY = 0.8;
const COMPRESSION_QUALITY = 0.85;
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export async function processImage(file: File): Promise<ProcessedImage> {
	// Check file size
	if (file.size > MAX_FILE_SIZE) {
		throw new Error(`Image is too large. Maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB`);
	}

	// Check file type
	if (!file.type.startsWith('image/')) {
		throw new Error('File is not an image');
	}

	const blob = file as Blob;
	const imageData = await loadImageFromBlob(blob);

	// Create thumbnail
	const thumbnail = await createImageThumbnail(blob, MAX_THUMBNAIL_SIZE);

	// Compress original if needed
	let processedBlob = blob;
	if (imageData.width > MAX_IMAGE_WIDTH) {
		processedBlob = await compressImage(blob, MAX_IMAGE_WIDTH, COMPRESSION_QUALITY);
	}

	return {
		original: processedBlob,
		thumbnail,
		mimeType: file.type,
		width: imageData.width,
		height: imageData.height
	};
}

function loadImageFromBlob(blob: Blob): Promise<{ width: number; height: number }> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		const url = URL.createObjectURL(blob);

		img.onload = () => {
			URL.revokeObjectURL(url);
			resolve({
				width: img.width,
				height: img.height
			});
		};

		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error('Failed to load image'));
		};

		img.src = url;
	});
}

export async function createImageThumbnail(
	blob: Blob,
	maxSize: number = MAX_THUMBNAIL_SIZE
): Promise<Blob> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		const url = URL.createObjectURL(blob);

		img.onload = () => {
			URL.revokeObjectURL(url);

			// Calculate dimensions maintaining aspect ratio
			let width = img.width;
			let height = img.height;

			if (width > height) {
				if (width > maxSize) {
					height = (height * maxSize) / width;
					width = maxSize;
				}
			} else {
				if (height > maxSize) {
					width = (width * maxSize) / height;
					height = maxSize;
				}
			}

			// Create canvas
			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;

			const ctx = canvas.getContext('2d');
			if (!ctx) {
				reject(new Error('Failed to get canvas context'));
				return;
			}

			// Draw image to canvas
			ctx.drawImage(img, 0, 0, width, height);

			// Convert to blob
			canvas.toBlob(
				(blob) => {
					if (blob) {
						resolve(blob);
					} else {
						reject(new Error('Failed to create thumbnail blob'));
					}
				},
				'image/jpeg',
				THUMBNAIL_QUALITY
			);
		};

		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error('Failed to load image for thumbnail'));
		};

		img.src = url;
	});
}

export async function compressImage(
	blob: Blob,
	maxWidth: number = MAX_IMAGE_WIDTH,
	quality: number = COMPRESSION_QUALITY
): Promise<Blob> {
	return new Promise((resolve, reject) => {
		const img = new Image();
		const url = URL.createObjectURL(blob);

		img.onload = () => {
			URL.revokeObjectURL(url);

			// Calculate dimensions maintaining aspect ratio
			let width = img.width;
			let height = img.height;

			if (width > maxWidth) {
				height = (height * maxWidth) / width;
				width = maxWidth;
			}

			// Create canvas
			const canvas = document.createElement('canvas');
			canvas.width = width;
			canvas.height = height;

			const ctx = canvas.getContext('2d');
			if (!ctx) {
				reject(new Error('Failed to get canvas context'));
				return;
			}

			// Draw image to canvas
			ctx.drawImage(img, 0, 0, width, height);

			// Convert to blob
			canvas.toBlob(
				(blob) => {
					if (blob) {
						resolve(blob);
					} else {
						reject(new Error('Failed to compress image'));
					}
				},
				'image/jpeg',
				quality
			);
		};

		img.onerror = () => {
			URL.revokeObjectURL(url);
			reject(new Error('Failed to load image for compression'));
		};

		img.src = url;
	});
}
