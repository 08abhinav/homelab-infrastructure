// @ts-check
import { defineConfig } from 'astro/config';
import starlight from '@astrojs/starlight';
import starlightThemeVintage from 'starlight-theme-vintage';

// https://astro.build/config
export default defineConfig({
	site: 'https://homelab.abhinavnegi.site',
	integrations: [
		starlight({
			plugins: [starlightThemeVintage()],
			title: 'Homelab',
			description: 'Building a Kubernetes homelab from scratch on an old laptop.',
			editLink: { baseUrl: 'https://github.com/08abhinav/homelab-infrastructure/edit/main/' },
			lastUpdated: true,
			customCss: [
				'./src/styles/base.css', 
				'./src/styles/glass-header.css',
				'./src/styles/sidebar.css',
      			'./src/styles/hero.css',
			],
			components: {
				Header: './src/components/Header.astro',
				Footer: './src/components/Footer.astro',
			},
			sidebar: [
				{ label: 'Home', link: '/' },
				{ label: 'Overview', slug: 'docs' },
				{
					label: 'Prerequisites',
					items: [{ autogenerate: { directory: 'prerequisites' } }],
				},
				{
					label: 'Virtualization',
					items: [{ autogenerate: { directory: 'virtualization' } }],
				},
				{ label: 'Contribute', slug: 'contribute' },
			],
		}),
	],
});
