<script lang="ts">
	import type { ImageData } from '../types/note';

	let { imageData } = $props<{ imageData: ImageData }>();

	let showModal = $state(false);
	let thumbnailUrl = $state<string | null>(null);
	let fullImageUrl = $state<string | null>(null);
	let imageError = $state(false);

	$effect(() => {
		// Create object URLs for display
		if (imageData.thumbnail) {
			thumbnailUrl = URL.createObjectURL(imageData.thumbnail);
		}
		fullImageUrl = URL.createObjectURL(imageData.blob);

		return () => {
			// Cleanup object URLs
			if (thumbnailUrl) {
				URL.revokeObjectURL(thumbnailUrl);
			}
			if (fullImageUrl) {
				URL.revokeObjectURL(fullImageUrl);
			}
		};
	});

	function formatFileSize(bytes: number): string {
		if (bytes < 1024) return bytes + ' B';
		if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
		return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
	}
</script>

<div class="card bg-base-100 shadow-md">
	<div class="card-body p-4">
		{#if imageError}
			<div class="alert alert-error">
				<span>Failed to load image</span>
			</div>
		{:else}
			<div class="relative">
				{#if thumbnailUrl}
					<img
						src={thumbnailUrl}
						alt="Note image"
						class="w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
						onclick={() => (showModal = true)}
						onerror={() => (imageError = true)}
					/>
				{:else if fullImageUrl}
					<img
						src={fullImageUrl}
						alt="Note image"
						class="w-full h-auto rounded-lg cursor-pointer hover:opacity-90 transition-opacity"
						onclick={() => (showModal = true)}
						onerror={() => (imageError = true)}
					/>
				{/if}
			</div>
			{#if imageData.width && imageData.height}
				<p class="text-xs text-gray-500 mt-2">
					{imageData.width} × {imageData.height}
					{#if imageData.blob.size}
						· {formatFileSize(imageData.blob.size)}
					{/if}
				</p>
			{/if}
		{/if}
	</div>
</div>

{#if showModal && fullImageUrl}
	<!-- DaisyUI Modal -->
	<div class="modal modal-open" onclick={() => (showModal = false)}>
		<div class="modal-box max-w-5xl" onclick={(e) => e.stopPropagation()}>
			<button
				class="btn btn-sm btn-circle btn-ghost absolute right-2 top-2"
				onclick={() => (showModal = false)}
				aria-label="Close modal"
			>
				✕
			</button>
			<img
				src={fullImageUrl}
				alt="Full size image"
				class="w-full h-auto max-h-[80vh] object-contain"
				onerror={() => (imageError = true)}
			/>
		</div>
		<div class="modal-backdrop" onclick={() => (showModal = false)}></div>
	</div>
{/if}
