<script lang="ts">
	import ErrorPage from '$lib/components/ErrorPage.svelte';
</script>

<!-- Outside the application's own frame: an address that does not exist, or no session. -->
<main class="flex min-h-dvh flex-col bg-deep-navy text-soft-white">
	<ErrorPage />
</main>
