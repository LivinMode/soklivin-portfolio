<script lang="ts">
	import { asset } from '$app/paths';
	import { projects, text } from '#lib/content.ts';
	import { ui } from '#lib/state.svelte.ts';

	const t = $derived(text[ui.lang]);
</script>

<section id="work">
	<h2>{t.work}</h2>
	<!-- the 3D scene sets --f from 1 (folded) to 0 (open) while you scroll -->
	<div class="byobu" id="byobu">
		{#each projects as project (project.url)}
			{const p = $derived(project[ui.lang])}
			<article class="pan">
				<div class="in">
					<img src={asset(project.image)} alt={p.name} loading="lazy" />
					<div class="t">
						<span class={['prize', { n: !project.prize }]}>{p.tag}</span>
						<h3>{p.name}</h3>
						{#if p.role}<b class="role">{p.role}</b>{/if}
						<p>{p.text}</p>
						{#if project.logins}
							<div class="keys">
								{#each project.logins as login (login.email)}
									<div class="key">
										<b>{login.label[ui.lang]}</b>
										<code>{login.email}<br />{login.password}</code>
									</div>
								{/each}
							</div>
						{/if}
						<!-- eslint-disable-next-line svelte/no-navigation-without-resolve -- external link -->
						<a href={project.url} target="_blank" rel="noopener">{p.action} →</a>
					</div>
				</div>
			</article>
		{/each}
	</div>
</section>

<style>
	#work {
		min-height: 150svh;
		padding-top: 130px;
		padding-bottom: 130px;
	}
	#work h2 {
		text-align: center;
	}
	.byobu {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		max-width: 1280px;
		margin: 52px auto 0;
		perspective: 2200px;
	}
	.pan {
		background: linear-gradient(135deg, #c98f2b, #f6d582 30%, #d9a23c 55%, #fbe3a0 80%, #c98f2b);
		padding: 14px;
		transform-style: preserve-3d;
		box-shadow: 0 40px 60px -30px #0009;
	}
	.pan:nth-child(1) {
		transform-origin: 100% 50%;
		transform: rotateY(calc(12deg + var(--f, 0) * 70deg));
	}
	.pan:nth-child(3) {
		transform-origin: 0 50%;
		transform: rotateY(calc(-12deg - var(--f, 0) * 70deg));
	}
	.in {
		background: var(--paper);
		color: var(--ink);
		height: 100%;
		display: flex;
		flex-direction: column;
	}
	.in img {
		width: 100%;
		aspect-ratio: 16/9;
		object-fit: cover;
		object-position: top;
		display: block;
	}
	.in .t {
		padding: 24px 24px 26px;
		display: flex;
		flex-direction: column;
		flex: 1;
		gap: 12px;
	}
	.in h3 {
		font:
			800 29px/1.25 'Shippori Mincho B1',
			serif;
		margin: 0;
	}
	.in p {
		font-size: 16px;
		line-height: 1.8;
	}
	.prize {
		display: inline-flex;
		align-self: flex-start;
		background: var(--shu);
		color: #fff;
		font-weight: 900;
		font-size: 15px;
		line-height: 1.4;
		padding: 6px 14px;
		border-radius: 6px;
	}
	.prize.n {
		background: #e3eaf2;
		color: var(--ink);
	}
	.role {
		color: #b8261a;
		font-weight: 900;
	}
	.keys {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: 8px;
	}
	.key {
		background: #e9eef6;
		border-radius: 8px;
		padding: 9px 12px;
		font-size: 14px;
		line-height: 1.5;
		overflow-wrap: anywhere;
	}
	.key b {
		display: block;
	}
	.key code {
		font:
			700 13px/1.6 ui-monospace,
			Menlo,
			monospace;
	}
	.in a {
		margin-top: auto;
		font-weight: 900;
		min-height: 44px;
		display: inline-flex;
		align-items: center;
		text-underline-offset: 5px;
	}
	@media (max-width: 960px) {
		.byobu {
			grid-template-columns: 1fr;
			gap: 22px;
			max-width: 560px;
		}
		.pan:nth-child(n) {
			transform: none;
		}
	}
</style>
