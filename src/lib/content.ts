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
	github: '', // TODO: 'https://github.com/YOUR-USERNAME'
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
	image: AssetPath;
	url: string;
	prize?: boolean;
	logins?: Login[];
	ja: ProjectText;
	en: ProjectText;
}

export const projects: Project[] = [
	{
		image: 'images/p-wiboard.jpg',
		url: 'https://wiboard.vercel.app/',
		prize: true,
		ja: {
			name: 'Wiboard',
			tag: '大会 第2位',
			text: '見つけたい画像をすぐに検索し、気に入ったものを保存できるビジュアル検索サイトです。ISTADの卒業式コンペティションで第2位を受賞しました。',
			action: 'サイトを見る'
		},
		en: {
			name: 'Wiboard',
			tag: '2nd place',
			text: 'A visual search site where you find images quickly and save the ones you like. It won second place in the ISTAD graduation ceremony competition.',
			action: 'Visit the site'
		}
	},
	{
		image: 'images/p-parking.jpg',
		url: 'https://www.facebook.com/share/v/1DrwesioA4/',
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
		image: 'images/p-achip.jpg',
		url: 'https://www.achip.me/',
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
		mail: 'メール'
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
		mail: 'Email'
	}
} satisfies Record<Lang, unknown>;
