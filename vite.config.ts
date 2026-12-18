import adapter from '@sveltejs/adapter-auto';
import { sveltekit } from '@sveltejs/kit/vite';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { mdsvex } from 'mdsvex';
import { createHighlighter } from 'shiki';
import { defineConfig } from 'vite';

const highlighterPromise = createHighlighter({
	themes: ['github-dark', 'github-light'],
	langs: ['javascript', 'typescript', 'html', 'css', 'bash', 'shell', 'json', 'powershell', 'xml']
});

export default defineConfig({
	plugins: [
		sveltekit({
			adapter: adapter(),
			extensions: ['.svelte', '.md'],
			preprocess: [
				vitePreprocess(),
				mdsvex({
					extension: '.md',
					layout: {
						blog: 'src/routes/articles/post.svelte'
					},
					highlight: {
						highlighter: async (code: string, lang: string | null = 'text') => {
							const highlighter = await highlighterPromise;
							const resolvedLang = lang || 'text';
							await highlighter.loadLanguage(
								resolvedLang as Parameters<typeof highlighter.loadLanguage>[0]
							);
							const html = highlighter.codeToHtml(code, {
								lang: resolvedLang,
								theme: 'github-dark'
							});
							return '{@html `' + html + '` }';
						}
					}
				})
			]
		})
	],
	build: {
		// Skeleton's tw-plugin emits WebKit-only selectors like
		// ::file-selector-button:hover that lightningcss rejects
		cssMinify: 'esbuild'
	}
});
