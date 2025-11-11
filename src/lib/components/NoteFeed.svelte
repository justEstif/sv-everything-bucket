<script lang="ts">
	import { getAllNotes, deleteNote } from '../db/notes';
	import type { Note } from '../types/note';
	import LinkPreview from './LinkPreview.svelte';
	import CodeBlock from './CodeBlock.svelte';
	import ImageDisplay from './ImageDisplay.svelte';

	let notes = $state<Note[]>([]);
	let isLoading = $state(true);
	let error = $state<string | null>(null);

	function formatDate(date: Date): string {
		const now = new Date();
		const diffMs = now.getTime() - date.getTime();
		const diffMins = Math.floor(diffMs / 60000);
		const diffHours = Math.floor(diffMs / 3600000);
		const diffDays = Math.floor(diffMs / 86400000);

		if (diffMins < 1) {
			return 'Just now';
		} else if (diffMins < 60) {
			return `${diffMins} ${diffMins === 1 ? 'minute' : 'minutes'} ago`;
		} else if (diffHours < 24) {
			return `${diffHours} ${diffHours === 1 ? 'hour' : 'hours'} ago`;
		} else if (diffDays === 1) {
			return 'Yesterday';
		} else if (diffDays < 7) {
			return `${diffDays} days ago`;
		} else {
			return date.toLocaleDateString();
		}
	}

	async function loadNotes() {
		isLoading = true;
		error = null;
		try {
			notes = await getAllNotes();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to load notes';
			console.error('Error loading notes:', err);
		} finally {
			isLoading = false;
		}
	}

	async function handleDelete(id: number) {
		if (!confirm('Delete this note?')) {
			return;
		}

		try {
			await deleteNote(id);
			await loadNotes();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to delete note';
			console.error('Error deleting note:', err);
		}
	}

	$effect(() => {
		loadNotes();
	});

	export function refresh() {
		loadNotes();
	}
</script>

<div class="w-full">
	{#if isLoading}
		<div class="flex justify-center items-center py-8">
			<span class="loading loading-spinner loading-lg"></span>
		</div>
	{:else if error}
		<div class="alert alert-error">
			<span>{error}</span>
			<button onclick={loadNotes} class="btn btn-sm">Retry</button>
		</div>
	{:else if notes.length === 0}
		<div class="text-center py-12 text-gray-500">
			<p class="text-lg">No notes yet.</p>
			<p>Start capturing!</p>
		</div>
	{:else}
		<div class="space-y-4">
			{#each notes as note (note.id)}
				<div class="card bg-base-100 shadow-md">
					<div class="card-body">
						<div class="flex justify-between items-start">
							<div class="flex-1">
								{#if note.type === 'link' && note.linkMetadata}
									<LinkPreview metadata={note.linkMetadata} />
									{#if note.content && note.content !== note.linkMetadata.url}
										<p class="text-sm mt-2 whitespace-pre-wrap break-words">
											{note.content}
										</p>
									{/if}
								{:else if note.type === 'code'}
									<CodeBlock code={note.content} language={note.codeMetadata?.language} />
								{:else if note.type === 'image' && note.imageData}
									<ImageDisplay imageData={note.imageData} />
									{#if note.content}
										<p class="text-sm mt-2 whitespace-pre-wrap break-words">
											{note.content}
										</p>
									{/if}
								{:else}
									<!-- Text note -->
									<p class="whitespace-pre-wrap break-words">{note.content}</p>
								{/if}
								<p class="text-xs text-gray-500 mt-2">
									{formatDate(note.createdAt)}
								</p>
							</div>
							<button
								onclick={() => note.id && handleDelete(note.id)}
								class="btn btn-ghost btn-xs text-error"
								aria-label="Delete note"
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
										d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
									/>
								</svg>
							</button>
						</div>
					</div>
				</div>
			{/each}
		</div>
	{/if}
</div>
