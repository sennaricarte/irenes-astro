import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

/**
 * RSS 2.0 gerado em build, sem dependência nova.
 * Só posts indexáveis, mais recentes primeiro. Sem enclosure:
 * só entra com tamanho real do arquivo, nunca zerado.
 */

function escapeXml(value: string): string {
	return value
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&apos;');
}

export const GET: APIRoute = async ({ site }) => {
	if (!site) throw new Error('Defina site em astro.config.mjs');

	const posts = (await getCollection('posts'))
		.filter((post) => !post.data.noindex)
		.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf())
		.slice(0, 30);

	const lastBuild = posts.reduce(
		(max, post) => Math.max(max, (post.data.updatedDate ?? post.data.pubDate).valueOf()),
		0,
	);

	const items = posts
		.map((post) => {
			const link = new URL(`/${post.id}/`, site).href;
			return [
				'\t\t<item>',
				`\t\t\t<title>${escapeXml(post.data.title)}</title>`,
				`\t\t\t<link>${escapeXml(link)}</link>`,
				`\t\t\t<guid isPermaLink="true">${escapeXml(link)}</guid>`,
				`\t\t\t<description>${escapeXml(post.data.description)}</description>`,
				`\t\t\t<pubDate>${post.data.pubDate.toUTCString()}</pubDate>`,
				'\t\t</item>',
			].join('\n');
		})
		.join('\n');

	const body = [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
		'\t<channel>',
		'\t\t<title>Irenes</title>',
		`\t\t<link>${escapeXml(site.href)}</link>`,
		'\t\t<description>Guia de beleza, casa e decoração.</description>',
		'\t\t<language>pt-BR</language>',
		`\t\t<atom:link href="${escapeXml(new URL('/rss.xml', site).href)}" rel="self" type="application/rss+xml" />`,
		...(lastBuild ? [`\t\t<lastBuildDate>${new Date(lastBuild).toUTCString()}</lastBuildDate>`] : []),
		items,
		'\t</channel>',
		'</rss>',
		'',
	].join('\n');

	return new Response(body, {
		headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' },
	});
};
