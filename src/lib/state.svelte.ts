import type { Lang } from '#lib/content.ts';

/** Shared state: the language, whether the game is open, and a counter that makes the character bow. */
export const ui = $state<{ lang: Lang; game: boolean; bows: number }>({
	lang: 'ja',
	game: false,
	bows: 0
});

export function toggleLang() {
	ui.lang = ui.lang === 'ja' ? 'en' : 'ja';
}
