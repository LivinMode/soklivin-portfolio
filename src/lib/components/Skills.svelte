<script lang="ts">
	import { text } from '#lib/content.ts';
	import { ui } from '#lib/state.svelte.ts';

	const t = $derived(text[ui.lang]);
</script>

<!-- the lanterns themselves are drawn by the 3D scene -->
<section id="skills">
	<h2>{t.skills}</h2>
	<p>{t.skillsHint}</p>
</section>

<style>
	#skills {
		min-height: 125svh;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: flex-end;
		text-align: center;
		padding-bottom: 9svh;
	}
	#skills p {
		margin-top: 12px;
		font-weight: 700;
		font-size: 18px;
	}
	@media (max-width: 960px), (max-height: 560px) {
		#skills h2 {
			font-size: 34px;
		}
	}
</style>
