import type { Lang } from '#lib/content.ts';

/** What the character turns into. Speeds are in pixels per second. */
export interface Form {
	/** running speed */
	v: number;
	/** jump strength */
	j: number;
	/** body height */
	h: number;
	/** how long it lasts, in seconds */
	t: number;
	/** colour */
	c: string;
	/** beats bugs by touching them */
	smash?: number;
	/** breaks crates */
	brk?: number;
	fly?: number;
	glide?: number;
	shoot?: number;
	ja: [name: string, hint: string];
	en: [name: string, hint: string];
}

// what each skill turns you into: speed, jump, height, seconds, and special powers
export const forms: Record<string, Form> = {
	me: { v: 122, j: 268, h: 30, t: 0, c: '#ffffff', ja: ['', ''], en: ['', ''] },
	Python: {
		v: 168,
		j: 250,
		h: 20,
		t: 9,
		smash: 1,
		c: '#3B78C4',
		ja: ['スネーク', 'バグを食べながら進もう'],
		en: ['Snake', 'Slither along and eat the bugs']
	},
	'C++': {
		v: 225,
		j: 290,
		h: 24,
		t: 7,
		smash: 1,
		brk: 1,
		c: '#1F5FBF',
		ja: ['レーシングカー', '最速！箱もこわせる'],
		en: ['Race car', 'Top speed, straight through crates']
	},
	Java: {
		v: 135,
		j: 395,
		h: 32,
		t: 10,
		c: '#D8392B',
		ja: ['コーヒーカップ', 'カフェインで大ジャンプ'],
		en: ['Coffee cup', 'Caffeine makes you jump sky high']
	},
	HTML: {
		v: 112,
		j: 262,
		h: 34,
		t: 9,
		smash: 1,
		brk: 1,
		c: '#E4702B',
		ja: ['ブロックゴーレム', '何でもこわす、がんじょうな体'],
		en: ['Block golem', 'A solid structure that breaks anything']
	},
	React: {
		v: 145,
		j: 300,
		h: 30,
		t: 10,
		glide: 1,
		c: '#2F9EC4',
		ja: ['アトム', 'ジャンプ長押しで空をすべる'],
		en: ['Atom', 'Hold jump to glide']
	},
	MicroPython: {
		v: 150,
		j: 268,
		h: 15,
		t: 10,
		c: '#2F8A62',
		ja: ['ミニ', '小さくなって、すき間を通ろう'],
		en: ['Mini', 'Tiny enough for the tunnel']
	},
	IoT: {
		v: 165,
		j: 200,
		h: 31,
		t: 15,
		fly: 1,
		smash: 1,
		brk: 1,
		shoot: 1,
		c: '#1FA79B',
		ja: ['ロボット侍', 'ジャンプ長押しで飛行、電波で攻撃'],
		en: ['Robot samurai', 'Hold jump to fly, signals fire on their own']
	}
};

/** Words shown in the game. */
export const words = {
	ja: {
		z: ['ようこそ', '自己紹介', 'スキル', 'プロジェクト', 'お問い合わせ'],
		s: 'スキル',
		go: 'スタート',
		hi: 'ぼくのポートフォリオへようこそ！',
		how: '← → 移動、スペースでジャンプ。スキルを取ると変身します。ドアの前で ↑ を押すと、プロジェクトが見られます。',
		back: 'つづける',
		site: '開く',
		door: '↑ 入る',
		win: 'ゴール！',
		winp: '最後まで遊んでくれて、ありがとうございます。日本で働くのが、ぼくの次のステージです。',
		con: '連絡する',
		again: 'もう一度',
		boss: '巨大バグが現れた！',
		beat: 'バグ修正完了！',
		lab: 'IoTラボ：変身！',
		card: [
			['名前', 'チャイ・ソクリヴィン'],
			['大学', 'AUPP 3年生'],
			['専攻', 'コンピュータサイエンス'],
			['日本語', '勉強中です'],
			['目標', '日本で働く']
		],
		arch: 'ようこそ'
	},
	en: {
		z: ['Welcome', 'About me', 'Skills', 'Projects', 'Contact'],
		s: 'Skills',
		go: 'Start',
		hi: 'Welcome to my portfolio!',
		how: 'Move with ← →, jump with space. Every skill transforms you. Press ↑ at a door to see a project.',
		back: 'Keep playing',
		site: 'Open',
		door: '↑ Enter',
		win: 'You made it!',
		winp: 'Thank you for playing to the end. Working in Japan is my next stage.',
		con: 'Contact me',
		again: 'Play again',
		boss: 'A giant bug appeared!',
		beat: 'Bug fixed!',
		lab: 'IoT lab: transform!',
		card: [
			['Name', 'Chhay Soklivin'],
			['University', 'AUPP, 3rd year'],
			['Major', 'Computer Science'],
			['Japanese', 'Studying now'],
			['Goal', 'Work in Japan']
		],
		arch: 'WELCOME'
	}
} satisfies Record<Lang, unknown>;
