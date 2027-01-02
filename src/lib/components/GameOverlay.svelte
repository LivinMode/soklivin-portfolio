<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { EMAIL, links, projects, text as page, type Lang, type LinkKey } from '#lib/content.ts';
	import { words } from '#lib/game/data.ts';
	import { createGame, type Dialog, type Hud, type Key } from '#lib/game/engine.ts';
	import { toggleLang, ui } from '#lib/state.svelte.ts';

	const lang: Lang = $derived(ui.lang);
	const t = $derived(words[lang]);
	const names: Record<LinkKey, string> = {
		email: 'Email',
		github: 'GitHub',
		linkedin: 'LinkedIn',
		telegram: 'Telegram',
		facebook: 'Facebook'
	};

	let canvas: HTMLCanvasElement;
	let game: ReturnType<typeof createGame> | undefined;
	let hud: Hud = $state({ zone: 0, skills: 0, stars: 0, door: false });
	let dialog: Dialog | undefined = $state();
	let mute = $state(false);
	let copied = $state(false);
	let upright = $state(false);
	let stay = $state(false);
	const turn = $derived(upright && !stay);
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
		// phones and tablets held upright are asked to turn
		const held = matchMedia('(pointer: coarse) and (orientation: portrait)');
		const check = () => (upright = held.matches);
		check();
		held.addEventListener('change', check);
		return () => {
			held.removeEventListener('change', check);
			game?.destroy();
			document.documentElement.style.overflow = '';
		};
	});

	$effect(() => game?.setLang(ui.lang));
	$effect(() => game?.hold(turn));

	function resume() {
		dialog = undefined;
		copied = false;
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
	async function copyEmail() {
		await navigator.clipboard.writeText(EMAIL);
		copied = true;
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
		<button onclick={toggleLang} aria-label={page[lang].other}>
			{lang === 'ja' ? 'EN' : '日本語'}
		</button>
		<button onclick={toggleMute} aria-label={mute ? 'Sound on' : 'Sound off'} class={{ off: mute }}>
			♪ {mute ? 'off' : 'on'}
		</button>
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
						{#if project.stack.length}<p>{project.stack.join(' / ')}</p>{/if}
						{#each project.logins ?? [] as login (login.email)}
							<p>{login.label[lang]}<br />{login.email}<br />{login.password}</p>
						{/each}
						<div class="r">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
							<a href={project.url} target="_blank" rel="noopener">{t.site}</a>
							<button onclick={resume}>{t.back}</button>
						</div>
					{:else if dialog.kind === 'link'}
						{const key = $derived(dialog.key)}
						<h3>{key === 'email' ? page[lang].mail : names[key]}</h3>
						<p class="url">
							{key === 'email' ? EMAIL : links[key].replace(/^https:\/\/|\?.*$/g, '')}
						</p>
						<div class="r">
							<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
							<a href={links[key]} target={key === 'email' ? undefined : '_blank'} rel="noopener">
								{t.site}
							</a>
							{#if key === 'email'}
								<button onclick={copyEmail}>{copied ? t.copied : t.copy}</button>
							{/if}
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
	{#snippet key(name: Key, label: string, extra = '')}
		<button
			class={extra}
			onpointerdown={() => game?.press(name, true)}
			onpointerup={() => game?.press(name, false)}
			onpointerleave={() => game?.press(name, false)}
			onpointercancel={() => game?.press(name, false)}
			oncontextmenu={(e) => e.preventDefault()}
		>
			{label}
		</button>
	{/snippet}
	<div class="pad">
		<div>{@render key('l', '←')}{@render key('r', '→')}</div>
		<div>{@render key('a', 'A', hud.door ? 'hot' : '')}{@render key('j', '↑')}</div>
	</div>
	{#if turn}
		<div class="turn">
			<svg viewBox="0 0 120 120" aria-hidden="true">
				<g class="phone">
					<rect
						x="38"
						y="18"
						width="44"
						height="84"
						rx="8"
						fill="#0b1036"
						stroke="#fff"
						stroke-width="4"
					/>
					<rect x="44" y="28" width="32" height="62" fill="#d4506e" />
					<path d="M44 74h32v16H44Z" fill="#c9785a" />
					<circle cx="60" cy="56" r="9" fill="#ffce6e" />
					<circle cx="60" cy="96" r="2.500" fill="#fff" />
				</g>
			</svg>
			<h3>{t.turn}</h3>
			<p>{t.turnp}</p>
			<div>
				<button onclick={() => (stay = true)}>{t.stay}</button>
				<button onclick={close}>×</button>
			</div>
		</div>
	{/if}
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
		/* the buttons stay in view when the text is long */
		position: sticky;
		bottom: 0;
		background: #fff;
		padding-top: 6px;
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
	.url {
		overflow-wrap: anywhere;
		user-select: text;
		-webkit-user-select: text;
	}
	.pad {
		display: none;
		justify-content: space-between;
		padding: 10px max(16px, env(safe-area-inset-right)) max(20px, env(safe-area-inset-bottom))
			max(16px, env(safe-area-inset-left));
	}
	.pad div {
		display: flex;
		gap: 12px;
	}
	.pad button {
		width: 72px;
		height: 68px;
		font-size: 26px;
		padding: 0;
		touch-action: none;
		-webkit-touch-callout: none;
	}
	.pad button:active {
		background: #4a63c9;
	}
	.pad .hot {
		background: #f0be5e;
		color: #14204a;
	}
	.turn {
		position: absolute;
		inset: 0;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: 14px;
		padding: 24px;
		text-align: center;
		background: linear-gradient(#0b1036, #4a2f7c 60%, #d4506e);
	}
	.turn svg {
		width: min(52vw, 260px);
	}
	.phone {
		transform-origin: 60px 60px;
		animation: turn 2.6s ease-in-out infinite;
	}
	@keyframes turn {
		0%,
		20% {
			transform: rotate(0);
		}
		55%,
		85% {
			transform: rotate(-90deg);
		}
		100% {
			transform: rotate(0);
		}
	}
	.turn h3 {
		margin: 0;
		font-size: 26px;
		font-weight: 400;
		line-height: 1.4;
	}
	.turn p {
		max-width: 22em;
	}
	.turn div {
		display: flex;
		gap: 12px;
		margin-top: 10px;
	}
	@media (pointer: coarse) {
		.pad {
			display: flex;
		}
	}
	@media (max-width: 600px) {
		.game header {
			gap: 8px;
			font-size: 14px;
			padding: 8px 10px;
		}
		.game header button {
			padding: 0 9px;
		}
	}
	/* phone on its side: the picture fills the height and the buttons sit at both edges */
	@media (max-height: 560px) {
		.game header {
			min-height: 40px;
			padding: 3px max(14px, env(safe-area-inset-right)) 3px max(14px, env(safe-area-inset-left));
			font-size: 15px;
			gap: 12px;
		}
		.game header button {
			min-height: 34px;
			border-width: 2px;
			padding: 0 12px;
		}
		.pad {
			position: absolute;
			inset: auto 0 0;
			pointer-events: none;
			padding-bottom: max(14px, env(safe-area-inset-bottom));
		}
		.pad div {
			gap: 8px;
		}
		.pad button {
			pointer-events: auto;
			width: 62px;
			height: 62px;
			opacity: 0.86;
		}
		.say {
			padding: 12px 18px;
			width: min(600px, 84%);
			z-index: 1;
			font-size: 16px;
			line-height: 1.45;
		}
		.say h3 {
			font-size: 22px;
			margin-bottom: 4px;
		}
		.say p {
			margin-bottom: 10px;
		}
		.say .r {
			bottom: -12px;
			margin-bottom: -12px;
			padding-bottom: 12px;
		}
		.say img {
			max-height: 100px;
			margin-bottom: 8px;
		}
	}
</style>
