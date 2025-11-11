/**
 * Detects URLs in text and validates URL format
 */

export function detectUrl(text: string): string | null {
	if (!text || typeof text !== 'string') {
		return null;
	}

	// Common URL patterns
	const urlPatterns = [
		/https?:\/\/[^\s]+/gi,
		/www\.[^\s]+/gi,
		/[a-z0-9-]+\.(com|org|net|io|co|dev|app|me|tv|edu|gov|uk|ca|au|de|fr|jp|cn|in|br|ru|es|it|nl|se|no|dk|fi|pl|cz|at|ch|be|ie|pt|gr|tr|kr|mx|ar|za|nz|sg|hk|tw|th|vn|ph|id|my|ae|sa|il|eg|ma|ng|ke|tz|gh|et|ug|zm|mw|mz|ao|cm|ci|sn|bf|ml|ne|td|sd|so|dj|er|bi|rw|km|mg|mu|sc|km|yt|re|gp|mq|gf|pf|nc|wf|pm|bl|mf|tf|bv|gs|hm|aq|fk|pn|tk|nu|nf|cc|cx|as|gu|mp|vi|pr|vg|ai|ms|tc|ky|bm|bb|gd|lc|vc|ag|dm|kn|tt|bs|jm|bz|gt|sv|hn|ni|cr|pa|cu|do|ht|jm|aw|cw|sx|bq|sr|gy|gf|co|ve|ec|pe|bo|py|uy|ar|cl|fk|gs|br|uy|ar|cl|pe|ec|co|ve|gf|sr|gy|bq|sx|cw|aw|jm|ht|do|cu|pa|cr|ni|hn|sv|gt|bz|bs|tt|kn|dm|ag|vc|lc|gd|bb|bm|ky|tc|ms|ai|vi|mp|gu|as|cx|cc|nf|nu|tk|pn|fk|aq|bv|tf|mf|bl|pm|wf|nc|pf|gf|mq|gp|re|yt|km|sc|mu|mg|km|er|dj|so|sd|td|ne|ml|bf|sn|ci|cm|ao|mz|mw|zm|ug|et|gh|tz|ke|ng|ma|eg|il|sa|ae|my|id|ph|vn|th|tw|hk|sg|nz|za|ar|mx|kr|tr|gr|pt|ie|be|ch|at|cz|pl|fi|dk|no|se|nl|it|es|ru|br|in|cn|jp|fr|de|au|ca|uk|gov|edu|app|dev|co|io|net|org|com)[^\s]*/gi
	];

	for (const pattern of urlPatterns) {
		const matches = text.match(pattern);
		if (matches && matches.length > 0) {
			const url = matches[0];
			// Normalize URLs without protocol
			if (url.startsWith('www.')) {
				return `https://${url}`;
			}
			if (isValidUrl(url)) {
				return url;
			}
		}
	}

	return null;
}

export function isValidUrl(url: string): boolean {
	try {
		const urlObj = new URL(url);
		return urlObj.protocol === 'http:' || urlObj.protocol === 'https:';
	} catch {
		return false;
	}
}
