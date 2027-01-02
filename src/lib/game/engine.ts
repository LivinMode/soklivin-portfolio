import { projects, skills, type AssetPath, type Lang, type LinkKey } from '#lib/content.ts';
import { atlas, type Sprite } from './atlas.ts';
import { forms, words } from './data.ts';
import { createSound } from './sound.ts';

/**
 * Soklivin Quest: a small side-scrolling game on a canvas.
 * World units are pixels of a 360 x 225 screen, drawn three times larger.
 */
/** left, right, jump, action (A: open a door or a contact sign, or hit what is in front) */
export type Key = 'l' | 'r' | 'j' | 'a';
export interface Hud {
	zone: number;
	skills: number;
	stars: number;
	/** standing at a door or a contact sign */
	door: boolean;
}
export type Dialog =
	| { kind: 'start' }
	| { kind: 'end' }
	| { kind: 'project'; index: number }
	| { kind: 'link'; key: LinkKey };
interface Hooks {
	lang: () => Lang;
	asset: (path: AssetPath) => string;
	onHud: (hud: Hud) => void;
	onDialog: (dialog: Dialog) => void;
}

interface Player {
	x: number;
	y: number;
	vx: number;
	vy: number;
	g: boolean;
	f: number;
	form: string;
	left: number;
	cool: number;
	lab: boolean;
	/** seconds left of a punch */
	hit: number;
}
interface Bug {
	x: number;
	a: number;
	b: number;
	v: number;
	dead: number;
}
interface Chip {
	s: string;
	x: number;
	y: number;
	got: number;
	extra: boolean;
}
interface Star {
	x: number;
	y: number;
	got: boolean;
}
interface Solid {
	x: number;
	y: number;
	w: number;
	h: number;
	k: string;
	gone: boolean;
}
interface Part {
	x: number;
	y: number;
	vx: number;
	vy: number;
	l: number;
	c: string;
}
interface Shot {
	x: number;
	y: number;
	f: number;
	l: number;
	hit?: boolean;
}
interface Boss {
	x: number;
	hp: number;
	v: number;
	hit: number;
	dead: number;
	on: boolean;
}
interface Toast {
	a: string;
	b: string;
	c: string;
	t: number;
}

// ---- the level
const Y = 186,
	END = 6250,
	ZONE = [0, 700, 1540, 3640, 5670],
	BGS = [
		[0, 0],
		[700, 1],
		[1540, 2],
		[3640, 3],
		[4470, 4],
		[5000, 3],
		[5670, 5]
	];
const land: [x: number, width: number][] = [
	[0, 620],
	[664, 1356],
	[2090, 870],
	[3240, 1320],
	[4960, 1540]
];
const planks: [x: number, y: number, width: number][] = [
	[250, 146, 60],
	[340, 116, 60],
	[2320, 126, 50],
	[2395, 84, 54],
	[2475, 42, 54],
	[2990, 160, 46],
	[3074, 150, 46],
	[3158, 160, 46],
	[3286, 154, 36],
	[4588, 160, 46],
	[4670, 150, 46],
	[4752, 160, 46],
	[4834, 150, 46],
	[4910, 162, 36]
];
const spots: Record<string, number> = {
	Python: 1610,
	'C++': 1930,
	Java: 2262,
	HTML: 2560,
	React: 2905,
	MicroPython: 3268,
	IoT: 3560
};
const at = (id: string) => projects.findIndex((q) => q.id === id);
const doors = (
		[
			[3720, 's0', at('wiboard'), 42],
			[4130, 'lab', at('parking'), 93],
			[5050, 'lv', at('lv-skincare'), 74],
			[5290, 's2', at('achip'), 42]
		] as [x: number, sprite: Sprite, project: number, door: number][]
	).filter(([, , n]) => n >= 0),
	// contact signs in Tokyo
	signs: [x: number, key: LinkKey, name: string][] = [
		[5810, 'email', 'Email'],
		[5882, 'github', 'GitHub'],
		[5954, 'linkedin', 'LinkedIn'],
		[6026, 'telegram', 'Telegram'],
		[6098, 'facebook', 'Facebook']
	],
	cards = [760, 890, 1020, 1150, 1280];

