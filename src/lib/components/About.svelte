<script lang="ts">
	import { asset } from '$app/paths';
	import { text } from '#lib/content.ts';
	import { ui } from '#lib/state.svelte.ts';

	const t = $derived(text[ui.lang]);
	let card: HTMLDivElement;
	let rx = $state(0);
	let ry = $state(-6);

	/** Tilt the business card towards the mouse. */
	function tilt(e: PointerEvent) {
		const r = card.getBoundingClientRect();
		ry = ((e.clientX - r.left - r.width / 2) / innerWidth) * 22;
		rx = (-(e.clientY - r.top - r.height / 2) / innerHeight) * 16;
	}
</script>

<svelte:window onpointermove={tilt} />

<section id="about">
	<div>
		<h2>{t.hello}</h2>
		<p class="b">{t.bio}</p>
		<div class="tilt">
			<div class="meishi" bind:this={card} style:--rx="{rx}deg" style:--ry="{ry}deg">
				<img src={asset('images/photo.jpg')} alt="Chhay Soklivin" width="420" height="560" />
				<div>
					<div class="d serif">Chhay Soklivin</div>
					<small lang="ja">チャイ・ソクリヴィン</small>
					<dl>
						{#each t.card as [label, value] (label)}
							<dt>{label}</dt>
							<dd>{value}</dd>
						{/each}
					</dl>
				</div>
			</div>
		</div>
	</div>
</section>

<style>
	#about {
		display: grid;
		grid-template-columns: 1fr minmax(0, 620px);
		align-items: center;
	}
	#about::after {
		content: '';
		position: absolute;
		inset: 0;
		z-index: -1;
		background: linear-gradient(270deg, #070a20e6 28%, transparent 60%);
	}
	#about > div {
		grid-column: 2;
	}
	#about p.b {
		margin-top: 20px;
		font-size: 18px;
		font-weight: 700;
	}
	.tilt {
		perspective: 1200px;
		margin-top: 36px;
	}
	.meishi {
		color: var(--ink);
		display: grid;
		grid-template-columns: 150px 1fr;
		gap: 26px;
		align-items: center;
		background: var(--paper);
		padding: 22px;
		border-radius: 6px;
		box-shadow: 0 26px 50px -18px #14204a73;
		transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, -6deg));
		transition: transform 0.25s ease-out;
		position: relative;
	}
	.meishi img {
		width: 100%;
		height: auto;
		border-radius: 3px;
		display: block;
	}
	.meishi .d {
		font-size: 25px;
	}
	.meishi small {
		display: block;
		font-size: 15px;
		font-weight: 700;
		line-height: 1.5;
	}
	.meishi dl {
		margin: 12px 0 0;
		display: grid;
		grid-template-columns: auto 1fr;
		gap: 2px 16px;
		font-size: 15px;
		line-height: 1.65;
	}
	.meishi dt {
		font-weight: 500;
	}
	.meishi dd {
		margin: 0;
		font-weight: 900;
	}
	/* on a tall screen this section is a solid panel: the character stays in the first section */
	@media (max-aspect-ratio: 17/20) {
		#about {
			grid-template-columns: 1fr;
			min-height: 0;
			padding-top: 104px;
			padding-bottom: clamp(56px, 10vw, 100px);
			background: linear-gradient(#45235f, #1a1445);
			border-top: 3px solid var(--gold);
		}
		#about > div {
			grid-column: 1;
			width: min(620px, 100%);
			margin: 0 auto;
		}
		#about::after {
			display: none;
		}
	}
	@media (max-height: 560px) and (min-aspect-ratio: 17/20) {
		#about {
			grid-template-columns: 1fr minmax(0, 62%);
		}
		#about p.b {
			font-size: 15px;
		}
	}
	@media (max-width: 480px) {
		.meishi {
			grid-template-columns: 92px 1fr;
			gap: 14px;
			padding: 14px;
		}
		.meishi .d {
			font-size: 18px;
		}
		.meishi dl,
		.meishi small {
			font-size: 13px;
		}
	}
</style>
