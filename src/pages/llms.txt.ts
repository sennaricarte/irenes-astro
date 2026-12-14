import type { APIRoute } from 'astro';
import { getCollection } from 'astro:content';

/**
 * llms.txt gerado em build a partir do conteúdo real (categorias e posts
 * indexáveis), para nunca dessincronizar do sitemap. Sem claim novo:
 * só nome, descrição já usada no site, URLs reais e contato publicado.
 */
export const GET: APIRoute = async ({ site }) => {
	if (!site) throw new Error('Defina site em astro.config.mjs');
	const url = (path: string) => new URL(path, site).href;

	const categorias = (await getCollection('categorias')).filter((item) => !item.data.noindex);
	const posts = (await getCollection('posts'))
		.filter((post) => !post.data.noindex)
		.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());

	const lines = [
		'# Irenes',
		'',
		'> Portal editorial em português com guias de beleza, casa e decoração.',
		'',
		'## Categorias',
		'',
		...categorias.map(
			(item) =>
				`- [${item.data.name}](${url(`/categoria/${item.data.slug}/`)})${item.data.description ? `: ${item.data.description}` : ''}`,
		),
		'',
		'## Artigos',
		'',
		...posts.map((post) => `- [${post.data.title}](${url(`/${post.id}/`)}): ${post.data.description}`),
		'',
		'## Institucional',
		'',
		`- [Sobre](${url('/sobre/')})`,
		`- [Contato](${url('/contato/')})`,
		`- [Política de Privacidade](${url('/politica-de-privacidade/')})`,
		`- [Termos de Serviço](${url('/termos-de-servico/')})`,
		`- [RSS](${url('/rss.xml')})`,
		'',
		'Contato: contato@irenes.com.br',
		'',
	];

	return new Response(lines.join('\n'), {
		headers: { 'Content-Type': 'text/plain; charset=utf-8' },
	});
};
