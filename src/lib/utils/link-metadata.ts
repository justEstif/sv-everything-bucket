/**
 * Fetches metadata from URLs (title, description, favicon)
 */

import type { LinkMetadata } from '../types/note';

const CORS_PROXY = 'https://api.allorigins.win/raw?url=';
const FETCH_TIMEOUT = 10000; // 10 seconds

export async function fetchLinkMetadata(url: string): Promise<LinkMetadata> {
	const metadata: LinkMetadata = {
		url
	};

	try {
		// Try direct fetch first
		let html: string;
		try {
			const response = await fetchWithTimeout(url, FETCH_TIMEOUT);
			if (!response.ok) {
				throw new Error(`HTTP ${response.status}`);
			}
			html = await response.text();
		} catch (error) {
			// If direct fetch fails (CORS), try with proxy
			console.warn('Direct fetch failed, trying CORS proxy:', error);
			try {
				const proxyUrl = `${CORS_PROXY}${encodeURIComponent(url)}`;
				const response = await fetchWithTimeout(proxyUrl, FETCH_TIMEOUT);
				if (!response.ok) {
					throw new Error(`HTTP ${response.status}`);
				}
				html = await response.text();
			} catch (proxyError) {
				console.error('Failed to fetch link metadata:', proxyError);
				return metadata; // Return with just URL
			}
		}

		// Parse HTML to extract metadata
		const parser = new DOMParser();
		const doc = parser.parseFromString(html, 'text/html');

		// Extract title
		const title =
			doc.querySelector('meta[property="og:title"]')?.getAttribute('content') ||
			doc.querySelector('meta[name="twitter:title"]')?.getAttribute('content') ||
			doc.querySelector('title')?.textContent ||
			null;

		if (title) {
			metadata.title = title.trim();
		}

		// Extract description
		const description =
			doc.querySelector('meta[property="og:description"]')?.getAttribute('content') ||
			doc.querySelector('meta[name="twitter:description"]')?.getAttribute('content') ||
			doc.querySelector('meta[name="description"]')?.getAttribute('content') ||
			null;

		if (description) {
			metadata.description = description.trim();
		}

		// Extract favicon
		const favicon =
			doc.querySelector('link[rel="icon"]')?.getAttribute('href') ||
			doc.querySelector('link[rel="shortcut icon"]')?.getAttribute('href') ||
			doc.querySelector('link[rel="apple-touch-icon"]')?.getAttribute('href') ||
			null;

		if (favicon) {
			// Resolve relative URLs
			try {
				const faviconUrl = new URL(favicon, url).href;
				metadata.favicon = faviconUrl;
			} catch {
				// If URL resolution fails, try /favicon.ico
				try {
					const baseUrl = new URL(url);
					metadata.favicon = `${baseUrl.origin}/favicon.ico`;
				} catch {
					// Ignore favicon if URL parsing fails
				}
			}
		} else {
			// Fallback to /favicon.ico
			try {
				const baseUrl = new URL(url);
				metadata.favicon = `${baseUrl.origin}/favicon.ico`;
			} catch {
				// Ignore if URL parsing fails
			}
		}
	} catch (error) {
		console.error('Error fetching link metadata:', error);
		// Return metadata with just URL on error
	}

	return metadata;
}

function fetchWithTimeout(url: string, timeout: number): Promise<Response> {
	return Promise.race([
		fetch(url, {
			mode: 'cors',
			credentials: 'omit'
		}),
		new Promise<Response>((_, reject) =>
			setTimeout(() => reject(new Error('Fetch timeout')), timeout)
		)
	]);
}
