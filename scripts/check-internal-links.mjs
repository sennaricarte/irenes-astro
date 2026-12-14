/**
 * Falha se algum link interno (<a href>) do HTML gerado em dist/ apontar
 * para uma rota/arquivo que não existe e não é redirect conhecido
 * (vercel.json). Sem dependências: só node:fs/node:path.
 *
 * Uso: node scripts/check-internal-links.mjs [distDir]
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.resolve(root, process.argv[2] ?? 'dist');
const ORIGIN = 'https://irenes.com.br';

if (!existsSync(dist)) {
	console.error(`check-internal-links: ${dist} não existe — rode o build antes.`);
	process.exit(1);
}

// Redirects conhecidos (vercel.json): source exato ou padrão com :param/(.*).
const redirectSources = [];
try {
	const vercel = JSON.parse(readFileSync(path.join(root, 'vercel.json'), 'utf8'));
	for (const r of vercel.redirects ?? []) redirectSources.push(r.source);
} catch {
	// Sem vercel.json legível, só as rotas do dist contam.
}
const redirectPatterns = redirectSources.map((source) => {
	const pattern = source
		.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
		.replace(/\\\(\.\*\\\)/g, '.*')
		.replace(/:[A-Za-z0-9_]+\\\*/g, '.*')
		.replace(/:[A-Za-z0-9_]+/g, '[^/]+');
	return new RegExp(`^${pattern}$`);
});
const isRedirect = (pathname) => redirectPatterns.some((re) => re.test(pathname));

function htmlFiles(dir) {
	const out = [];
	for (const entry of readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) out.push(...htmlFiles(full));
		else if (entry.isFile() && entry.name.endsWith('.html')) out.push(full);
	}
	return out;
}

function resolves(pathname) {
	const clean = pathname.replace(/\/+$/, '');
	const candidates = [
		path.join(dist, pathname),
		path.join(dist, clean, 'index.html'),
		path.join(dist, `${clean}.html`),
	];
	return candidates.some((c) => existsSync(c) && statSync(c).isFile());
}

const broken = new Map(); // pathname -> Set de páginas de origem
let checked = 0;

for (const file of htmlFiles(dist)) {
	const html = readFileSync(file, 'utf8');
	const page = '/' + path.relative(dist, file).replace(/\\/g, '/').replace(/index\.html$/, '');
	for (const match of html.matchAll(/<a\b[^>]*\shref=["']([^"']+)["']/gi)) {
		const href = match[1].trim();
		if (!href || href.startsWith('#') || /^(mailto|tel|javascript|data):/i.test(href)) continue;
		let url;
		try {
			url = new URL(href, ORIGIN);
		} catch {
			continue;
		}
		if (url.hostname.replace(/^www\./, '') !== 'irenes.com.br') continue;
		let pathname;
		try {
			pathname = decodeURIComponent(url.pathname);
		} catch {
			pathname = url.pathname;
		}
		checked += 1;
		if (resolves(pathname) || isRedirect(pathname)) continue;
		if (!broken.has(pathname)) broken.set(pathname, new Set());
		broken.get(pathname).add(page);
	}
}

if (broken.size > 0) {
	console.error(`Links internos quebrados (${broken.size} destino(s), ${checked} links conferidos):`);
	for (const [pathname, pages] of [...broken.entries()].sort()) {
		const examples = [...pages].slice(0, 3).join(', ');
		console.error(`  ${pathname}  <-  ${examples}${pages.size > 3 ? ` (+${pages.size - 3})` : ''}`);
	}
	process.exit(1);
}

console.log(`check-internal-links: ${checked} links internos conferidos, nenhum quebrado.`);