export function createGame(canvas: HTMLCanvasElement, hooks: Hooks) {
	const g = canvas.getContext('2d')!;
	canvas.width = 1080;
	canvas.height = 675;
	const img = (name: AssetPath) => {
		const i = new Image();
		i.src = hooks.asset(name);
		return i;
	};
	const sheet = img('game/atlas.png');
	const bg = (['gA', 'gE', 'gF', 'gB', 'gG', 'gC'] as const).map((n) => img(`game/${n}.png`));
	const pics = projects.map((q) => img(q.image));
	const T = () => words[lang];
	let lang = hooks.lang();
	let held = false; // true while the rotate-your-phone screen covers the game
	let running = true,
		raf = 0,
		last = 0;
	let K: Partial<Record<Key, boolean>> = {};
	let p: Player,
		cam: number,
		bugs: Bug[],
		chips: Chip[],
		stars: Star[],
		solids: Solid[],
		parts: Part[],
		shots: Shot[],
		boss: Boss;
	let paused: boolean,
		flash: number,
		toast: Toast | undefined,
		trail: [number, number][],
		shake: number,
		ended: boolean;
	const reset = () => {
		p = {
			x: 40,
			y: 150,
			vx: 0,
			vy: 0,
			g: false,
			f: 1,
			form: 'me',
			left: 0,
			cool: 0,
			lab: false,
			hit: 0
		};
		cam = 0;
		paused = true;
		flash = 0;
		parts = [];
		shots = [];
		trail = [];
		toast = undefined;
		shake = 0;
		ended = false;
		bugs = [
			[440, 380, 600],
			[1370, 1330, 1500],
			[1680, 1660, 1880],
			[1730, 1660, 1880],
			[1780, 1660, 1880],
			[1840, 1660, 1880],
			[2820, 2740, 2890],
			[3600, 3560, 3690],
			[3960, 3850, 4100],
			[4430, 4360, 4540]
		].map(([x, a, b], i) => ({ x, a, b, v: i % 2 ? 26 : -26, dead: 0 }));
		chips = skills
			.map((s) => s.replace('\n', ''))
			.map((s) => ({ s, x: spots[s] || 1500, y: 150, got: 0, extra: false }));
		chips.push({ s: 'IoT', x: 5445, y: 150, got: 0, extra: true });
		solids = [];
		const crate = (x: number, n: number) => {
			for (let i = 0; i < n; i++)
				solids.push({ x, y: Y - 16 * (i + 1), w: 16, h: 16, k: 'c', gone: false });
		};
		crate(2170, 2);
		crate(2186, 1);
		[2640, 2656, 2690].forEach((x) => crate(x, 2));
		crate(4000, 1);
		crate(4016, 2);
		solids.push(
			{ x: 3330, y: 124, w: 170, h: 42, k: 'w', gone: false },
			{ x: 5660, y: -200, w: 12, h: 386, k: 'g', gone: false }
		);
		boss = { x: 5580, hp: 6, v: -34, hit: 0, dead: 0, on: false };
		stars = [];
		const arc = (x: number, y: number, n: number, s = 18, b = 0) => {
			for (let i = 0; i < n; i++)
				stars.push({
					x: x + i * s,
					y: y - Math.sin((i / Math.max(1, n - 1)) * Math.PI) * b,
					got: false
				});
		};
		arc(260, 132, 3);
		arc(350, 102, 3);
		arc(624, 128, 3, 18, 14);
		arc(1960, 170, 4);
		arc(2030, 140, 4, 16, 22);
		arc(2330, 112, 2);
		arc(2404, 70, 2, 22);
		arc(2484, 28, 2, 22);
		arc(2970, 126, 15, 19, 40);
		arc(3350, 178, 8, 19);
		arc(4580, 110, 20, 19, 56);
		arc(5720, 170, 5);
	};
	const sound = createSound();
	const beep: typeof sound.beep = (...a) => sound.beep(...a);
	const tune: typeof sound.tune = (...a) => sound.tune(...a);
	const open = (d: Dialog) => {
		paused = true;
		sound.soft(true);
		hooks.onDialog(d);
	};
	const spr = (n: Sprite, x: number, y: number, flip = false, s = 1) => {
		const [a, b, w, h] = atlas[n];
		g.save();
		g.translate(Math.round(x * 3) / 3, Math.round(y * 3) / 3);
		if (flip) {
			g.translate(w * s, 0);
			g.scale(-1, 1);
		}
		g.drawImage(sheet, a, b, w, h, 0, 0, w * s, h * s);
		g.restore();
	};
	const rect = (c: string, x: number, y: number, w: number, h: number) => {
		g.fillStyle = c;
		g.fillRect(x, y, w, h);
	};
	const text = (s: string, x: number, y: number, c = '#fff', z = 11, max?: number) => {
		g.font = z + 'px DotGothic16,monospace';
		g.fillStyle = c;
		g.fillText(s, x, y, max);
	};
	const puff = (x: number, y: number, c: string | string[], n = 14, v = 90) => {
		for (let i = 0; i < n; i++) {
			const a = Math.random() * 6.3,
				s = v * (0.3 + Math.random());
			parts.push({
				x,
				y,
				vx: Math.cos(a) * s,
				vy: Math.sin(a) * s - 30,
				l: 0.5 + Math.random() * 0.4,
				c: Array.isArray(c) ? c[i % c.length] : c
			});
		}
	};
	const zone = () => ZONE.filter((z) => p.x >= z).length - 1,
		F = () => forms[p.form];
	let shown = '';
	const hud = () => {
		const h: Hud = {
			zone: zone(),
			skills: chips.filter((c) => c.got && !c.extra).length,
			stars: stars.filter((s) => s.got).length,
			door: near() >= 0 || sign() >= 0
		};
		const id = `${h.zone},${h.skills},${h.stars},${h.door}`;
		if (id !== shown) {
			shown = id;
			hooks.onHud(h);
		}
	};
	const morph = (n: string, note = '') => {
		p.form = n;
		p.left = F().t;
		toast = {
			a: `${n === 'me' ? '' : n + ' → '}${F()[lang][0]}`,
			b: note || F()[lang][1],
			c: F().c,
			t: 0
		};
		trail = [];
		puff(p.x, p.y - 16, [F().c, '#fff', '#F5C542'], 34, 150);
		shake = 0.25;
		tune([392, 523, 659, 784, 1047], 0.055);
	};
	const back = () => {
		if (p.form === 'me') return;
		p.form = 'me';
		puff(p.x, p.y - 14, '#fff', 12);
		beep(500, 0.2, 'triangle', 0.05, 200);
	};
	const hurt = (dir: number) => {
		if (flash > 0) return;
		flash = 1.3;
		back();
		p.vy = -160;
		p.vx = dir * 170;
		shake = 0.2;
		beep(180, 0.25, 'sawtooth', 0.05, 70);
	};
	const near = () => (p.g ? doors.findIndex(([x, , , o]) => Math.abs(p.x - x - o) < 18) : -1),
		sign = () => (p.g ? signs.findIndex(([x]) => Math.abs(p.x - x) < 26) : -1);
	const squash = (b: Bug) => {
		b.dead = 0.01;
		puff(b.x, Y - 6, '#9A5BC9', 10);
		beep(300, 0.12, 'square', 0.04, 900);
	};
	const hitBoss = () => {
		if (boss.hit > 0 || boss.dead) return;
		boss.hp--;
		boss.hit = 0.45;
		shake = 0.15;
		puff(boss.x, Y - 28, ['#9A5BC9', '#F5C542'], 16, 120);
		beep(220, 0.15, 'sawtooth', 0.05, 500);
		if (boss.hp <= 0) {
			boss.dead = 0.01;
			sound.play('walk');
			solids
				.filter((s) => s.k === 'g')
				.forEach((s) => {
					s.gone = true;
				});
			toast = { a: T().beat, b: '', c: '#2F8A62', t: 0 };
			puff(boss.x, Y - 28, ['#9A5BC9', '#F5C542', '#fff', '#E4412B'], 70, 230);
			tune([523, 659, 784, 1047, 1319], 0.09);
			shake = 0.6;
		}
	};
	/** A button: open what you stand at, or punch what is in front. */
	const act = () => {
		const d = near(),
			s = sign();
		if (d >= 0) {
			tune([523, 784]);
			open({ kind: 'project', index: doors[d][2] });
		} else if (s >= 0) {
			tune([659, 988]);
			open({ kind: 'link', key: signs[s][1] });
		} else if (p.hit <= 0) {
			p.hit = 0.26;
			beep(240, 0.1, 'sawtooth', 0.04, 110);
			const a = p.f > 0 ? p.x : p.x - 36,
				b = a + 36;
			for (const c of solids)
				if (
					!c.gone &&
					c.k === 'c' &&
					c.x < b &&
					c.x + 16 > a &&
					c.y < p.y + 2 &&
					c.y + 16 > p.y - 44
				) {
					c.gone = true;
					puff(c.x + 8, c.y + 8, ['#B9793F', '#E0A25C'], 10);
					beep(150, 0.12, 'sawtooth', 0.06, 60);
				}
			for (const q of bugs) if (!q.dead && q.x + 12 > a && q.x - 12 < b && p.y > Y - 34) squash(q);
			if (boss.on && !boss.dead && (boss.x - p.x) * p.f > 0 && Math.abs(boss.x - p.x) < 72)
				hitBoss();
		}
	};
	function step(dt: number) {
		const f = F(),
			W2 = 7;
		if (p.left > 0 && (p.left -= dt) <= 0) back();
		p.hit -= dt;
		if (K.a) {
			K.a = false;
			act();
			if (paused) return;
		}
		p.vx += ((K.r ? f.v : 0) - (K.l ? f.v : 0) - p.vx) * Math.min(1, dt * 11);
		if (K.l) p.f = -1;
		if (K.r) p.f = 1;
		if (f.fly && K.j) {
			p.vy = Math.max(-125, p.vy - 900 * dt);
			if (Math.random() < 0.7)
				parts.push({
					x: p.x + (Math.random() * 10 - 5),
					y: p.y,
					vx: Math.random() * 20 - 10,
					vy: 90,
					l: 0.3,
					c: Math.random() < 0.5 ? '#7DF9FF' : '#F5C542'
				});
		} else if (K.j && p.g && !f.fly) {
			p.vy = -f.j;
			p.g = false;
			beep(f.j > 350 ? 260 : 340, 0.14, 'square', 0.03, f.j > 350 ? 900 : 620);
		}
		if (!K.j && p.vy < -100 && !f.fly) p.vy = -100;
		p.vy = Math.min(f.glide && K.j ? 42 : f.fly && !p.g ? 130 : 340, p.vy + 640 * dt);
		const oy = p.y;
		let nx = Math.max(8, Math.min(END, p.x + p.vx * dt));
		const live = (s: Solid) => !s.gone,
			top = (h: number) => p.y - h;
		for (const s of solids.filter(live))
			if (nx + W2 > s.x && nx - W2 < s.x + s.w && p.y > s.y + 1 && top(f.h) < s.y + s.h) {
				if (s.k === 'c' && f.brk) {
					s.gone = true;
					puff(s.x + 8, s.y + 8, ['#B9793F', '#E0A25C'], 10);
					beep(150, 0.1, 'sawtooth', 0.04, 60);
				} else if (p.x < s.x + s.w / 2) {
					nx = Math.min(nx, s.x - W2);
					p.vx = 0;
				} else {
					nx = Math.max(nx, s.x + s.w + W2);
					p.vx = 0;
				}
			}
		p.x = nx;
		p.y += p.vy * dt;
		p.g = false;
		const on1 = (x: number, w: number, y: number) => {
			if (p.vy >= 0 && p.x + W2 > x && p.x - W2 < x + w && oy <= y + 2.5 && p.y >= y) {
				p.y = y;
				p.vy = 0;
				p.g = true;
			}
		};
		land.forEach(([x, w]) => on1(x, w, Y));
		planks.forEach(([x, y, w]) => on1(x, w, y));
		solids.filter(live).forEach((s) => {
			on1(s.x, s.w, s.y);
			if (
				p.vy < 0 &&
				p.x + W2 > s.x &&
				p.x - W2 < s.x + s.w &&
				top(f.h) < s.y + s.h &&
				oy - f.h >= s.y + s.h - 3
			) {
				p.y = s.y + s.h + f.h;
				p.vy = 20;
			}
		});
		if (p.y < 36) {
			p.y = 36;
			p.vy = Math.max(0, p.vy);
		}
		// a normal-sized body can't fit in the tunnel: when the mini power ends inside, stay mini
		if (
			p.form === 'me' &&
			solids.some(
				(s) =>
					live(s) &&
					s.k === 'w' &&
					p.x + W2 > s.x &&
					p.x - W2 < s.x + s.w &&
					p.y > s.y + s.h &&
					p.y - 30 < s.y + s.h
			)
		) {
			p.form = 'MicroPython';
			p.left = 1;
		}
		if (p.y > 250) {
			const s = land.filter((l) => l[0] < p.x).pop() ?? land[0];
			p.x = Math.max(s[0] + 12, s[0] + s[1] - 70);
			p.y = 100;
			p.vx = p.vy = 0;
			flash = 1.3;
			back();
			beep(300, 0.4, 'triangle', 0.06, 60);
		}
		trail.unshift([p.x, p.y]);
		trail.length = Math.min(trail.length, 60);
		bugs.forEach((b) => {
			if (b.dead) {
				b.dead += dt;
				return;
			}
			b.x += b.v * dt;
			if (b.x < b.a || b.x > b.b) {
				b.v *= -1;
				b.x = Math.max(b.a, Math.min(b.b, b.x));
			}
			if (Math.abs(p.x - b.x) < 16 && p.y > Y - 13 && p.y < Y + 3) {
				if (f.smash) squash(b);
				else if (p.vy > 30) {
					squash(b);
					p.vy = -200;
				} else hurt(Math.sign(p.x - b.x) || -1);
			}
		});
		if (!boss.on && p.x > 5430) {
			boss.on = true;
			sound.play('boss');
			toast = { a: T().boss, b: '', c: '#7A3FA8', t: 0 };
			tune([196, 185, 175, 165], 0.14);
		}
		if (boss.dead) boss.dead += dt;
		else if (boss.on) {
			boss.hit -= dt;
			boss.x += boss.v * (boss.hp < 4 ? 1.6 : 1) * dt;
			if (boss.x < 5505 || boss.x > 5585) {
				boss.v *= -1;
				boss.x = Math.max(5505, Math.min(5585, boss.x));
			}
			const c = chips[chips.length - 1];
			if (c.got > 1 && p.form === 'me') c.got = 0; // the robot power comes back until the boss is fixed

			if (Math.abs(p.x - boss.x) < 40 && p.y > Y - 50) {
				if (p.vy > 30 && oy < Y - 34) {
					hitBoss();
					p.vy = -270;
				} else if (f.smash) {
					hitBoss();
					p.vx = -190;
					p.vy = -120;
				} else hurt(p.x < boss.x ? -1 : 1);
			}
		}
		if (f.shoot && (p.cool = p.cool - dt) <= 0) {
			p.cool = 0.42;
			shots.push({ x: p.x + p.f * 12, y: p.y - 14, f: p.f, l: 1 });
			beep(1100, 0.06, 'sine', 0.02, 1500);
		}
		shots = shots.filter((s) => (s.l -= dt) > 0 && !s.hit);
		shots.forEach((s) => {
			s.x += s.f * 260 * dt;
			bugs.forEach((b) => {
				if (!b.dead && Math.abs(b.x - s.x) < 13 && s.y > Y - 26) {
					squash(b);
					s.hit = true;
				}
			});
			if (boss.on && !boss.dead && Math.abs(boss.x - s.x) < 36 && s.y > Y - 60) {
				hitBoss();
				s.hit = true;
			}
		});
		flash -= dt;
		shake = Math.max(0, shake - dt);
		if (toast && (toast.t += dt) > 2.8) toast = undefined;
		parts = parts.filter((q) => (q.l -= dt) > 0);
		parts.forEach((q) => {
			q.x += q.vx * dt;
			q.y += q.vy * dt;
			q.vy += 240 * dt;
		});
		chips.forEach((c) => {
			if (!c.got && Math.abs(p.x - c.x) < 24 && Math.abs(p.y - 14 - c.y) < 62) {
				c.got = 0.01;
				morph(c.s);
			}
			if (c.got) c.got += dt;
		});
		stars.forEach((s) => {
			if (!s.got && Math.abs(p.x - s.x) < 14 && p.y - f.h - 4 < s.y && p.y + 4 > s.y) {
				s.got = true;
				beep(880, 0.07, 'square', 0.025, 1320);
				puff(s.x, s.y, '#F5C542', 5, 50);
			}
		});
		if (!p.lab && p.x > 4262) {
			p.lab = true;
			morph('IoT', T().lab);
		}
		if (!boss.on || boss.dead) sound.play(zone() === 2 ? 'code' : 'walk');
		if (p.x > 6205 && !ended) {
			ended = true;
			tune([523, 659, 784, 1047, 784, 1047], 0.11);
			open({ kind: 'end' });
		}
		hud();
	}
	function hero(t: number) {
		if (flash > 0 && Math.floor(t * 14) % 2) return;
		const { x, y, form } = p,
			fl = p.f < 0,
			run = Math.abs(p.vx) > 14,
			stepN = Math.floor(t * 9) % 2;
		const body = !p.g ? 'h2' : run && stepN ? 'h1' : 'h0',
			end = p.left > 0 && p.left < 2 && Math.floor(t * 10) % 2;
		if (end) g.globalAlpha = 0.55;
		if (form === 'me') spr(body, x - 11.5, y - 32, fl);
		else if (form === 'Python') {
			for (let i = 44; i > 1; i -= 2) {
				const q = trail[Math.min(i, trail.length - 1)] || [x, y],
					still = run ? 0 : i * 0.55 * -p.f,
					w = Math.max(1.6, 6.5 - i * 0.1),
					yy = q[1] - 6 + Math.sin(t * 11 - i * 0.45) * 1.8;
				g.fillStyle = i % 8 < 4 ? '#2F6FB5' : '#F5C542';
				g.beginPath();
				g.arc(q[0] + still, yy, w, 0, 7);
				g.fill();
			}
			if (Math.floor(t * 4) % 2) {
				rect('#E4412B', x + p.f * 11 - 2, y - 6, 5, 1.3);
			}
			spr('hd', x - 11.5, y - 21, fl);
		} else if (form === 'C++') {
			spr('hd', x - 14, y - 32, fl, 0.82);
			spr('car', x - 25, y - 26 + (run ? stepN * 0.6 : 0), fl);
			if (run)
				for (let i = 0; i < 3; i++)
					rect('#ffffff90', x - p.f * (34 + i * 9 + ((t * 90) % 9)) - 4, y - 18 + i * 6, 9, 1.2);
		} else if (form === 'Java') {
			spr('hd', x - 11.5, y - 40, fl);
			spr('mug', x - 14, y - 24, fl);
			g.strokeStyle = '#ffffffb0';
			g.lineWidth = 1.2;
			for (let i = 0; i < 3; i++) {
				g.beginPath();
				for (let k = 0; k < 9; k++)
					g.lineTo(x - 8 + i * 8 + Math.sin(t * 5 + k * 0.8 + i) * 2, y - 42 - k * 1.6);
				g.stroke();
			}
		} else if (form === 'HTML') {
			spr('gol', x - 14.5, y - 18, fl);
			spr('hd', x - 13, y - 37 + (run ? stepN : 0), fl, 1.1);
		} else if (form === 'React') {
			spr(body, x - 11.5, y - 32, fl);
			g.lineWidth = 1.3;
			for (let i = 0; i < 3; i++) {
				g.save();
				g.translate(x, y - 17);
				g.rotate((i * Math.PI) / 3 + t * 0.6);
				g.strokeStyle = '#61DAFBcc';
				g.beginPath();
				g.ellipse(0, 0, 25, 9, 0, 0, 7);
				g.stroke();
				const a = t * 6 + i * 2;
				g.fillStyle = '#fff';
				g.beginPath();
				g.arc(Math.cos(a) * 25, Math.sin(a) * 9, 2.4, 0, 7);
				g.fill();
				g.restore();
			}
		} else if (form === 'MicroPython') {
			spr(body, x - 5.5, y - 15, fl, 0.48);
			rect('#7DF9D0', x - 0.5, y - 19, 1, 4);
			rect(stepN ? '#fff' : '#2F8A62', x - 1.5, y - 21, 3, 3);
		} else if (form === 'IoT') {
			g.save();
			g.translate(x, y - 16);
			if (!p.g) g.rotate(p.vx / 700);
			spr('kab', -12.5, -16);
			g.restore();
			if (!p.g) {
				rect('#7DF9FF', x - 6, y, 3, 4 + Math.random() * 6);
				rect('#7DF9FF', x + 3, y, 3, 4 + Math.random() * 6);
			}
		}
		g.globalAlpha = 1;
		if (p.hit > 0) {
			// fist and impact
			const r = Math.sin((p.hit / 0.26) * Math.PI) * 14,
				hx = x + p.f * (9 + r),
				hy = y - Math.min(15, F().h / 2);
			rect('#14204A', Math.min(x + p.f * 6, hx), hy - 2, Math.abs(hx - x - p.f * 6), 4);
			rect('#FFD9B8', hx - 3.5, hy - 3.5, 7, 7);
			g.strokeStyle = '#FFF0B0';
			g.lineWidth = 2;
			g.beginPath();
			g.arc(hx, hy, 10, p.f > 0 ? -0.9 : Math.PI - 0.9, p.f > 0 ? 0.9 : Math.PI + 0.9);
			g.stroke();
		}
		if (p.left > 0) {
			rect('#0008', x - 14, y - F().h - 16, 28, 3);
			rect(F().c, x - 14, y - F().h - 16, (28 * p.left) / F().t, 3);
		}
	}
	function paint(t: number) {
		cam += (Math.max(0, Math.min(END - 345, p.x - 140)) - cam) * 0.13;
		const sh = shake > 0 ? Math.sin(t * 70) * shake * 9 : 0;
		g.setTransform(3, 0, 0, 3, 0, 0);
		g.imageSmoothingEnabled = false;
		const i = BGS.findLastIndex((b) => cam + 180 >= b[0]);
		g.globalAlpha = 1;
		g.drawImage(bg[BGS[i][1]], 0, 0, 360, 225);
		const nx = BGS[i + 1];
		if (nx && cam + 180 > nx[0] - 110) {
			g.globalAlpha = (cam + 180 - nx[0] + 110) / 110;
			g.drawImage(bg[nx[1]], 0, 0, 360, 225);
			g.globalAlpha = 1;
		}
		g.save();
		g.translate(-Math.round(cam * 3) / 3 + sh, sh * 0.5);
		const see = (x: number, w = 0) => x + w > cam - 20 && x < cam + 380;
		g.textAlign = 'center';
		g.textBaseline = 'middle';
		for (let x = Math.floor(cam / 24) * 24 - 24; x < cam + 390; x += 24) {
			rect('#2A5E9C', x, Y + 14, 24, 40);
			const o = Math.sin(t * 2) * 2;
			(
				[
					['#9CC8E8', 11],
					['#2A5E9C', 7],
					['#9CC8E8', 3]
				] as const
			).forEach(([c, r]) => {
				g.fillStyle = c;
				g.beginPath();
				g.arc(x + 12 + o, Y + 17, r, Math.PI, 0);
				g.fill();
			});
		}
		// intro
		if (see(100, 260)) {
			rect('#D8392B', 112, 96, 7, 90);
			rect('#D8392B', 221, 96, 7, 90);
			rect('#14204A', 104, 80, 132, 5);
			rect('#F5B52E', 108, 85, 124, 21);
			text(T().arch, 170, 96, '#14204A', 15);
			spr('rem', 480, Y - 28);
		}
		// about me: sign boards
		cards.forEach((x, n) => {
			if (!see(x, 110)) return;
			const [a, b] = T().card[n];
			rect('#6E4222', x + 14, 142, 4, 44);
			rect('#6E4222', x + 90, 142, 4, 44);
			rect('#14204A', x, 98, 108, 48);
			rect('#FFFDF6', x + 3, 101, 102, 42);
			rect('#D8392B', x + 3, 101, 102, 14);
			text(a, x + 54, 108.5, '#fff', 10);
			text(b, x + 54, 129.5, '#14204A', 11, 96);
		});
		// projects
		doors.forEach(([x, s, n]) => {
			if (!see(x, 130)) return;
			const h = atlas[s][3],
				w = atlas[s][2];
			spr(s, x, Y - h + 1);
			text(
				projects[n][lang].name,
				x + w / 2,
				Y - h + (s === 'lab' ? 23 : 24),
				s === 'lab' ? '#7DF9FF' : '#14204A',
				11,
				w - 24
			);
		});
		[
			[3830, at('wiboard')],
			[5168, at('lv-skincare')],
			[5390, at('achip')]
		].forEach(([x, n]) => {
			if (n < 0 || !see(x, 90)) return;
			rect('#23283F', x + 38, 130, 5, 56);
			rect('#F5B52E', x - 3, 80, 90, 53);
			g.imageSmoothingEnabled = true;
			g.drawImage(pics[n], x, 83, 84, 47);
			g.imageSmoothingEnabled = false;
		});
		if (see(4250, 260)) {
			const open = p.x > 4235 ? Math.min(1, (p.x - 4235) / 30) : 0;
			rect('#fff', 4262, Y - 34, 5, 34);
			g.save();
			g.translate(4264, Y - 30);
			g.rotate(-open * 1.35);
			for (let k = 0; k < 6; k++) rect(k % 2 ? '#fff' : '#E4412B', k * 8, -2, 8, 4);
			g.restore();
			rect('#0B1030', 4270, 104, 66, 24);
			text(`P ${lang === 'ja' ? '空き' : 'FREE'}: 1`, 4303, 116, '#7DF9D0', 11);
			rect('#23283F', 4300, 128, 4, 58);
			spr('c1', 4320, Y - 19);
			spr('c2', 4400, Y - 19);
		}
		// Tokyo
		[5740, 5850, 6040, 6140].forEach((x) => {
			if (see(x, 50)) spr('sak', x, Y - 57);
		});
		if (see(5690, 60)) spr('tor', 5686, Y - 69);
		if (see(6165, 95)) spr('of', 6165, Y - 121);
		signs.forEach(([x, , n], k) => {
			if (!see(x - 30, 60)) return;
			const on = sign() === k,
				y = 128 + (on ? Math.sin(t * 8) * 1.5 : 0);
			rect('#6E4222', x - 2, y + 18, 4, Y - y - 18);
			rect(on ? '#F5B52E' : '#D8392B', x - 31, y, 62, 22);
			g.strokeStyle = on ? '#14204A' : '#fff';
			g.lineWidth = 1.3;
			g.strokeRect(x - 29, y + 2, 58, 18);
			text(n, x, y + 11.5, on ? '#14204A' : '#fff', 11);
		});
		land.forEach(([x, w]) => {
			const a0 = Math.max(x, Math.floor((cam - 20) / 18) * 18),
				a1 = Math.min(x + w, cam + 380);
			if (a1 <= a0) return;
			const z = Math.max(0, ZONE.filter((q) => a0 + 170 >= q).length - 1),
				[a, b, d] = [
					['#F1DDB4', '#C9785A', '#9A5240'],
					['#8ED07A', '#B98A5E', '#8E6442'],
					['#3FD0B0', '#12404E', '#0A2B36'],
					['#C9D5E8', '#6A78AE', '#4A568C'],
					['#E8E3DA', '#A9A4B4', '#827C92']
				][z];
			rect(b, a0, Y, a1 - a0, 45);
			rect(a, a0, Y, a1 - a0, 5);
			rect(d, a0, Y + 5, a1 - a0, 1);
			for (let r = 0; r < 4; r++) {
				rect(d, a0, Y + 14 + r * 9, a1 - a0, 1);
				for (let q = Math.ceil(a0 / 18) * 18 + (r % 2) * 9; q < a1; q += 18)
					rect(d, q, Y + 6 + r * 9, 1, 8);
			}
		});
		planks.forEach(([x, y, w]) => {
			if (!see(x, w)) return;
			const c = x > 1540 && x < 3640;
			rect(c ? '#1D7A78' : '#B9793F', x, y, w, 6);
			rect(c ? '#7DF9D0' : '#E0A25C', x, y, w, 2);
			rect(c ? '#0A2B36' : '#6E4222', x, y + 6, w, 1);
		});
		solids.forEach((s) => {
			if (s.gone || !see(s.x, s.w)) return;
			if (s.k === 'c') {
				rect('#6E4222', s.x, s.y, 16, 16);
				rect('#C98A4A', s.x + 1, s.y + 1, 14, 14);
				rect('#8A5528', s.x + 3, s.y + 3, 10, 10);
				rect('#C98A4A', s.x + 5, s.y + 5, 6, 6);
			} else if (s.k === 'w') {
				rect('#0A2B36', s.x, s.y, s.w, s.h);
				rect('#1D7A78', s.x, s.y, s.w, 3);
				for (let q = 6; q < s.w - 8; q += 14) {
					rect(Math.sin(t * 3 + q) > 0.3 ? '#7DF9D0' : '#16616A', s.x + q, s.y + 10, 7, 3);
					rect('#16616A', s.x + q, s.y + 20, 7, 3);
					rect('#16616A', s.x + q, s.y + 30, 7, 3);
				}
			} else
				for (let k = 14; k < 28; k++)
					rect(k % 2 ? '#7A3FA8' : '#C08AE8', s.x + Math.sin(t * 8 + k), s.y + k * 14, 12, 14);
		});
		stars.forEach((s, n) => {
			if (s.got || !see(s.x)) return;
			const w = Math.abs(Math.cos(t * 3 + n * 0.4)) * 4 + 1;
			rect('#A8690C', s.x - w - 0.7, s.y - 5.7, w * 2 + 1.4, 11.4);
			rect('#F5C542', s.x - w, s.y - 5, w * 2, 10);
			rect('#FFF0B0', s.x - w * 0.4, s.y - 3, w * 0.8, 6);
		});
		chips.forEach((q, n) => {
			if (q.got || !see(q.x - 40, 80)) return;
			g.font = '11px DotGothic16,monospace';
			const w = g.measureText(q.s).width + 14,
				y = q.y - 9 + Math.sin(t * 3 + n) * 2.5,
				c = forms[q.s].c;
			g.globalAlpha = 0.25 + 0.15 * Math.sin(t * 5);
			g.fillStyle = '#fff';
			g.beginPath();
			g.arc(q.x, y + 9, Math.min(26, w * 0.62), 0, 7);
			g.fill();
			g.globalAlpha = 1;
			rect('#14131F', q.x - w / 2 + 3, y - 3, w - 6, 24);
			rect(c, q.x - w / 2, y, w, 18);
			rect('#ffffff50', q.x - w / 2, y + 1, w, 2);
			text(q.s, q.x, y + 10, '#fff');
		});
		bugs.forEach((b) => {
			if (b.dead > 0.4 || !see(b.x - 12, 24)) return;
			if (b.dead) g.drawImage(sheet, ...atlas.bug, b.x - 12, Y - 5, 24, 5);
			else spr('bug', b.x - 12, Y - 13, b.v > 0);
		});
		if (boss.dead < 0.5 && see(boss.x - 40, 80)) {
			if (boss.hit > 0 && Math.floor(t * 20) % 2) g.globalAlpha = 0.4;
			spr('boss', boss.x - 39, Y - 56 + Math.abs(Math.sin(t * 5)) * -3, boss.v > 0);
			g.globalAlpha = 1;
			if (boss.on && !boss.dead) {
				rect('#0009', boss.x - 30, Y - 76, 60, 5);
				rect('#E4412B', boss.x - 29, Y - 75, (58 * boss.hp) / 6, 3);
			}
		}
		shots.forEach((s) => {
			g.strokeStyle = '#7DF9FF';
			g.lineWidth = 1.6;
			for (let k = 0; k < 3; k++) {
				g.beginPath();
				g.arc(
					s.x - s.f * 6,
					s.y,
					4 + k * 4,
					s.f > 0 ? -0.7 : Math.PI - 0.7,
					s.f > 0 ? 0.7 : Math.PI + 0.7
				);
				g.stroke();
			}
		});
		if (near() >= 0 || sign() >= 0) {
			const y = sign() >= 0 ? 104 : p.y - F().h - 39;
			rect('#fff', p.x - 28, y, 56, 18);
			rect('#14204A', p.x - 27, y + 1, 54, 16);
			text(sign() >= 0 ? T().see : T().door, p.x, y + 9.5);
		}
		hero(t);
		parts.forEach((q) => {
			g.globalAlpha = Math.min(1, q.l * 3);
			rect(q.c, q.x - 1.5, q.y - 1.5, 3, 3);
		});
		g.globalAlpha = 1;
		g.restore();
		if (toast) {
			const k = Math.min(1, toast.t * 5) * Math.min(1, (2.8 - toast.t) * 4),
				h = toast.b ? 34 : 24;
			g.textAlign = 'center';
			g.textBaseline = 'middle';
			g.globalAlpha = Math.max(0, k);
			const o = (k - 1) * h; // slides down from the top, so the ground stays visible
			rect(toast.c, 0, o, 360, h);
			rect('#fff', 0, o + h - 2, 360, 1);
			text(toast.a, 180, o + 11.5, '#fff', 14, 340);
			if (toast.b) text(toast.b, 180, o + 24.5, '#fff', 10, 340);
			g.globalAlpha = 1;
		}
	}
	const loop = (ms: number) => {
		if (!running) return;
		raf = requestAnimationFrame(loop);
		let dt = Math.min(0.05, (ms - last) / 1000);
		last = ms;
		if (!paused && !held) for (; dt > 0; dt -= 1 / 60) step(Math.min(dt, 1 / 60));
		paint(ms / 1000);
	};

	const keys: Record<string, Key> = {
		ArrowLeft: 'l',
		ArrowRight: 'r',
		ArrowUp: 'j',
		KeyW: 'j',
		Space: 'j',
		KeyA: 'a',
		KeyX: 'a',
		Enter: 'a'
	};
	const down = (e: KeyboardEvent) => {
		const k = keys[e.code];
		if (paused || held || !k) return;
		e.preventDefault();
		if (k !== 'a' || !e.repeat) K[k] = true;
	};
	const up = (e: KeyboardEvent) => {
		const k = keys[e.code];
		if (k && k !== 'a') K[k] = false;
	};
	const hide = () => (document.hidden ? sound.sleep() : sound.wake());
	document.addEventListener('visibilitychange', hide);
	addEventListener('keydown', down);
	addEventListener('keyup', up);

	reset();
	hud();
	open({ kind: 'start' });
	void Promise.allSettled([sheet, ...bg, ...pics].map((i) => i.decode())).then(() => {
		last = performance.now();
		raf = requestAnimationFrame(loop);
	});

	return {
		resume() {
			paused = false;
			K = {};
			sound.wake();
			sound.soft(false);
		},
		restart() {
			reset();
			this.resume();
		},
		press(key: Key, on: boolean) {
			if (on) sound.wake();
			if (key !== 'a' || on) K[key] = on && !paused;
		},
		setMute(value: boolean) {
			sound.setMute(value);
		},
		setLang(value: Lang) {
			lang = value;
			toast = undefined;
		},
		/** Stop while the rotate-your-phone screen is showing. */
		hold(value: boolean) {
			held = value;
			K = {};
		},
		destroy() {
			running = false;
			cancelAnimationFrame(raf);
			removeEventListener('keydown', down);
			removeEventListener('keyup', up);
			document.removeEventListener('visibilitychange', hide);
			sound.destroy();
		}
	};
}
