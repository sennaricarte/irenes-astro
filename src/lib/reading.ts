/** Minutos de leitura. 220 palavras/min: com 200 o guia de skincare ficava em 11; o original mostra 10. */
export const READING_WORDS_PER_MINUTE = 220;

export function wordCount(markdown: string) {
	const text = markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]+>/g, ' ')
		.replace(/[#>*_~`|]/g, ' ');
	return text.split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(markdown: string, wordsPerMinute = READING_WORDS_PER_MINUTE) {
	return Math.max(1, Math.ceil(wordCount(markdown) / wordsPerMinute));
}
