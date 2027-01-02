/**
 * Everything you may want to change is in this file:
 * your links, skills, projects and all the words in both languages.
 */
import type { asset } from '$app/paths';

/** A file in the static folder. */
export type AssetPath = Parameters<typeof asset>[0];
export type Lang = 'ja' | 'en';
export type LinkKey = 'email' | 'github' | 'linkedin' | 'telegram' | 'facebook';

export const EMAIL = 'chhaysoklivin@gmail.com';

/** Leave a link empty ('') until you have it: the icon then says "coming soon". */
export const links: Record<LinkKey, string> = {
	email: `mailto:${EMAIL}`,
	github: 'https://github.com/LivinMode',
	linkedin: 'https://www.linkedin.com/in/soklivin-chhay-3913263a7/',
	telegram: 'https://t.me/Livin_123',
	facebook: 'https://facebook.com/share/1dozaUQT2E?mibextid=wwXIfr'
};

/** Use \n to break a long name into two lines on its lantern. */
export const skills = ['Python', 'C++', 'Java', 'HTML', 'React', 'Micro\nPython', 'IoT'];

export interface ProjectText {
	name: string;
	tag: string;
	text: string;
	action: string;
	role?: string;
}
export interface Login {
	label: Record<Lang, string>;
	email: string;
	password: string;
}
export interface Project {
	/** Short name without spaces. The game uses it to find the right building. */
	id: string;
	/** Put the picture in static/images. A wide picture (16:9) looks best. */
	image: AssetPath;
	url: string;
	/** The technologies you used. Leave it empty ([]) to hide the list. */
	stack: string[];
	/** true makes the small label red */
	prize?: boolean;
	logins?: Login[];
	ja: ProjectText;
	en: ProjectText;
}

/*
 * To add a project, copy this block, paste it at the end of the list (before the last ]),
 * and change the words. The page arranges itself for any number of projects.
 *
	{
		id: 'my-project',
		image: 'images/p-my-project.jpg',
		url: 'https://example.com',
		stack: ['React', 'Python'],
		ja: {
			name: '名前',
			tag: '個人開発',
			role: '担当：フロントエンド開発',
			text: '説明',
			action: 'サイトを見る'
		},
		en: {
			name: 'Name',
			tag: 'Personal project',
			role: 'My role: frontend developer',
			text: 'What it does and why you made it.',
			action: 'Visit the site'
		}
	},
 */
