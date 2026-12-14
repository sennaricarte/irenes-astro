/**
 * Extrai Q/A da seção de FAQ VISÍVEL do Markdown do post
 * (## Perguntas Frequentes / ## FAQ, perguntas em ###).
 * Só retorna pares com pergunta e resposta reais e visíveis na página;
 * nada é inventado para schema. Texto limpo: sem markdown, links ou imagens.
 */
export interface FaqItem {
	question: string;
	answer: string;
}

function cleanText(markdown: string): string {
	return markdown
		.replace(/```[\s\S]*?```/g, ' ')
		.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
		.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
		.replace(/<[^>]+>/g, ' ')
		.replace(/^\s{0,3}#{1,6}\s+/gm, '')
		.replace(/^\s*[-*+]\s+/gm, '')
		.replace(/^\s*\d+[.)]\s+/gm, '')
		.replace(/^\s*>\s?/gm, '')
		.replace(/(\*\*|__)(.*?)\1/g, '$2')
		.replace(/(\*|_)(.*?)\1/g, '$2')
		.replace(/`([^`]*)`/g, '$1')
		.replace(/\|/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();
}

export function extractFaq(markdown: string): FaqItem[] {
	const lines = markdown.split('\n');
	const start = lines.findIndex((line) => {
		const heading = line.match(/^##\s+(.+?)\s*$/);
		if (!heading) return false;
		const text = cleanText(heading[1]).toLowerCase();
		return text.includes('perguntas frequentes') || /(^|\b)faq(\b|$)/.test(text);
	});
	if (start === -1) return [];

	const section: string[] = [];
	for (const line of lines.slice(start + 1)) {
		if (/^##\s+/.test(line)) break;
		section.push(line);
	}

	const items: FaqItem[] = [];
	let question: string | null = null;
	let answerLines: string[] = [];

	const flush = () => {
		if (!question) return;
		// Corta blocos de navegação que às vezes fecham a seção ("Leia também:").
		const raw = answerLines.join('\n').split(/^\s*\*{0,2}leia também:?\*{0,2}\s*$/im)[0];
		const answer = cleanText(raw);
		if (answer.length >= 20) {
			items.push({
				question: question.endsWith('?') ? question : `${question}?`,
				answer,
			});
		}
	};

	for (const line of section) {
		const heading = line.match(/^###\s+(.+?)\s*$/);
		if (heading) {
			flush();
			question = cleanText(heading[1]);
			answerLines = [];
		} else if (question) {
			answerLines.push(line);
		}
	}
	flush();

	// FAQPage só com pelo menos 2 pares reais visíveis.
	return items.length >= 2 ? items : [];
}
