/**
 * Syntax highlighting using Shiki
 * Falls back to plain text if Shiki is not available
 */

let shikiHighlighter: any = null;
let shikiInitialized = false;

async function initializeShiki() {
	if (shikiInitialized) {
		return shikiHighlighter;
	}

	try {
		// Dynamic import to reduce initial bundle size
		const { getHighlighter } = await import('shiki');
		shikiHighlighter = await getHighlighter({
			themes: ['github-light', 'github-dark'],
			langs: [
				'javascript',
				'typescript',
				'python',
				'java',
				'c',
				'cpp',
				'csharp',
				'php',
				'ruby',
				'go',
				'rust',
				'swift',
				'kotlin',
				'html',
				'css',
				'sql',
				'json',
				'yaml',
				'markdown',
				'shell',
				'bash',
				'xml',
				'dart',
				'r'
			]
		});
		shikiInitialized = true;
		return shikiHighlighter;
	} catch (error) {
		console.warn('Failed to initialize Shiki:', error);
		shikiInitialized = true; // Mark as initialized to prevent retries
		return null;
	}
}

export async function highlightCode(code: string, language?: string): Promise<string> {
	if (!code) {
		return '';
	}

	const highlighter = await initializeShiki();

	if (!highlighter || !language) {
		// Fallback: escape HTML and return wrapped in pre/code tags
		return `<pre><code>${escapeHtml(code)}</code></pre>`;
	}

	try {
		// Use a single theme that works with DaisyUI
		// Shiki's codeToHtml already returns HTML wrapped in <pre><code>
		const html = highlighter.codeToHtml(code, {
			lang: language,
			theme: 'github-light'
		});
		return html;
	} catch (error) {
		console.warn(`Failed to highlight code with language "${language}":`, error);
		return `<pre><code>${escapeHtml(code)}</code></pre>`;
	}
}

function escapeHtml(text: string): string {
	const div = document.createElement('div');
	div.textContent = text;
	return div.innerHTML;
}