export const projects: Project[] = [
	{
		id: 'wiboard',
		image: 'images/p-wiboard.jpg',
		url: 'https://wiboard.vercel.app/',
		stack: ['React', 'Tailwind CSS', 'Firebase', 'Vite'],
		prize: true,
		ja: {
			name: 'Wiboard',
			tag: '大会 第2位',
			role: '担当：フロントエンド開発',
			text: '見つけたい画像をすぐに検索し、気に入ったものを保存できるビジュアル検索サイトです。ISTADの卒業式コンペティションで第2位を受賞しました。',
			action: 'サイトを見る'
		},
		en: {
			name: 'Wiboard',
			tag: '2nd place',
			role: 'My role: frontend developer',
			text: 'A visual search site where you find images quickly and save the ones you like. It won second place in the ISTAD graduation ceremony competition.',
			action: 'Visit the site'
		}
	},
	{
		id: 'parking',
		image: 'images/p-parking.jpg',
		url: 'https://www.facebook.com/share/v/1DrwesioA4/',
		stack: ['MicroPython', 'IoT'],
		ja: {
			name: 'スマート駐車場',
			tag: '大学の授業（IoT）',
			text: 'MicroPythonで動かす駐車場の模型です。空き状況を画面に表示します。AUPPの授業「ICT 360」でチーム制作しました。',
			action: '動画を見る'
		},
		en: {
			name: 'Smart Parking',
			tag: 'University IoT course',
			text: 'A model car park that runs on MicroPython and shows free spaces on a display. Built as a team for the ICT 360 course at AUPP.',
			action: 'Watch the video'
		}
	},
	{
		id: 'achip',
		image: 'images/p-achip.jpg',
		url: 'https://www.achip.me/',
		stack: [], // TODO: for example ['React', 'TypeScript']
		// Public demo accounts. Never put the admin account here.
		logins: [
			{
				label: { ja: 'デモ：学生', en: 'Demo: student' },
				email: 'livin@aupp.edu.kh',
				password: 'studentstudent'
			},
			{
				label: { ja: 'デモ：職員', en: 'Demo: staff' },
				email: 'staff@aupp.edu.kh',
				password: 'staffstaffstaff'
			}
		],
		ja: {
			name: 'ACHIP',
			tag: 'チーム開発',
			role: '担当：フロントエンド開発',
			text: 'カンボジアの大学向けキャリア支援サービスです。高校生には合う専攻と仕事を提案し、大学生には履歴書から合う求人と必要なスキルを示します。',
			action: 'サイトを見る'
		},
		en: {
			name: 'ACHIP',
			tag: 'Team project',
			role: 'My role: frontend developer',
			text: 'A career guidance service for Cambodian universities. It matches high school students with majors and careers, and shows university students which jobs fit their CV and which skills to learn.',
			action: 'Visit the site'
		}
	},
	{
		id: 'lv-skincare',
		image: 'images/p-lv-skincare.png',
		url: 'https://lv-skincare.chhaysoklivin.workers.dev/',
		stack: ['React', 'Three.js', 'Vite', 'Cloudflare Workers'],
		logins: [
			{
				label: { ja: 'デモ：管理画面', en: 'Demo: admin' },
				email: '/admin',
				password: '12345678'
			}
		],
		ja: {
			name: 'LV-Skincare',
			// ja: {
			// 	name: 'LV-Skincare',
			tag: '個人開発',
			text: '3Dのお店の中を歩くように商品を選べる、スキンケアのネットショップです。会員登録なしで注文でき、QRコードで支払えます。お店の人のための管理画面もあります。',
			action: 'サイトを見る'
		},
		en: {
			name: 'LV-Skincare',
			tag: 'Personal project',
			text: 'An online skincare shop where you walk through a 3D store to choose products. Customers order without an account and pay by QR code, and the owner has a separate admin dashboard.',
			action: 'Visit the site'
		}
	}
];
export const text = {
	ja: {
		about: '自己紹介',
		work: 'プロジェクト',
		skills: 'スキル',
		contact: 'お問い合わせ',
		play: 'ゲームで遊ぶ',
		other: 'English',
		title: ['ようこそ、', 'ポートフォリオへ。'],
		role: '日本で働くソフトウェア開発者を目指す、カンボジアの大学3年生です。',
		cool: 'ちょっと面白いもの、見てみませんか？',
		seeWork: 'プロジェクトを見る',
		hello: 'はじめまして。',
		bio: 'プノンペン・アメリカン大学（AUPP）でコンピュータサイエンスを専攻し、AUPP日本語プログラムの第2期生として、日本語と日本文化を学んでいます。誠実に、努力を続けること。新しいことを早く学び、すぐに活かすこと。それが私の強みです。',
		card: [
			['大学', 'AUPP 3年生'],
			['専攻', 'コンピュータサイエンス'],
			['日本語', '学習中'],
			['目標', '日本で働く']
		],
		skillsHint: 'ちょうちんを押すと、揺れてぶつかります。',
		meet: ['東京で、', 'お会いしましょう。'],
		contactText: 'ご連絡をお待ちしております。アイコンを押すと、それぞれのページが開きます。',
		soon: 'リンクは準備中です。',
		mail: 'メール',
		menu: 'メニュー',
		stack: '使用技術'
	},
	en: {
		about: 'About',
		work: 'Projects',
		skills: 'Skills',
		contact: 'Contact',
		play: 'Play the game',
		other: '日本語',
		title: ['Welcome to', 'my portfolio.'],
		role: 'A third-year university student in Cambodia, working toward a career as a software developer in Japan.',
		cool: 'Do you want to see something cool?',
		seeWork: 'See projects',
		hello: 'Nice to meet you.',
		bio: "I study Computer Science at the American University of Phnom Penh (AUPP). As a member of the second batch of the AUPP Japanese Program, I'm also learning Japanese language and culture. I'm honest and hardworking, and I learn new things quickly and put them to use.",
		card: [
			['University', 'AUPP, 3rd year'],
			['Major', 'Computer Science'],
			['Japanese', 'Studying'],
			['Goal', 'Work in Japan']
		],
		skillsHint: 'Push a lantern and watch them bump into each other.',
		meet: ["Let's meet", 'in Tokyo.'],
		contactText: 'I look forward to hearing from you. Press an icon to open that page.',
		soon: 'This link is coming soon.',
		mail: 'Email',
		menu: 'Menu',
		stack: 'Tech stack'
	}
} satisfies Record<Lang, unknown>;
