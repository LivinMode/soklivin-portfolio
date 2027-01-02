<script lang="ts">
	import { onMount } from 'svelte';
	import { asset } from '$app/paths';
	import { ui } from '#lib/state.svelte.ts';
	import Loader from './Loader.svelte';

	let canvas: HTMLCanvasElement;
	let percent = $state(0);
	let done = $state(false);
	let scene: { bow(): void; destroy(): void } | undefined = $state();

	onMount(() => {
		let left = false;
		// never keep the visitor waiting, even if 3D can't start
		const late = setTimeout(() => (done = true), 12000);

		void (async () => {
			try {
				const { startScene } = await import('#lib/scene/scene.ts');
				const started = await startScene(canvas, {
					asset,
					lang: () => ui.lang,
					isPaused: () => ui.game,
					onProgress: (value) => (percent = value)
				});
				if (left) started.destroy();
				else scene = started;
			} catch (error) {
				console.warn('3D is not available', error);
			}
			done = true;
		})();

		return () => {
			left = true;
			clearTimeout(late);
			scene?.destroy();
		};
	});

	$effect(() => {
		if (ui.bows > 0) scene?.bow();
	});
</script>

<div id="veil"></div>
<canvas bind:this={canvas} aria-hidden="true"></canvas>
<Loader {percent} {done} />

<style>
	canvas {
		position: fixed;
		inset: 0;
		z-index: -2;
		display: block;
		width: 100%;
		height: 100%;
		height: 100lvh;
	}
	#veil {
		position: fixed;
		inset: 0;
		z-index: -1;
		background: #12060c;
		opacity: 0;
		pointer-events: none;
	}
</style>
