<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { projects, type Lang } from '#lib/content.ts';
	import { words } from '#lib/game/data.ts';
	import { createGame, type Dialog, type Hud, type Key } from '#lib/game/engine.ts';
	import { ui } from '#lib/state.svelte.ts';

	const lang: Lang = $derived(ui.lang);
	const t = $derived(words[lang]);
	const pad: [Key, string][] = [
		['l', '←'],
		['r', '→'],
		['u', '↑'],
		['j', 'A']
	];

	let canvas: HTMLCanvasElement;
	let game: ReturnType<typeof createGame> | undefined;
	let hud: Hud = $state({ zone: 0, skills: 0, stars: 0 });
	let dialog: Dialog | undefined = $state();
	let mute = $state(false);
	let w = $state(0);
	let h = $state(0);
	const scale = $derived(Math.min(w / 360, h / 225));

	onMount(() => {
		document.documentElement.style.overflow = 'hidden';
		game = createGame(canvas, {
			lang: () => ui.lang,
			asset,
			onHud: (value) => (hud = value),
			onDialog: (value) => (dialog = value)
		});
		return () => {
			game?.destroy();
			document.documentElement.style.overflow = '';
		};
	});

	function resume() {
		dialog = undefined;
		game?.resume();
	}
	function restart() {
		dialog = undefined;
		game?.restart();
	}
	function close() {
		ui.game = false;
	}
	function contact() {
		close();
		document.getElementById('contact')?.scrollIntoView();
	}
	function toggleMute() {
		mute = !mute;
		game?.setMute(mute);
	}
	function onKey(e: KeyboardEvent) {
		if (e.code === 'Escape') close();
	}
	/** Move keyboard focus to the first button of a new dialog. */
	function focusFirst(node: HTMLElement) {
		node.querySelector('button')?.focus({ preventScroll: true });
	}
</script>

<svelte:window onkeydown={onKey} />

<div class="game" role="dialog" aria-label="Soklivin Quest" aria-modal="true">
	<header>
		<span>{hud.zone + 1}/5 {t.z[hud.zone]}</span>
		<span>{t.s} {hud.skills}/7 ★ {hud.stars}</span>
		<button onclick={toggleMute}>{mute ? '♪ off' : '♪ on'}</button>
		<button onclick={close} aria-label="Close">×</button>
	</header>
	<div class="stage" bind:clientWidth={w} bind:clientHeight={h}>
		<canvas bind:this={canvas} style:width="{360 * scale}px" style:height="{225 * scale}px"
		></canvas>
		{#if dialog}
			{#key dialog}
				<div class="say" {@attach focusFirst}>
					{#if dialog.kind === 'start'}
						<h3>SOKLIVIN QUEST</h3>
						<p>{t.hi}</p>
						<p>{t.how}</p>
						<div class="r"><button onclick={resume}>{t.go}</button></div>
					{:else if dialog.kind === 'project'}
						{const project = $derived(projects[dialog.index])}
						{const text = $derived(project[lang])}
						<img src={asset(project.image)} alt="" />
						<h3>{text.name}</h3>
						{#if text.role}<p>{text.role}</p>{/if}
						<p>{text.text}</p>
						{#each project.logins ?? [] as login (login.email)}
							<p>{login.label[lang]}<br />{login.email}<br />{login.password}</p>
						{/each}
						<div class="r">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
							<a href={project.url} target="_blank" rel="noopener">{t.site}</a>
							<button onclick={resume}>{t.back}</button>
						</div>
					{:else}
						<h3>{t.win}</h3>
						<p>{t.winp}</p>
						<p>{t.s} {hud.skills}/7 ★ {hud.stars}</p>
						<div class="r">
							<button onclick={contact}>{t.con}</button>
							<button onclick={restart}>{t.again}</button>
						</div>
					{/if}
				</div>
			{/key}
		{/if}
	</div>
	<div class="pad">
		{#each pad as [key, label] (key)}
			<button
				onpointerdown={() => game?.press(key, true)}
				onpointerup={() => game?.press(key, false)}
				onpointerleave={() => game?.press(key, false)}
				onpointercancel={() => game?.press(key, false)}
			>
				{label}
			</button>
		{/each}
	</div>
</div>

<style>
	.game {
		position: fixed;
		inset: 0;
		z-index: 20;
		background: #0b0f2e;
		color: #fff;
		display: flex;
		flex-direction: column;
		font:
			18px/1.6 DotGothic16,
			monospace;
		touch-action: none;
		user-select: none;
		-webkit-user-select: none;
	}
	.game header {
		display: flex;
		gap: 22px;
		align-items: center;
		padding: 10px 18px;
		min-height: 60px;
	}
	.game header span:first-child {
		margin-right: auto;
	}
	.game button {
		font: inherit;
		color: #fff;
		background: #1d2a5b;
		border: 3px solid #fff;
		min-height: 44px;
		padding: 0 16px;
		cursor: pointer;
	}
	.stage {
		flex: 1;
		min-height: 0;
		display: grid;
		place-items: center;
		position: relative;
		overflow: hidden;
	}
	canvas {
		image-rendering: pixelated;
		display: block;
	}
	.say {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		width: min(560px, 92%);
		background: #fff;
		color: #14204a;
		border: 6px solid #14204a;
		outline: 4px solid #fff;
		padding: 24px 28px;
		max-height: 92%;
		overflow: auto;
	}
	.say img {
		width: 100%;
		max-height: 190px;
		object-fit: cover;
		object-position: top;
		display: block;
		margin-bottom: 14px;
	}
	.say h3 {
		font-size: 28px;
		font-weight: 400;
		margin: 0 0 8px;
		line-height: 1.3;
	}
	.say p {
		margin: 0 0 16px;
	}
	.say .r {
		display: flex;
		gap: 12px;
		flex-wrap: wrap;
	}
	.say a {
		display: inline-flex;
		align-items: center;
		min-height: 44px;
		padding: 0 16px;
		background: #d8392b;
		color: #fff;
		text-decoration: none;
	}
	.pad {
		display: none;
		justify-content: space-between;
		padding: 10px 16px 24px;
		gap: 12px;
	}
	.pad button:nth-child(2) {
		margin-right: auto;
	}
	.pad button {
		width: 68px;
		height: 64px;
		font-size: 24px;
		padding: 0;
	}
	@media (pointer: coarse) {
		.pad {
			display: flex;
		}
	}
	@media (max-width: 600px) {
		.game header {
			gap: 12px;
			font-size: 15px;
			padding: 8px 12px;
		}
	}
</style>
