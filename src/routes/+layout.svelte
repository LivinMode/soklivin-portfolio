<script lang="ts">
	import '../app.css';
	import { asset } from '$app/paths';
	import { ui } from '#lib/state.svelte.ts';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();

	$effect(() => {
		document.documentElement.lang = ui.lang;
	});
</script>

<svelte:head>
	<link rel="icon" href={asset('favicon.svg')} />
</svelte:head>

{@render children()}
