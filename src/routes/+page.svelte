<script lang="ts">
	import About from '#lib/components/About.svelte';
	import Contact from '#lib/components/Contact.svelte';
	import GameOverlay from '#lib/components/GameOverlay.svelte';
	import Hero from '#lib/components/Hero.svelte';
	import Nav from '#lib/components/Nav.svelte';
	import Projects from '#lib/components/Projects.svelte';
	import Scene from '#lib/components/Scene.svelte';
	import Skills from '#lib/components/Skills.svelte';
	import { ui } from '#lib/state.svelte.ts';
</script>

<svelte:head>
	<title>Chhay Soklivin（チャイ・ソクリヴィン）| Portfolio</title>
	<meta
		name="description"
		content="Portfolio of Chhay Soklivin, a Computer Science student at AUPP in Phnom Penh, working toward a software career in Japan. 日本で働くソフトウェア開発者を目指しています。"
	/>
</svelte:head>

<Scene />
<Nav />
<main>
	<Hero />
	<About />
	<Projects />
	<Skills />
	<Contact />
</main>

{#if ui.game}<GameOverlay />{/if}
