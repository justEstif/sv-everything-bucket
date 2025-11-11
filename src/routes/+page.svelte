<script lang="ts">
  import NoteInput from "$lib/components/NoteInput.svelte";
  import NoteFeed from "$lib/components/NoteFeed.svelte";

  let noteFeedRef: NoteFeed | null = $state(null);

  function handleNoteCreated() {
    noteFeedRef?.refresh();
  }
</script>

<svelte:head>
  <title>Everything Bucket</title>
</svelte:head>

<div class="container mx-auto px-4 py-8 max-w-3xl">
  <header class="mb-8">
    <h1 class="text-4xl font-bold mb-2">Everything Bucket</h1>
    <p class="text-gray-600">Local-first knowledge capture tool</p>
  </header>

  <div class="mb-8">
    <NoteInput onNoteCreated={handleNoteCreated} />
  </div>

  <div>
    <NoteFeed bind:this={noteFeedRef} />
  </div>
</div>
