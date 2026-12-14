// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';
import rehypeOutboundRel from './src/lib/rehype-outbound-rel.mjs';
import { checkHomeNoindex } from './scripts/check-home-noindex.mjs';

checkHomeNoindex();

const root = path.dirname(fileURLToPath(import.meta.url));

function blockedPaths() {
	const blocked = new Set(['/busca/', '/404/', '/404.html']);
	const categorias = JSON.parse(fs.readFileSync(path.join(root, 'src/content/categorias.json'), 'utf8'));
	for (const item of categorias) {
		if (item.noindex) blocked.add(`/categoria/${item.slug}/`);
	}
	const tags = JSON.parse(fs.readFileSync(path.join(root, 'src/content/tags.json'), 'utf8'));
	for (const item of tags) {
		if (item.noindex) blocked.add(`/tag/${item.slug}/`);
	}
	const postsDir = path.join(root, 'src/content/posts');
	if (fs.existsSync(postsDir)) {
		for (const file of fs.readdirSync(postsDir)) {
			if (!file.endsWith('.md')) continue;
			const { data } = matter(fs.readFileSync(path.join(postsDir, file), 'utf8'));
			if (data.noindex) blocked.add(`/${file.slice(0, -3)}/`);
		}
	}
	const pilaresDir = path.join(root, 'src/content/pilares');
	if (fs.existsSync(pilaresDir)) {
		for (const file of fs.readdirSync(pilaresDir)) {
			if (!file.endsWith('.md')) continue;
			const { data } = matter(fs.readFileSync(path.join(pilaresDir, file), 'utf8'));
			if (data.noindex) blocked.add(`/pilar/${file.slice(0, -3)}/`);
		}
	}
	return blocked;
}

// Lastmod derivado do conteúdo real: posts pela própria data; hubs pela
// data mais recente dos posts indexáveis da categoria; home e /categorias/
// pela mais recente geral; institucionais pela última alteração conhecida
// (PR1, 2026-12-14). Nada de data inventada por página.
function derivedLastmods() {
	const lastmods = new Map();
	const postsDir = path.join(root, 'src/content/posts');
	let latestOverall = null;
	const latestByCategory = new Map();
	for (const file of fs.readdirSync(postsDir)) {
		if (!file.endsWith('.md')) continue;
		const { data } = matter(fs.readFileSync(path.join(postsDir, file), 'utf8'));
		const source = data.updatedDate ?? data.pubDate;
		if (source == null || source === '') continue;
		const date = source instanceof Date ? source : new Date(source);
		if (Number.isNaN(date.getTime())) continue;
		lastmods.set(`/${file.slice(0, -3)}/`, date.toISOString());
		if (data.noindex) continue;
		if (!latestOverall || date > latestOverall) latestOverall = date;
		const category = typeof data.category === 'string' ? data.category : '';
		if (category && (!latestByCategory.has(category) || date > latestByCategory.get(category))) {
			latestByCategory.set(category, date);
		}
	}
	for (const [category, date] of latestByCategory) {
		lastmods.set(`/categoria/${category}/`, date.toISOString());
	}
	if (latestOverall) {
		lastmods.set('/', latestOverall.toISOString());
		lastmods.set('/categorias/', latestOverall.toISOString());
	}
	const institutional = '2026-12-14T00:00:00.000Z';
	for (const slug of ['sobre', 'contato', 'politica-de-privacidade', 'termos-de-servico']) {
		lastmods.set(`/${slug}/`, institutional);
	}
	return lastmods;
}

const blocked = blockedPaths();
const derivedLastmod = derivedLastmods();

// https://astro.build/config
export default defineConfig({
	site: 'https://irenes.com.br',
	output: 'static',
	trailingSlash: 'always',
	build: {
		inlineStylesheets: 'always',
	},
	markdown: {
		rehypePlugins: [rehypeOutboundRel],
	},
	integrations: [
		sitemap({
			filter(page) {
				const pathname = new URL(page).pathname;
				const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
				return !blocked.has(pathname) && !blocked.has(withSlash);
			},
			serialize(item) {
				const pathname = new URL(item.url).pathname;
				const withSlash = pathname.endsWith('/') ? pathname : `${pathname}/`;
				const lastmod = derivedLastmod.get(withSlash) ?? derivedLastmod.get(pathname);
				if (!lastmod) {
					const copy = { ...item };
					delete copy.lastmod;
					return copy;
				}
				return { ...item, lastmod };
			},
		}),
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
