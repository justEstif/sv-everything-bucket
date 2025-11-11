/**
 * Handles clipboard paste events to extract images
 */

export async function handleClipboardPaste(event: ClipboardEvent): Promise<File[] | null> {
	const clipboardData = event.clipboardData;
	if (!clipboardData) {
		return null;
	}

	const items = Array.from(clipboardData.items);
	const imageFiles: File[] = [];

	for (const item of items) {
		if (item.type.startsWith('image/')) {
			const file = item.getAsFile();
			if (file) {
				imageFiles.push(file);
			}
		}
	}

	return imageFiles.length > 0 ? imageFiles : null;
}
