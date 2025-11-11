<script lang="ts">
	import { createNote } from '../db/notes';

	let { onNoteCreated } = $props<{ onNoteCreated?: () => void }>();

	let inputValue = $state('');
	let isSubmitting = $state(false);
	let error = $state<string | null>(null);

	async function handleSubmit() {
		if (!inputValue.trim() || isSubmitting) {
			return;
		}

		isSubmitting = true;
		error = null;

		try {
			await createNote(inputValue);
			inputValue = '';
			onNoteCreated?.();
		} catch (err) {
			error = err instanceof Error ? err.message : 'Failed to create note';
			console.error('Error creating note:', err);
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
</script>

<div class="w-full">
	<div class="form-control">
		<textarea
			bind:value={inputValue}
			onkeydown={handleKeydown}
			placeholder="Capture anything... (Ctrl/Cmd+Enter to submit)"
			class="textarea textarea-bordered w-full min-h-[100px] resize-none"
			disabled={isSubmitting}
		></textarea>
		<div class="flex items-center justify-between mt-2">
			<button
				onclick={handleSubmit}
				disabled={!inputValue.trim() || isSubmitting}
				class="btn btn-primary btn-sm"
			>
				{#if isSubmitting}
					<span class="loading loading-spinner loading-xs"></span>
				{:else}
					Add Note
				{/if}
			</button>
			{#if error}
				<span class="text-error text-sm">{error}</span>
			{/if}
		</div>
	</div>
</div>
