# Everything Bucket

A local-first web application for capturing and organizing anything - links, notes, code snippets, and images in a chronological feed. Think of it as your personal "save everything" tool that works entirely in your browser with offline support.

## Overview

Everything Bucket is a web-first knowledge capture tool inspired by Obsidian and quick-capture apps. It prioritizes speed of capture and retrieval, storing all data locally in the browser with full offline support. The app features a simple chronological feed where you can paste anything - URLs, text notes, code snippets, or images - and find them later through fast full-text search and tags.

## Requirements

Build a Progressive Web App (PWA) that allows users to quickly capture and organize various types of content with the following features:

### Core Features

- **Quick Capture Input**: Always-visible input field that accepts any type of content
- **Multi-format Support**: Handle text notes, URLs with metadata preview, code snippets with syntax highlighting, and images
- **Chronological Feed**: Display all captured items in reverse chronological order (newest first)
- **Tagging System**: Add and filter by tags (e.g., `#work`, `#ideas`, `#reference`)
- **Full-text Search**: Fast search across all content including note text and tags
- **Offline Support**: Full functionality without internet connection using service workers
- **Local Storage**: All data stored in browser using IndexedDB

### Content Type Handling

- **Text Notes**: Plain text with optional markdown support
- **Links**: Auto-fetch and display page title, description, and favicon
- **Code Snippets**: Syntax highlighting with language detection
- **Images**: Support drag-and-drop, paste from clipboard, and file upload
- **Mixed Content**: Single entry can contain multiple types (e.g., note + image)

### User Experience

- **Instant Capture**: Sub-100ms feedback when saving content
- **Keyboard Shortcuts**: Quick access (e.g., `/` to focus search, `N` for new entry)
- **Responsive Design**: Works on desktop and mobile browsers
- **Dark/Light Mode**: Theme toggle with system preference detection
- **Export/Import**: Backup data as JSON for portability

### Technical Requirements

- Works completely offline after first load
- Installable as PWA on desktop and mobile
- Handles large datasets (1000+ entries) without performance degradation
- Image compression to optimize storage
- IndexedDB for data persistence with fallback handling

## Constraints and Assumptions

- No backend server required - purely client-side
- Browser storage limits (typically 50-100GB for IndexedDB, but varies by browser)
- No user authentication (single-user, local-only by default)
- Link previews require internet connection for initial fetch
- Tested on modern browsers (Chrome, Firefox, Safari, Edge - last 2 versions)

## Phases and Milestones

### Phase 1: Foundation (Week 1-2)

**Goal**: Basic capture and display functionality

- [ ] Set up SvelteKit project with PWA configuration
- [ ] Implement IndexedDB wrapper(dexie) with basic CRUD operations
- [ ] Create simple input field that saves text notes
- [ ] Display notes in chronological feed
- [ ] Basic routing and layout structure

**Milestone**: Can capture and view text notes offline

### Phase 2: Content Types (Week 3-4)

**Goal**: Support multiple content formats

- [ ] Detect and parse URLs from input
    - valibot?
- [ ] Fetch and display link metadata (title, description, favicon)
- [ ] Code snippet detection and syntax highlighting
    - what if we support markdown input?
    - https://daisyui.com/components/mockup-code/
- [ ] Image upload via drag-and-drop
- [ ] Image paste from clipboard
- [ ] Image storage and thumbnail generation

**Milestone**: Can capture text, links, code, and images

### Phase 3: Organization (Week 5-6)

**Goal**: Make content findable

- [ ] Implement tagging system (add/remove/filter by tags)
- [ ] Build full-text search with indexing
- [ ] Search highlighting in results
- [ ] Tag autocomplete and suggestions
- [ ] Filter combinations (tags + search query)

**Milestone**: Can efficiently search and filter captured content

### Phase 4: Polish & PWA (Week 7-8)

**Goal**: Production-ready experience

- [ ] Service worker for offline support
- [ ] PWA manifest and install prompts
- [ ] Keyboard shortcuts
- [ ] Dark/light theme toggle
- [ ] Export data to JSON
- [ ] Import data from JSON backup
- [ ] Empty states and loading indicators
- [ ] Error handling and user feedback

**Milestone**: Fully functional offline PWA ready for daily use

### Phase 5: Performance & Enhancement (Week 9+)

**Goal**: Handle scale and improve UX

- [ ] Optimize IndexedDB queries for large datasets
- [ ] Implement virtual scrolling for feed
- [ ] Image compression before storage
- [ ] Lazy loading for images
- [ ] Advanced search (date ranges, content type filters)
- [ ] Bulk operations (delete, re-tag multiple items)
- [ ] Optional: OCR for searchable text in images

**Milestone**: App performs well with 1000+ entries

## Bonus Features (Optional)

- **Rich Text Editor**: WYSIWYG editing for notes instead of plain text
- **Collections/Folders**: Group related items beyond just tags
- **Quick Notes**: Floating widget for instant capture without opening main app
- **Browser Extension**: Save content from any webpage
- **Sync Support**: Optional cloud backup (Supabase, PocketBase, or self-hosted)
- **Sharing**: Generate shareable links for specific items
- **Markdown Export**: Export notes as markdown files
- **Command Palette**: Fuzzy finder for quick navigation (like Cmd+K)

## Ideas to Extend the Project

1. **Cross-device Sync**: Add optional end-to-end encrypted sync using a service like Supabase or self-hosted solution
2. **Collaboration**: Share specific collections with others (requires backend)
3. **API Integration**: Auto-capture from other services (GitHub stars, Pocket, Twitter bookmarks)
4. **Smart Organization**: ML-based auto-tagging and content categorization
5. **Mobile Apps**: Native iOS/Android apps using the same codebase (Capacitor or Tauri mobile)
6. **Browser Extension**: Right-click to save or keyboard shortcut from any webpage
7. **Graph View**: Visualize connections between related items
8. **Version History**: Track changes to notes over time
9. **Templates**: Pre-defined structures for common note types
10. **Calendar View**: See what you captured on specific dates

---

**Project Difficulty**: Intermediate

**Estimated Time**: 8-10 weeks for core features

**Key Learning Outcomes**:

- Browser storage APIs (IndexedDB)
- Service Workers and PWA development
- Offline-first architecture
- Performance optimization for client-side apps
- File handling and image processing in the browser
