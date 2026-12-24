<script lang="ts">
	import { t } from '$lib/i18n';
	import './layout.css';
	import favicon from '$lib/assets/favicon.svg';
	// The webfonts are only referenced from inside layout.css, so the browser cannot
	// discover them until that render-blocking stylesheet has downloaded and parsed.
	// Importing the URLs here lets us preload them in parallel with the CSS; going
	// through Vite keeps the content hash correct across builds.
	import soraLatin from '@fontsource-variable/sora/files/sora-latin-wght-normal.woff2?url';
	import nunitoSansLatin from '@fontsource-variable/nunito-sans/files/nunito-sans-latin-wght-normal.woff2?url';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
	<!-- crossorigin is required even same-origin: fonts are fetched in CORS mode, and
	     a mismatch here makes the browser ignore the preload and download twice. -->
	<link rel="preload" href={soraLatin} as="font" type="font/woff2" crossorigin="anonymous" />
	<link rel="preload" href={nunitoSansLatin} as="font" type="font/woff2" crossorigin="anonymous" />
	<title>{t.app.title}</title>
</svelte:head>

{@render children()}
