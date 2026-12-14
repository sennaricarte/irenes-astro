/**
 * Middleware edge (Vercel) — legado que o vercel.json não resolve:
 *
 * 1. Query legada `?categoria=<slug>`: a regra antiga do vercel.json
 *    redirecionava `/` para `/categoria/<slug>/` PRESERVANDO a query
 *    (`/categoria/beleza/?categoria=beleza` respondia 200 e foi indexada).
 *    Aqui qualquer URL com `?categoria=` vai para a categoria SEM query.
 *    Slug inexistente vai para o hub /categorias/ (um salto só, sem
 *    soft-404). Queries legítimas (busca `?q=`, UTM, gclid) não são tocadas.
 * 2. Padrões mortos do WordPress retornam 410 Gone + noindex, em vez do
 *    403 do firewall / 404 genérico, sinalizando remoção definitiva.
 *
 * Nenhuma rota real é capturada: posts, categorias, /busca/, /pagefind/,
 * /_astro/, assets, sitemap e robots passam direto (matcher + retorno
 * undefined). Se o firewall da Vercel interceptar os padrões WP antes do
 * middleware em produção, o 410 vale só onde o middleware alcança —
 * nesse caso é preciso liberar/ajustar a regra no firewall do projeto.
 */

// Slugs de src/content/categorias.json — manter em sincronia ao criar categoria.
const CATEGORIAS = new Set([
	'banheiro',
	'beleza',
	'bem-estar',
	'cabelos',
	'casa',
	'comodos',
	'cozinha',
	'decoracao',
	'descompressao',
	'dicas',
	'dormir-bem',
	'estilos-de-decoracao',
	'faca-voce-mesma-diy',
	'financas-do-lar',
	'lifestyle',
	'maquiagem',
	'organizacao-pratica',
	'plantas-jardins',
	'quarto',
	'rotinas-e-limpeza',
	'sala',
	'skincare',
	'skincare-de-noite',
	'tecnologia-do-lar',
]);

const WP_MORTO =
	/^\/(?:wp-admin|wp-content|wp-includes|wp-json)(?:\/|$)|\/wp-[a-z-]+\.php(?:\/|$)/;

export const config = {
	matcher: ['/((?!_astro/|pagefind/|favicon|apple-touch-icon|og-default).*)'],
};

export default function middleware(request: Request): Response | undefined {
	const url = new URL(request.url);

	if (WP_MORTO.test(url.pathname)) {
		return new Response('410 Gone — página removida definitivamente.', {
			status: 410,
			headers: {
				'Content-Type': 'text/plain; charset=utf-8',
				'X-Robots-Tag': 'noindex',
				'Cache-Control': 'no-store',
			},
		});
	}

	const categoria = url.searchParams.get('categoria');
	if (categoria !== null) {
		const slug = categoria.trim().toLowerCase();
		const destino = CATEGORIAS.has(slug) ? `/categoria/${slug}/` : '/categorias/';
		// Destino sem query: é isso que fecha a família ?categoria=*.
		return Response.redirect(new URL(destino, url.origin), 308);
	}

	return undefined;
}
