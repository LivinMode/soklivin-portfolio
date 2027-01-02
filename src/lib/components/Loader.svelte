<script lang="ts">
	let { percent, done }: { percent: number; done: boolean } = $props();
</script>

<!-- The same sunset as the page: the sun rises between Angkor Wat and a torii while the 3D loads. -->
<div class={['load', { done }]} style:--p={percent / 100} aria-hidden="true">
	<div class="sun"><span>{percent}%</span></div>
	<svg class="land" viewBox="0 0 1600 420" preserveAspectRatio="xMidYMax slice">
		<path d="M980 300 1180 96q30-14 60 0l220 204Z" fill="#5B3A86" />
		<path
			d="M1118 160 1180 96q30-14 60 0l66 62-28 20-24-26-30 34-26-36-30 38-22-30Z"
			fill="#F7D9DC"
		/>
		<!-- Angkor Wat -->
		<g fill="#2A1747">
			<path d="M70 300V262H610V300ZM150 262V236H530V262ZM220 236V210H460V236Z" />
			{#each [[340, 74, 1], [236, 128, 0.78], [444, 128, 0.78], [136, 180, 0.6], [544, 180, 0.6]] as [x, y, s] (x)}
				<path
					transform="translate({x} {y}) scale({s})"
					d="M0-14 6 6 14 16 18 40 27 52 29 78 37 90V150H-37V90L-29 78-27 52-18 40-14 16-6 6Z"
				/>
			{/each}
		</g>
		<!-- torii -->
		<path
			d="M1030 176q150 24 300 0l6 24q-156 20-312 0ZM1052 222h256v16h-256ZM1076 196h22v108h-22ZM1262 196h22v108h-22ZM1170 200h20v24h-20Z"
			fill="#D8392B"
		/>
		<rect y="300" width="1600" height="120" fill="#4B2A6B" />
		<g stroke="#FFC98A" stroke-width="5" stroke-linecap="round" opacity=".75">
			<path d="M730 322h140M700 346h90M824 346h96M752 372h120M690 398h70M804 398h130" />
			<path d="M180 340h80M420 366h110M1120 344h90M1330 372h120" opacity=".5" />
		</g>
	</svg>
	<div class="words">
		<b class="serif" lang="ja">ようこそ</b>
		<span lang="en">Welcome</span>
	</div>
</div>

<style>
	.load {
		position: fixed;
		inset: 0;
		z-index: 9;
		overflow: hidden;
		background: linear-gradient(#0b1036, #4a2f7c 38%, #d4506e 62%, #ffb566 80%);
		color: #fff;
		transition:
			opacity 0.7s 0.25s,
			visibility 0s 1s;
	}
	.load.done {
		opacity: 0;
		visibility: hidden;
		pointer-events: none;
	}
	.sun {
		position: absolute;
		left: 50%;
		bottom: clamp(90px, 20svh, 220px);
		width: clamp(130px, 24svh, 220px);
		aspect-ratio: 1;
		margin-left: calc(clamp(130px, 24svh, 220px) / -2);
		display: grid;
		place-items: center;
		border-radius: 50%;
		background: radial-gradient(circle at 50% 40%, #fff1c9, #ffce6e 55%, #ff9d4d);
		box-shadow: 0 0 90px 30px #ffb56680;
		transform: translateY(calc((1 - var(--p)) * 75%));
		transition: transform 0.6s ease-out;
	}
	.sun span {
		font:
			800 clamp(28px, 5svh, 46px) 'Shippori Mincho B1',
			serif;
		color: #a3271b;
	}
	.land {
		position: absolute;
		inset: auto 0 0;
		width: 100%;
		height: clamp(190px, 42svh, 460px);
	}
	.words {
		position: absolute;
		inset: 15svh 0 auto;
		display: grid;
		justify-items: center;
		gap: 4px;
		text-align: center;
		text-shadow: 0 4px 30px #0b0f2e80;
	}
	.words b {
		font-size: clamp(44px, 9vmin, 92px);
		letter-spacing: 0.08em;
		text-indent: 0.08em;
	}
	.words span {
		font-weight: 700;
		font-size: clamp(18px, 3vmin, 28px);
		color: #ffe3a0;
	}
	/* on a tall screen show the middle of the drawing: both landmarks stay in view */
	@media (max-aspect-ratio: 17/20) {
		.land {
			height: 26vw;
			min-height: 110px;
		}
		.sun {
			bottom: 13vw;
			width: 34vw;
			margin-left: -17vw;
		}
	}
</style>
