<script lang="ts">
	import { asset } from '$app/paths';
	import { projects, text } from '#lib/content.ts';
	import { ui } from '#lib/state.svelte.ts';

	const t = $derived(text[ui.lang]);
</script>

<section id="work">
	<h2>{t.work}</h2>
	<!-- the 3D scene sets --f from 1 (folded) to 0 (open) while you scroll -->
	<div
		class={['byobu', { two: projects.length % 3 === 2, one: projects.length % 3 === 1 }]}
		id="byobu"
	>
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
						{#if project.stack.length}
							<div class="stack">
								<b>{t.stack}</b>
								<ul>
									{#each project.stack as tool (tool)}<li>{tool}</li>{/each}
								</ul>
							</div>
						{/if}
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
		grid-template-columns: repeat(6, minmax(0, 1fr));
		row-gap: 56px;
		max-width: 1280px;
		margin: 52px auto 0;
		perspective: 2200px;
	}
	.pan {
		background: linear-gradient(135deg, #c98f2b, #f6d582 30%, #d9a23c 55%, #fbe3a0 80%, #c98f2b);
		padding: 14px;
		grid-column: span 2;
		transform-style: preserve-3d;
		box-shadow: 0 40px 60px -30px #0009;
	}
	/* every row is one folding screen of three panels */
	.pan:nth-child(3n + 1) {
		transform-origin: 100% 50%;
		transform: rotateY(calc(12deg + var(--f, 0) * 70deg));
	}
	.pan:nth-child(3n) {
		transform-origin: 0 50%;
		transform: rotateY(calc(-12deg - var(--f, 0) * 70deg));
	}
	/* a last row with one or two projects sits in the middle */
	.one .pan:last-child {
		grid-column: 3 / span 2;
		transform: none;
	}
	.two .pan:nth-last-child(2) {
		grid-column: 2 / span 2;
	}
	.two .pan:last-child {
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
	.stack b {
		font-size: 14px;
	}
	.stack ul {
		display: flex;
		flex-wrap: wrap;
		gap: 6px;
		margin: 4px 0 0;
		padding: 0;
		list-style: none;
	}
	.stack li {
		padding: 3px 11px;
		border: 1.5px solid #c98f2b;
		border-radius: 6px;
		background: #fdf1d2;
		font-weight: 700;
		font-size: 14px;
		line-height: 1.5;
	}
	.keys {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(178px, 1fr));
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
		#work {
			min-height: 0;
			padding-top: 80px;
			padding-bottom: 80px;
		}
		.byobu {
			grid-template-columns: 1fr;
			gap: 22px;
			max-width: 560px;
		}
		.byobu .pan:nth-child(n) {
			grid-column: auto;
			transform: none;
		}
	}
</style>
