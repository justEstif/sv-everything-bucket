# Top-Level Await in Svelte/SvelteKit

## What is Top-Level Await?

Top-level await allows you to use `await` directly at the module level without wrapping it in an async function. This simplifies async initialization code.

## Where You Can Use It

### 1. ✅ SvelteKit Load Functions (Already Supported)

You can use top-level await in `+page.ts`, `+layout.ts`, and `+page.server.ts` files:

**Example: `src/routes/+page.ts`**
```typescript
import { getAllNotes } from '$lib/db/notes';

// Top-level await - no async function wrapper needed!
export const data = await getAllNotes();

// Or with error handling
let notes;
try {
  notes = await getAllNotes();
} catch (error) {
  console.error('Failed to load notes:', error);
  notes = [];
}

export { notes };
```

Then in your `+page.svelte`:
```svelte
<script lang="ts">
  import { data } from './+page';
  // data is already loaded!
</script>
```

### 2. ✅ Module Scripts (Already Supported)

In any `.ts` or `.js` file:

**Example: `src/lib/db/database.ts`**
```typescript
import Dexie from 'dexie';

class Database extends Dexie {
  // ... your schema
}

export const db = new Database();

// Top-level await for initialization
if (typeof window !== 'undefined') {
  await db.open(); // No need for .then() or async IIFE!
  console.log('Database opened');
}
```

### 3. ⚠️ Component Scripts (Experimental/May Require Configuration)

Top-level await in component `<script>` tags may work in Svelte 5, but it's less commonly used. The component becomes async, which means it waits for the promise before rendering. Your current approach with `$effect` is often better for user experience.

**Before (Current Approach):**
```svelte
<script lang="ts">
  import { getAllNotes } from '../db/notes';
  
  let notes = $state<Note[]>([]);
  let isLoading = $state(true);
  
  async function loadNotes() {
    isLoading = true;
    notes = await getAllNotes();
    isLoading = false;
  }
  
  $effect(() => {
    loadNotes();
  });
</script>
```

**After (With Top-Level Await):**
```svelte
<script lang="ts">
  import { getAllNotes } from '../db/notes';
  
  // Top-level await - loads immediately when component initializes
  let initialNotes = await getAllNotes();
  
  let notes = $state<Note[]>(initialNotes);
  let isLoading = $state(false);
  
  // Still need async functions for user-triggered actions
  async function refresh() {
    isLoading = true;
    notes = await getAllNotes();
    isLoading = false;
  }
</script>
```

## Benefits

1. **Cleaner Code**: No need for async IIFEs or `.then()` chains
2. **Simpler Initialization**: Direct async initialization at module level
3. **Better Error Handling**: Can use try/catch at top level
4. **Load Functions**: Perfect for SvelteKit data loading

## Considerations

- **Component Scripts**: Top-level await makes components async, which means they wait for the promise to resolve before rendering
- **Error Handling**: Make sure to handle errors appropriately
- **Loading States**: For user-triggered actions, you'll still want async functions with loading states

## Practical Example for Your Project

You could refactor `NoteFeed.svelte` to use top-level await for initial load:

```svelte
<script lang="ts">
  import { getAllNotes, deleteNote } from '../db/notes';
  import type { Note } from '../types/note';

  // Load initial data with top-level await
  let initialNotes: Note[] = [];
  let error: string | null = null;
  
  try {
    initialNotes = await getAllNotes();
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to load notes';
  }

  let notes = $state<Note[]>(initialNotes);
  let isLoading = $state(false); // Already loaded!

  // ... rest of your code
</script>
```

However, your current approach with `$effect` is also perfectly fine and gives you more control over loading states!
