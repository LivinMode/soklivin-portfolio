<script lang="ts">
	import { onMount } from 'svelte';
	import { text } from '#lib/content.ts';
	import { toggleLang, ui } from '#lib/state.svelte.ts';
	import Chochin from './Chochin.svelte';
	import Kom from './Kom.svelte';
	import NagaBoat from './NagaBoat.svelte';

	const ids = ['about', 'work', 'skills', 'contact'] as const;
	const t = $derived(text[ui.lang]);

	let anchors: HTMLAnchorElement[] = $state([]);
	let lamp: HTMLDivElement;
	let slim = $state(false);
	let progress = $state(0);
	let current = $state(-1);
	let open = $state(false);

	/** Hang the lantern under a link and give it a push. */
	function hang(index: number) {
		const a = anchors[index];
		lamp.style.opacity = a ? '1' : '0';
		if (!a) return;
		lamp.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2}px)`;
		lamp.classList.remove('go');
		void lamp.offsetWidth; // restart the CSS animation
		lamp.classList.add('go');
	}

	function onScroll() {
		const middle = scrollY + innerHeight / 2;
		slim = scrollY > 60;
		progress = Math.min(
			1,
			scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)
		);
		const index = ids.findLastIndex(
			(id) => (document.getElementById(id)?.offsetTop ?? Infinity) <= middle
		);
		if (index !== current) {
			current = index;
			hang(index);
		}
	}

	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape') open = false;
	}

	onMount(() => {
		onScroll();
		void document.fonts.ready.then(() => hang(current));
	});

	// the words change width with the language, so move the lantern
	$effect(() => {
		void ui.lang;
		requestAnimationFrame(() => hang(current));
	});
</script>

<svelte:window onscroll={onScroll} onresize={() => hang(current)} onkeydown={onKey} />

<nav class={{ slim }}>
	<a class="name serif" href="#top">Chhay Soklivin</a>
	<div class="links">
		{#each ids as id, i (id)}
			<a
				href="#{id}"
				class={{ now: i === current }}
				bind:this={anchors[i]}
				onpointerenter={() => hang(i)}
				onpointerleave={() => hang(current)}
			>
				<span class="roll" data-l={t[id]}>{t[id]}</span>
			</a>
		{/each}
		<div class="lamp" bind:this={lamp} aria-hidden="true">
			{#if ui.lang === 'ja'}<Chochin />{:else}<Kom />{/if}
		</div>
	</div>
	<button class="play top" onclick={() => (ui.game = true)}>{t.play}</button>
	<button class="lang" onclick={toggleLang}>{t.other}</button>
	<button class="menu" aria-expanded={open} aria-label={t.menu} onclick={() => (open = !open)}>
		<svg viewBox="0 0 24 24" aria-hidden="true">
			<path d={open ? 'M5 5l14 14M19 5 5 19' : 'M3 6h18M3 12h18M3 18h18'} />
		</svg>
	</button>
	{#if open}
		<div class="sheet">
			{#each ids as id, i (id)}
				<a href="#{id}" class={{ now: i === current }} onclick={() => (open = false)}>{t[id]}</a>
			{/each}
			<button
				class="play big"
				onclick={() => {
					open = false;
					ui.game = true;
				}}
			>
				{t.play}
			</button>
		</div>
	{/if}
	<div class="way" style:--p={progress} aria-hidden="true">
		<i></i>
		{#if ui.lang === 'en'}
			<div class="boat naga"><NagaBoat /></div>
		{:else}
			<svg class="boat" viewBox="0 0 42 18">
				<path d="M1 5Q8 14 21 14T41 3Q37 17 21 17T1 5Z" fill="#F0BE5E" /><path
					d="M14 13V6h12v7Z"
					fill="#D8392B"
				/><path d="M12 6 20 2l8 4Z" fill="#FFE3A0" />
			</svg>
		{/if}
	</div>
</nav>

<style>
	nav {
		position: fixed;
		top: 14px;
		left: 50%;
		z-index: 5;
		width: min(1260px, 100% - 32px);
		display: flex;
		align-items: center;
		gap: clamp(10px, 1.6vw, 22px);
		padding: 12px 18px 12px 26px;
		font-weight: 700;
		font-size: 15px;
		border-radius: 20px;
		background: #0b0f2e73;
		-webkit-backdrop-filter: blur(14px) saturate(1.4);
		backdrop-filter: blur(14px) saturate(1.4);
		box-shadow:
			inset 0 0 0 1px #f0be5e40,
			0 14px 40px -18px #000;
		transform: translateX(-50%);
		transition:
			padding 0.35s,
			background 0.35s,
			width 0.45s cubic-bezier(0.3, 1.2, 0.4, 1);
		animation: drop 0.9s cubic-bezier(0.2, 1.3, 0.4, 1) both;
	}
	nav.slim {
		padding: 5px 12px 5px 20px;
		background: #0b0f2ef0;
		width: min(1080px, 100% - 32px);
	}
	@keyframes drop {
		from {
			transform: translate(-50%, -140%);
		}
	}
	nav a {
		text-decoration: none;
	}
	nav .name {
		font-size: 19px;
		margin-right: auto;
		white-space: nowrap;
		background: linear-gradient(100deg, #fff 40%, #f0be5e 50%, #fff 60%) 0/250% 100%;
		-webkit-background-clip: text;
		background-clip: text;
		color: transparent;
		animation: shine 6s ease-in-out infinite;
	}
	@keyframes shine {
		0%,
		55% {
			background-position: 100% 0;
		}
		100% {
			background-position: -60% 0;
		}
	}
	.links {
		position: relative;
		display: flex;
		gap: 4px;
	}
	.links a {
		display: block;
		height: 44px;
		padding: 0 14px;
		overflow: hidden;
		line-height: 44px;
	}
	.roll {
		display: block;
		transition: transform 0.38s cubic-bezier(0.6, 0, 0.2, 1);
	}
	.roll::after {
		content: attr(data-l);
		display: block;
		color: var(--gold);
	}
	.links a:hover .roll,
	.links a:focus-visible .roll {
		transform: translateY(-44px);
	}
	.links a.now {
		color: var(--gold);
	}
	.lamp {
		position: absolute;
		left: 0;
		top: 41px;
		width: 0;
		display: flex;
		justify-content: center;
		pointer-events: none;
		opacity: 0;
		transition:
			transform 0.6s cubic-bezier(0.3, 1.5, 0.5, 1),
			opacity 0.3s;
	}
	.lamp :global(svg) {
		display: block;
		flex: none;
		overflow: visible;
		transform-origin: 50% 0;
		animation: sway 2.6s ease-in-out infinite;
		filter: drop-shadow(0 2px 10px #ff7a3a);
	}
	.lamp:global(.go) :global(svg) {
		animation:
			kick 0.9s ease-out,
			sway 2.6s ease-in-out 0.9s infinite;
	}
	@keyframes sway {
		0%,
		100% {
			transform: rotate(-7deg);
		}
		50% {
			transform: rotate(7deg);
		}
	}
	@keyframes kick {
		0% {
			transform: rotate(0);
		}
		25% {
			transform: rotate(34deg);
		}
		55% {
			transform: rotate(-22deg);
		}
		80% {
			transform: rotate(12deg);
		}
		100% {
			transform: rotate(-7deg);
		}
	}
	.way {
		position: absolute;
		left: 26px;
		right: 26px;
		bottom: 0;
		height: 2px;
		pointer-events: none;
	}
	.way i {
		position: absolute;
		inset: 0;
		background: linear-gradient(90deg, #f0be5e, #d8392b);
		transform-origin: 0 50%;
		transform: scaleX(var(--p, 0));
	}
	.way .boat {
		position: absolute;
		width: 42px;
		left: calc(var(--p, 0) * 100%);
		bottom: -3px;
		margin-left: -21px;
		animation: bob 2.4s ease-in-out infinite;
	}
	.way .naga {
		width: 70px;
		margin-left: -35px;
		bottom: -19px;
	}
	.naga :global(svg) {
		display: block;
		filter: drop-shadow(0 2px 4px #0008);
	}
	@keyframes bob {
		50% {
			transform: translateY(-2px) rotate(-3deg);
		}
	}
	.lang {
		font:
			700 14px 'Zen Kaku Gothic New',
			sans-serif;
		min-height: 44px;
		padding: 0 16px;
		border-radius: 22px;
		border: 1.5px solid #ffffffb0;
		background: #0b0f2e55;
		color: inherit;
		cursor: pointer;
	}
	.menu {
		display: none;
		place-items: center;
		width: 44px;
		height: 44px;
		padding: 0;
		border: 0;
		border-radius: 22px;
		background: var(--gold);
		cursor: pointer;
	}
	.menu svg {
		width: 22px;
		fill: none;
		stroke: #2a1606;
		stroke-width: 2.6;
		stroke-linecap: round;
	}
	.sheet {
		position: absolute;
		inset: calc(100% + 16px) 0 auto;
		display: grid;
		gap: 2px;
		padding: 12px;
		border-radius: 20px;
		background: #1a1445fa;
		box-shadow:
			inset 0 0 0 1px #f0be5e60,
			0 20px 50px -10px #000;
	}
	.sheet a {
		padding: 10px 16px;
		font-size: 18px;
		border-radius: 12px;
	}
	.sheet a.now {
		color: var(--gold);
		background: #ffffff12;
	}
	.sheet .play {
		margin-top: 8px;
	}
	@media (max-width: 860px) {
		nav,
		nav.slim {
			gap: 8px;
			padding: 8px 10px 8px 18px;
			width: calc(100% - 24px);
		}
		.menu {
			display: grid;
		}
		.play.top {
			display: none;
		}
		.links {
			display: none;
		}
		nav .name {
			font-size: 16px;
		}
		.lang {
			font-size: 13px;
			padding: 0 12px;
		}
	}
	@media (max-height: 560px) {
		nav,
		nav.slim {
			top: 6px;
			padding-block: 3px;
		}
	}
</style>
