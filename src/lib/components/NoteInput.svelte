<script lang="ts">
	import {
		createNote,
		createNoteWithImage,
		createNoteWithLink,
		createNoteWithCode
	} from '$lib/db/notes';
	import { detectUrl } from '$lib/utils/url-detector';
	import { detectCodeSnippet } from '$lib/utils/code-detector';
	import { processImage } from '$lib/utils/image-processor';
	import { handleClipboardPaste } from '$lib/utils/clipboard-handler';
	import { fetchLinkMetadata } from '$lib/utils/link-metadata';

	let { onNoteCreated } = $props<{ onNoteCreated?: () => void }>();

	let inputValue = $state('');
	let isSubmitting = $state(false);
	let error = $state<string | null>(null);
	let isDragging = $state(false);
	let pendingImages: File[] = $state([]);
	let fileInput: HTMLInputElement | null = $state(null);

	async function handleSubmit() {
		if (isSubmitting) {
			return;
		}

		// Handle images first (from drag-drop or paste)
		if (pendingImages.length > 0) {
			await handleImageSubmission();
			return;
		}

		// Handle text content
		if (!inputValue.trim()) {
			return;
		}

		isSubmitting = true;
		error = null;

		try {
			// Detect content type
			const url = detectUrl(inputValue.trim());
			if (url) {
				// Fetch link metadata
				const metadata = await fetchLinkMetadata(url);
				await createNoteWithLink(url, metadata, inputValue.trim());
			} else {
				const codeDetection = detectCodeSnippet(inputValue.trim());
				if (codeDetection.isCode) {
					// Extract code from markdown fences if present
					const codeMatch = inputValue.trim().match(/^```(\w+)?\n?([\s\S]*?)```$/m);
					const code = codeMatch ? codeMatch[2].trim() : inputValue.trim();
					const language = codeMatch ? codeMatch[1] : codeDetection.language;
					await createNoteWithCode(code, language);
				} else {
					// Regular text note
					await createNote(inputValue.trim());
				}
			}
			inputValue = '';
			onNoteCreated?.();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to create note';
			console.error('Error creating note:', err);
		} finally {
			isSubmitting = false;
		}
	}

	async function handleImageSubmission() {
		if (pendingImages.length === 0 || isSubmitting) {
			return;
		}

		isSubmitting = true;
		error = null;

		try {
			for (const file of pendingImages) {
				const processedImage = await processImage(file);
				const caption = inputValue.trim() || undefined;
				await createNoteWithImage(processedImage, caption);
			}
			pendingImages = [];
			inputValue = '';
			onNoteCreated?.();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to process image';
			console.error('Error processing image:', err);
		} finally {
			isSubmitting = false;
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
			e.preventDefault();
			handleSubmit();
		}
	}

	async function handlePaste(e: ClipboardEvent) {
		const imageFiles = await handleClipboardPaste(e);
		if (imageFiles && imageFiles.length > 0) {
			e.preventDefault();
			pendingImages = [...pendingImages, ...imageFiles];
		}
	}

	function handleDragOver(e: DragEvent) {
		e.preventDefault();
		e.stopPropagation();
		isDragging = true;
	}

	function handleDragLeave(e: DragEvent) {
		e.preventDefault();
		e.stopPropagation();
		isDragging = false;
	}

	async function handleDrop(e: DragEvent) {
		e.preventDefault();
		e.stopPropagation();
		isDragging = false;

		const files = Array.from(e.dataTransfer?.files || []);
		const imageFiles = files.filter((file) => file.type.startsWith('image/'));

		if (imageFiles.length > 0) {
			pendingImages = [...pendingImages, ...imageFiles];
		}
	}

	function handleFileSelect(e: Event) {
		const target = e.target as HTMLInputElement;
		const files = Array.from(target.files || []);
		const imageFiles = files.filter((file) => file.type.startsWith('image/'));
		if (imageFiles.length > 0) {
			pendingImages = [...pendingImages, ...imageFiles];
		}
		// Reset input
		if (target) {
			target.value = '';
		}
	}

	function removePendingImage(index: number) {
		pendingImages = pendingImages.filter((_, i) => i !== index);
	}
</script>

<div class="w-full">
	<div class="form-control">
		<div
			class="relative border-2 border-dashed rounded-lg transition-colors {isDragging
				? 'border-primary bg-primary/10'
				: 'border-base-300'}"
			ondragover={handleDragOver}
			ondragleave={handleDragLeave}
			ondrop={handleDrop}
		>
			<textarea
				bind:value={inputValue}
				onkeydown={handleKeydown}
				onpaste={handlePaste}
				placeholder="Capture anything... (Ctrl/Cmd+Enter to submit)&#10;Drag & drop images or paste from clipboard"
				class="textarea textarea-bordered w-full min-h-[100px] resize-none border-0 focus:outline-none"
				disabled={isSubmitting}
			></textarea>
			{#if pendingImages.length > 0}
				<div class="px-4 pb-2 space-y-2">
					{#each pendingImages as image, index}
						<div class="flex items-center gap-2 bg-base-200 rounded p-2">
							<img
								src={URL.createObjectURL(image)}
								alt="Preview"
								class="w-12 h-12 object-cover rounded"
							/>
							<div class="flex-1 min-w-0">
								<p class="text-sm truncate">{image.name}</p>
								<p class="text-xs text-gray-500">
									{(image.size / 1024).toFixed(1)} KB
								</p>
							</div>
							<button
								onclick={() => removePendingImage(index)}
								class="btn btn-ghost btn-xs"
								aria-label="Remove image"
							>
								<svg
									xmlns="http://www.w3.org/2000/svg"
									class="h-4 w-4"
									fill="none"
									viewBox="0 0 24 24"
									stroke="currentColor"
								>
									<path
										stroke-linecap="round"
										stroke-linejoin="round"
										stroke-width="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>
					{/each}
				</div>
			{/if}
		</div>
		<div class="flex items-center justify-between mt-2">
			<div class="flex items-center gap-2">
				<input
					bind:this={fileInput}
					type="file"
					accept="image/*"
					multiple
					class="hidden"
					onchange={handleFileSelect}
				/>
				<button
					onclick={() => fileInput?.click()}
					class="btn btn-ghost btn-sm"
					disabled={isSubmitting}
					aria-label="Upload image"
				>
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
						/>
					</svg>
				</button>
				<button
					onclick={handleSubmit}
					disabled={(!inputValue.trim() && pendingImages.length === 0) || isSubmitting}
					class="btn btn-primary btn-sm"
				>
					{#if isSubmitting}
						<span class="loading loading-spinner loading-xs"></span>
					{:else}
						Add Note
					{/if}
				</button>
			</div>
			{#if error}
				<span class="text-error text-sm">{error}</span>
			{/if}
		</div>
	</div>
</div>
