<script lang="ts">
	import { highlightCode } from '../utils/syntax-highlighter';

	let { code, language } = $props<{ code: string; language?: string }>();

	let highlightedHtml = $state<string>('');
	let isHighlighting = $state(true);
	let copied = $state(false);

	$effect(async () => {
		isHighlighting = true;
		highlightedHtml = await highlightCode(code, language);
		isHighlighting = false;
	});

	async function copyToClipboard() {
		try {
			await navigator.clipboard.writeText(code);
			copied = true;
			setTimeout(() => {
				copied = false;
			}, 2000);
		} catch (error) {
			console.error('Failed to copy to clipboard:', error);
		}
	}
</script>

<div class="card bg-base-100 shadow-md">
	<div class="card-body p-0">
		<div class="flex items-center justify-between bg-base-200 px-4 py-2 rounded-t-lg">
			{#if language}
				<span class="text-xs font-mono text-gray-600 dark:text-gray-400">{language}</span>
			{:else}
				<span class="text-xs text-gray-500">code</span>
			{/if}
			<button
				onclick={copyToClipboard}
				class="btn btn-ghost btn-xs"
				aria-label="Copy code to clipboard"
			>
				{#if copied}
					<svg
						xmlns="http://www.w3.org/2000/svg"
						class="h-4 w-4 text-success"
						fill="none"
						viewBox="0 0 24 24"
						stroke="currentColor"
					>
						<path
							stroke-linecap="round"
							stroke-linejoin="round"
							stroke-width="2"
							d="M5 13l4 4L19 7"
						/>
					</svg>
				{:else}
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
							d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
						/>
					</svg>
				{/if}
			</button>
		</div>
		<div class="mockup-code not-prose">
			{#if isHighlighting}
				<pre class="p-4"><code>{code}</code></pre>
			{:else}
				{@html highlightedHtml}
			{/if}
		</div>
	</div>
</div>

<style>
	:global(.mockup-code pre) {
		margin: 0;
		padding: 1rem;
		background: transparent;
	}
	:global(.mockup-code code) {
		font-size: 0.875rem;
		line-height: 1.5;
	}
</style>
