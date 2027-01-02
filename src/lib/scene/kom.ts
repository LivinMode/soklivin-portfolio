import * as THREE from 'three';

/** Colours of the star points: pink, gold and violet cloth. */
const cloth = [
	['#F0609F', '#B8336F'],
	['#FFC14A', '#DD8420'],
	['#A06BE0', '#6B3FB0']
];
const gold = new THREE.MeshStandardMaterial({
	color: '#F2C25E',
	emissive: '#B8701E',
	emissiveIntensity: 0.6,
	roughness: 0.5
});

const TIP = 0.7,
	VALLEY = 0.34,
	CAP = 0.2;
/** Point n of the star outline: even points are tips, odd points are valleys. */
const corner = (n: number, r: number) => {
	const a = Math.PI / 2 - (n * Math.PI) / 5;
	return [Math.cos(a) * r, Math.sin(a) * r] as const;
};

/** A star with a raised middle, like the bamboo frame of a real kom. */
function starShape() {
	const at: number[] = [];
	for (const side of [1, -1])
		for (let n = 0; n < 10; n++) {
			const edge = (k: number) => [...corner(k, k % 2 ? VALLEY : TIP), 0.03 * side],
				cap = (k: number) => [...corner(k, k % 2 ? CAP : CAP * 1.15), 0.2 * side],
				A = edge(n),
				B = edge(n + 1),
				C = cap(n),
				D = cap(n + 1),
				M = [0, 0, 0.22 * side];
			for (const tri of [
				[A, C, B],
				[B, C, D],
				[C, M, D]
			])
				at.push(...(side > 0 ? tri : tri.reverse()).flat());
		}
	const shape = new THREE.BufferGeometry();
	shape.setAttribute('position', new THREE.Float32BufferAttribute(at, 3));
	const uv: number[] = [];
	for (let i = 0; i < at.length; i += 3) uv.push(at[i] / 1.5 + 0.5, at[i + 1] / 1.5 + 0.5);
	shape.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	shape.computeVertexNormals();
	return shape;
}

const picture = (width: number, height: number, draw: (x: CanvasRenderingContext2D) => void) => {
	const c = document.createElement('canvas');
	c.width = width;
	c.height = height;
	draw(c.getContext('2d')!);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
};

function clothPicture([light, dark]: string[]) {
	return picture(512, 512, (x) => {
		const to = ([a, b]: readonly [number, number]) =>
			[(a / 1.5 + 0.5) * 512, (0.5 - b / 1.5) * 512] as const;
		for (let n = 0; n < 10; n++) {
			x.fillStyle = n % 2 ? dark : light;
			x.beginPath();
			x.moveTo(256, 256);
			x.lineTo(...to(corner(n, n % 2 ? VALLEY : TIP)));
			x.lineTo(...to(corner(n + 1, n % 2 ? TIP : VALLEY)));
			x.fill();
		}
		// lattice of golden threads
		x.strokeStyle = '#FFE6A070';
		x.lineWidth = 1.6;
		for (let i = -512; i < 1024; i += 15) {
			x.beginPath();
			x.moveTo(i, 0);
			x.lineTo(i + 300, 512);
			x.moveTo(i, 0);
			x.lineTo(i - 300, 512);
			x.stroke();
		}
		// candle light in the middle
		const g = x.createRadialGradient(256, 256, 10, 256, 256, 170);
		g.addColorStop(0, '#FFF6D8');
		g.addColorStop(0.35, '#FFD98AC0');
		g.addColorStop(1, '#FFD98A00');
		x.fillStyle = g;
		x.fillRect(0, 0, 512, 512);
		// bamboo frame
		x.strokeStyle = '#FFE3A0';
		x.lineWidth = 9;
		x.lineJoin = 'round';
		x.beginPath();
		for (let n = 0; n <= 10; n++) x.lineTo(...to(corner(n, n % 2 ? VALLEY : TIP)));
		x.stroke();
	});
}

/** The name board across the star. */
function board(name: string) {
	const lines = name.split('\n'),
		h = lines.length > 1 ? 0.5 : 0.34,
		w = 1.2,
		t = picture(768, Math.round((768 * h) / w), (x) => {
			const H = x.canvas.height;
			x.fillStyle = '#F0BE5E';
			x.fillRect(0, 0, 768, H);
			x.fillStyle = '#5A1030';
			x.fillRect(14, 14, 740, H - 28);
			x.fillStyle = '#FFF3DC';
			x.textAlign = 'center';
			x.textBaseline = 'middle';
			let px = lines.length > 1 ? 140 : 168;
			do x.font = `${(px -= 2)}px "Dela Gothic One",sans-serif`;
			while (Math.max(...lines.map((q) => x.measureText(q).width)) > 650);
			lines.forEach((q, n) =>
				x.fillText(q, 384, H / 2 + 4 + (n - (lines.length - 1) / 2) * px * 1.02)
			);
		});
	const face = new THREE.MeshStandardMaterial({
			map: t,
			emissiveMap: t,
			emissive: '#FFFFFF',
			emissiveIntensity: 0.5,
			roughness: 0.8
		}),
		m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.05), [gold, gold, gold, gold, face, face]);
	m.position.z = 0.25;
	return m;
}

const shape = starShape();
const ring = new THREE.TorusGeometry(0.74, 0.022, 10, 64);
const tail = new THREE.CylinderGeometry(0.028, 0.028, 0.1, 8);

/** Khmer star lantern (kom) with a skill name, hanging from its centre line. */
export function makeKom(name: string, index: number) {
	const g = new THREE.Group(),
		t = clothPicture(cloth[index % cloth.length]),
		pinkPaper = new THREE.MeshStandardMaterial({
			color: cloth[index % cloth.length][0],
			emissive: cloth[index % cloth.length][1],
			emissiveIntensity: 0.5
		});
	g.add(
		new THREE.Mesh(
			shape,
			new THREE.MeshStandardMaterial({
				map: t,
				emissiveMap: t,
				emissive: '#FFFFFF',
				emissiveIntensity: 0.55,
				roughness: 0.8
			})
		),
		new THREE.Mesh(ring, gold),
		board(name)
	);
	// paper tails: one from the bottom and one from each lower point
	for (const [x, y, n, lean] of [
		[0, -0.8, 5, 0],
		[-0.44, -0.66, 6, -0.04],
		[0.44, -0.66, 6, 0.04]
	])
		for (let k = 0; k < n; k++) {
			const bead = new THREE.Mesh(tail, k % 2 ? gold : pinkPaper);
			bead.position.set(x + lean * k * 0.5, y - k * 0.1, 0);
			g.add(bead);
		}
	return g;
}
