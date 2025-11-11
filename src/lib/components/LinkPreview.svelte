<script lang="ts">
	import type { LinkMetadata } from '../types/note';

	let { metadata } = $props<{ metadata: LinkMetadata }>();
</script>

<a
	href={metadata.url}
	target="_blank"
	rel="noopener noreferrer"
	class="card bg-base-100 shadow-md hover:shadow-lg transition-shadow"
>
	<div class="card-body">
		<div class="flex items-start gap-3">
			{#if metadata.favicon}
				<img
					src={metadata.favicon}
					alt=""
					class="w-6 h-6 flex-shrink-0 mt-1"
					onerror={(e) => {
						(e.target as HTMLImageElement).style.display = 'none';
					}}
				/>
			{/if}
			<div class="flex-1 min-w-0">
				{#if metadata.title}
					<h3 class="font-semibold text-base mb-1 line-clamp-2">{metadata.title}</h3>
				{/if}
				{#if metadata.description}
					<p class="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mb-2">
						{metadata.description}
					</p>
				{/if}
				<p class="text-xs text-gray-500 dark:text-gray-500 truncate">{metadata.url}</p>
			</div>
		</div>
	</div>
</a>
