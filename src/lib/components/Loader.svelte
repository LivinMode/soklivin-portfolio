<script lang="ts">
	let { percent, done }: { percent: number; done: boolean } = $props();
	const words = 'ようこそ　WELCOME　សូមស្វាគមន៍　';
</script>

<div class={['load', { done }]} aria-hidden="true">
	<div class="run">{words.repeat(3)}</div>
	<div class="pct">{percent}%</div>
</div>

<style>
	.load {
		position: fixed;
		inset: 0;
		z-index: 9;
		background: #0b0f2e;
		color: var(--gold);
		display: grid;
		place-items: center;
		overflow: hidden;
		transition: clip-path 0.9s cubic-bezier(0.7, 0, 0.2, 1);
		clip-path: circle(120% at 50% 45%);
	}
	.load.done {
		clip-path: circle(0 at 50% 45%);
		pointer-events: none;
	}
	.load .run {
		position: absolute;
		white-space: nowrap;
		font:
			800 clamp(60px, 11vw, 160px)/1 'Shippori Mincho B1',
			serif;
		opacity: 0.3;
		animation: run 14s linear infinite;
	}
	@keyframes run {
		to {
			transform: translateX(-33.33%);
		}
	}
	.pct {
		position: relative;
		background: var(--shu);
		color: #fff;
		width: 120px;
		height: 120px;
		border-radius: 20px;
		box-shadow:
			inset 0 0 0 6px var(--shu),
			inset 0 0 0 9px #fff;
		display: grid;
		place-items: center;
		font: 800 30px 'Shippori Mincho B1';
	}
</style>
