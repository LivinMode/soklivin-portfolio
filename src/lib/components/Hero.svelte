<script lang="ts">
	import { text } from '#lib/content.ts';
	import { ui } from '#lib/state.svelte.ts';

	const t = $derived(text[ui.lang]);
	let y = $state(0);
	let h = $state(1);
	// on a wide screen the words fade away before they slide over the character's face
	const fade = $derived(Math.max(0, Math.min(1, 1.15 - y / (h * 0.3))));
</script>

<svelte:window bind:scrollY={y} bind:innerHeight={h} />

<section id="top" style:--fade={fade}>
	<h1>
		{#each t.title as line (line)}<span>{line}</span>{/each}
	</h1>
	<div class="who">
		<div class="d serif">Chhay Soklivin<small lang="ja">（チャイ・ソクリヴィン）</small></div>
		<p>{t.role}</p>
	</div>
	<div class="act">
		<p>{t.cool}</p>
		<div>
			<button class="play big" onclick={() => (ui.game = true)}>{t.play}</button>
			<a class="btn" href="#work">{t.seeWork}</a>
		</div>
	</div>
</section>

<style>
	#top {
		display: grid;
		grid-template: auto 1fr/1fr 1fr;
		padding-bottom: 44px;
		gap: 20px;
	}
	#top::after {
		content: '';
		position: absolute;
		inset: 55% 0 0;
		z-index: -1;
		background: linear-gradient(transparent, #070a20d9 75%);
	}
	@media (min-aspect-ratio: 17/20) {
		#top > :global(*),
		#top::after {
			opacity: var(--fade, 1);
		}
	}
	h1 {
		grid-column: 1/-1;
		display: flex;
		justify-content: space-between;
		font-size: clamp(40px, 5.5vw, 86px);
		line-height: 1.15;
		text-shadow: 0 4px 30px #0b0f2e80;
	}
	.who {
		align-self: end;
		max-width: 460px;
	}
	.who .d {
		font-size: clamp(28px, 3vw, 42px);
	}
	.who .d small {
		font-size: 0.56em;
		white-space: nowrap;
	}
	.who p {
		margin-top: 8px;
		font-weight: 700;
		line-height: 1.8;
	}
	.act {
		align-self: end;
		justify-self: end;
		display: grid;
		gap: 14px;
		justify-items: end;
		text-align: end;
	}
	.act p {
		font-weight: 700;
	}
	.act div {
		display: flex;
		gap: 12px;
		flex-wrap: wrap;
		justify-content: flex-end;
	}
	.btn {
		display: inline-flex;
		align-items: center;
		min-height: 56px;
		padding: 0 28px;
		background: var(--shu);
		color: #fff;
		font-weight: 900;
		font-size: 17px;
		text-decoration: none;
		border-radius: 12px;
	}
	.btn:hover {
		background: #f04a38;
	}
	@media (max-aspect-ratio: 17/20) {
		#top {
			grid-template: auto 1fr auto/1fr;
			padding: 88px clamp(20px, 6.5vw, 96px) max(22px, env(safe-area-inset-bottom));
			gap: 12px;
		}
		h1 {
			display: block;
			font-size: min(10.2vw, 6.5svh);
		}
		:global(html[lang='en']) h1 {
			font-size: min(9.2vw, 6.5svh);
		}
		h1 span {
			white-space: nowrap;
			display: block;
		}
		h1 span + span {
			text-align: right;
		}
		.who {
			max-width: none;
		}
		.who .d {
			font-size: 25px;
		}
		.who p {
			font-size: 15px;
			line-height: 1.6;
			margin-top: 4px;
		}
		.act {
			justify-self: stretch;
			justify-items: stretch;
			text-align: start;
			gap: 6px;
		}
		.act p {
			font-size: 14px;
		}
		.act div {
			flex-wrap: nowrap;
		}
		.act div > :global(*) {
			flex: 1;
			justify-content: center;
			min-height: 50px;
			padding: 0 6px;
			font-size: 14px;
			white-space: nowrap;
		}
	}
	/* tablet held upright */
	@media (max-aspect-ratio: 17/20) and (min-width: 700px) {
		#top {
			padding-top: 120px;
			padding-bottom: 44px;
		}
		.who .d {
			font-size: 36px;
		}
		.who p,
		.act p {
			font-size: 18px;
		}
		.act div > :global(*) {
			font-size: 18px;
			min-height: 60px;
		}
	}
	/* phone on its side */
	@media (max-height: 560px) and (min-aspect-ratio: 17/20) {
		#top {
			min-height: max(100svh, 340px);
			padding-top: 72px;
			padding-bottom: 18px;
			gap: 8px;
		}
		h1 {
			font-size: clamp(28px, 4.6vw, 46px);
		}
		.who {
			max-width: 36vw;
		}
		.who .d {
			font-size: 21px;
		}
		.who p {
			font-size: 13px;
			line-height: 1.5;
			margin-top: 2px;
		}
		.act {
			gap: 6px;
			max-width: 36vw;
		}
		.act p {
			font-size: 13px;
		}
		.act div > :global(*) {
			min-height: 44px;
			padding: 0 14px;
			font-size: 14px;
		}
	}
</style>
