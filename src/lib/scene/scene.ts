import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { Reflector } from 'three/addons/objects/Reflector.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';

import { skills, type AssetPath, type Lang } from '#lib/content.ts';
import { makeKom } from './kom.ts';

interface Options {
	asset: (path: AssetPath) => string;
	/** Japanese shows paper lanterns, English shows Khmer star lanterns */
	lang: () => Lang;
	/** true while the game covers the page: the scene then rests */
	isPaused: () => boolean;
	onProgress: (percent: number) => void;
}
interface Lantern {
	g: THREE.Group;
	/** everything at the end of the rope */
	bodies: THREE.Group;
	ja: THREE.Group;
	en: THREE.Group;
	rope: THREE.Mesh;
	/** rope length on a wide screen */
	base: number;
	len: number;
	a: number;
	v: number;
	tw: number;
	tv: number;
	i: number;
	x: number;
	y: number;
	R: number;
}
type Vec11 = number[];
type Mood = [
	top: THREE.Color,
	mid: THREE.Color,
	low: THREE.Color,
	horizon: THREE.Color,
	stars: number,
	water: THREE.Color,
	fog: THREE.Color
];

/** Draws the 3D world behind the page and moves it as the visitor scrolls. */
export async function startScene(canvas: HTMLCanvasElement, options: Options) {
	const $ = (selector: string) => document.querySelector<HTMLElement>(selector)!;
	const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
	const stop = new AbortController();
	// the lantern names are painted onto textures, so their font has to be ready first
	await Promise.race([
		document.fonts.load('80px "Dela Gothic One"', 'PythonC+JavaHTMLRectMiIo'),
		new Promise((done) => setTimeout(done, 3000))
	]);

	const phone = innerWidth < 760;
	const R = new THREE.WebGLRenderer({
		canvas,
		antialias: phone,
		powerPreference: 'high-performance'
	});
	R.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.6 : 1.5));
	R.toneMapping = THREE.ACESFilmicToneMapping;
	R.toneMappingExposure = 1.12;
	const S = new THREE.Scene(),
		cam = new THREE.PerspectiveCamera(30, 1, 0.1, 400);
	cam.layers.enable(1);
	S.add(cam);
	S.environment = new THREE.PMREMGenerator(R).fromScene(new RoomEnvironment(), 0.04).texture;
	S.environmentIntensity = 0.32;
	const fog = new THREE.Fog('#C4567A', 30, 170);
	S.fog = fog;
	// things fixed to the camera (character, lanterns); layer 1 keeps them out of the water's mirror
	const front = new THREE.Group();
	front.position.z = -2.4;
	front.scale.setScalar(0.2);
	cam.add(front);
	const lamp = (c: string, i: number, x: number, y: number, z: number) => {
		const l = new THREE.DirectionalLight(c, i);
		l.position.set(x, y, z);
		S.add(l, l.target);
		return l;
	};
	const key = lamp('#FFB070', 1.75, -14, 9, 12),
		cool = lamp('#7C8CFF', 0.85, 12, 7, 6),
		back = lamp('#FF6A3A', 2.4, 4, 5, -20);

	// ---- sky: gradient, thin sunset clouds, stars
	const C = (c: string) => new THREE.Color(c),
		sky = {
			top: { value: C('#0B1036') },
			mid: { value: C('#4A2F7C') },
			low: { value: C('#D4506E') },
			hor: { value: C('#FFB566') },
			star: { value: 0.6 },
			t: { value: 0 }
		};
	const noise = `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+1.),f.x),f.y);}float fb(vec2 p){return ns(p)*.5+ns(p*2.1)*.27+ns(p*4.3)*.15+ns(p*8.7)*.08;}`;
	const dome = new THREE.Mesh(
		new THREE.SphereGeometry(180, 48, 32),
		new THREE.ShaderMaterial({
			side: THREE.BackSide,
			depthWrite: false,
			fog: false,
			uniforms: sky,
			vertexShader:
				'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
			fragmentShader:
				noise +
				`uniform vec3 top,mid,low,hor;uniform float star,t;varying vec3 d;void main(){vec3 n=normalize(d);float h=max(n.y,0.),a=atan(n.x,-n.z);
      vec3 c=mix(hor,low,smoothstep(0.,.10,h));c=mix(c,mid,smoothstep(.07,.24,h));c=mix(c,top,smoothstep(.2,.55,h));
      float k=fb(vec2(a*5.+t*.012,h*34.));k=smoothstep(.52,.80,k)*smoothstep(.015,.06,h)*(1.-smoothstep(.16,.34,h));c=mix(c,mix(hor,low,.35)*1.12,k*.62);
      vec2 g=vec2(a*70.,h*95.),q=floor(g);float r=h2(q);vec2 o=fract(g)-.5;float s=step(.972,r)*smoothstep(.16,.0,length(o))*smoothstep(.12,.4,h);c+=s*star*(.6+.4*sin(t*2.+r*90.));
      gl_FragColor=vec4(c,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
		})
	);
	S.add(dome);

	// ---- mirror water with ripples
	const water = new Reflector(new THREE.PlaneGeometry(360, 360), {
		textureWidth: phone ? 512 : 1024,
		textureHeight: phone ? 512 : 1024,
		clipBias: 0.003,
		multisample: 0,
		shader: {
			uniforms: {
				color: { value: null },
				tDiffuse: { value: null },
				textureMatrix: { value: null },
				t: { value: 0 },
				deep: { value: C('#0A1030') },
				far: { value: C('#C4567A') }
			},
			vertexShader:
				'uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
			fragmentShader:
				noise +
				`uniform sampler2D tDiffuse;uniform vec3 deep,far;uniform float t;varying vec4 u;varying vec3 w;void main(){float D=distance(cameraPosition,w);
      vec2 p=w.xz;float a=ns(p*vec2(1.1,2.6)+t*vec2(.25,.5)),b=ns(p*vec2(2.7,6.)-t*vec2(.3,.7)),c=ns(p*vec2(.35,.9)+t*.15);float n=(a-.5)+(b-.5)*.6;
      vec4 q=u;q.x+=n*.045*u.w*(6./(6.+D*.25));q.y+=(n*.05+(c-.5)*.05)*u.w*(6./(6.+D*.25));
      vec3 v=normalize(cameraPosition-w);float f=mix(.94,.38,pow(clamp(v.y,0.,1.),.7));vec3 r=texture2DProj(tDiffuse,q).rgb;
      vec3 o=mix(deep,r,f);o+=r*smoothstep(.62,.86,a*.6+b*.5)*.25;o=mix(o,far,smoothstep(60.,170.,D)*.75);gl_FragColor=vec4(o,1.);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      }`
		}
	});
	water.rotation.x = -Math.PI / 2;
	S.add(water);
	const uniforms = (water.material as THREE.ShaderMaterial).uniforms;
	const uTime = uniforms.t as THREE.IUniform<number>,
		uDeep = uniforms.deep as THREE.IUniform<THREE.Color>,
		uFar = uniforms.far as THREE.IUniform<THREE.Color>;

	// ---- floating lanterns: Cambodia's Water Festival and Japan's toro nagashi
	const FN = phone ? 26 : 54,
		paper = new THREE.CylinderGeometry(0.15, 0.12, 0.32, 6, 4),
		body0 = new THREE.InstancedMesh(paper, new THREE.MeshBasicMaterial({ vertexColors: true }), FN),
		raft = new THREE.InstancedMesh(
			new THREE.BoxGeometry(0.36, 0.05, 0.36),
			new THREE.MeshStandardMaterial({ color: '#3A2418' }),
			FN
		),
		F: { x: number; z: number; r: number; s: number }[] = [];
	for (let i = 0; i < FN; i++) {
		const s = i % 2 ? 1 : -1;
		F.push({
			x: s * (2.4 + Math.pow(Math.random(), 0.8) * 15),
			z: -1 - Math.random() * 20,
			r: Math.random() * 6,
			s: 0.7 + Math.random() * 0.6
		});
	}
	{
		const c: number[] = [],
			y = paper.attributes.position;
		for (let i = 0; i < y.count; i++) {
			const k = y.getY(i) / 0.32 + 0.5,
				q = C('#FFB03A')
					.multiplyScalar(1.7)
					.lerp(C('#D8301A').multiplyScalar(0.75), Math.pow(k, 0.8));
			c.push(q.r, q.g, q.b);
		}
		paper.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
	}
	body0.frustumCulled = raft.frustumCulled = false;
	S.add(body0, raft);

	// ---- petals
	const ps = new THREE.Shape();
	ps.moveTo(0, -0.5);
	ps.bezierCurveTo(-0.5, -0.1, -0.42, 0.45, -0.1, 0.5);
	ps.lineTo(0, 0.38);
	ps.lineTo(0.1, 0.5);
	ps.bezierCurveTo(0.42, 0.45, 0.5, -0.1, 0, -0.5);
	const PN = phone ? 24 : 46,
		fall = new THREE.InstancedMesh(
			new THREE.ShapeGeometry(ps, 6),
			new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
			PN
		),
		P: { x: number; y: number; z: number; s: number; v: number; r: number }[] = [];
	fall.layers.set(1);
	fall.frustumCulled = false;
	for (let i = 0; i < PN; i++) {
		P.push({
			x: Math.random() * 16 - 8,
			y: Math.random() * 9,
			z: Math.random() * 5 - 3,
			s: 0.06 + Math.random() * 0.08,
			v: 0.25 + Math.random() * 0.35,
			r: Math.random() * 6
		});
		fall.setColorAt(i, C(['#F59DB8', '#FBC3D2', '#FFE7A8'][i % 3]));
	}
	front.add(fall);

	// ---- skill lanterns
	const lan = new THREE.Group(),
		L: Lantern[] = [];
	front.add(lan);
	const lcol = ['#D8392B', '#EADFC6', '#E2992A'],
		black = new THREE.MeshStandardMaterial({ color: '#17131F', roughness: 0.5 }),
		goldM = new THREE.MeshStandardMaterial({ color: '#E9B040', roughness: 0.55 });
	skills.forEach((s, i) => {
		const c = document.createElement('canvas');
		c.width = 1024;
		c.height = 512;
		const x = c.getContext('2d')!,
			base = lcol[i % 3];
		x.fillStyle = base;
		x.fillRect(0, 0, 1024, 512);
		const gr = x.createLinearGradient(0, 0, 0, 512);
		gr.addColorStop(0, '#0006');
		gr.addColorStop(0.35, '#0000');
		gr.addColorStop(0.7, '#ffd98a40');
		gr.addColorStop(1, '#0005');
		x.fillStyle = gr;
		x.fillRect(0, 0, 1024, 512);
		x.fillStyle = 'rgba(40,10,0,.20)';
		for (let y = 0; y < 512; y += 32) x.fillRect(0, y, 1024, 4);
		x.fillStyle = i % 3 === 1 ? '#B8261A' : i % 3 === 2 ? '#2A1606' : '#FFF3DC';
		x.textAlign = 'center';
		x.textBaseline = 'middle';
		const W2 = s.split('\n');
		let px = 118;
		do x.font = `${(px -= 2)}px "Dela Gothic One",sans-serif`;
		while (Math.max(...W2.map((q) => x.measureText(q).width)) > 262);
		[256, 768].forEach((a) =>
			W2.forEach((q, n) => x.fillText(q, a, 262 + (n - (W2.length - 1) / 2) * px * 1.15))
		);
		const t = new THREE.CanvasTexture(c);
		t.colorSpace = THREE.SRGBColorSpace;
		t.anisotropy = 8;
		const pts: THREE.Vector2[] = [];
		for (let a = 0; a <= 44; a++) {
			const u = (a / 44) * 2 - 1;
			pts.push(
				new THREE.Vector2(
					0.3 +
						0.42 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.6)), 0.5) +
						0.012 * Math.abs(Math.sin((a * Math.PI) / 2.75)),
					u * 0.72
				)
			);
		}
		const g = new THREE.Group(),
			len = [2.0, 1.3, 2.3, 1.5, 2.1, 1.35, 1.95][i % 7];
		const b = new THREE.Mesh(
			new THREE.LatheGeometry(pts, 48),
			new THREE.MeshStandardMaterial({
				map: t,
				emissiveMap: t,
				emissive: '#FFD9A8',
				emissiveIntensity: 0.55,
				roughness: 0.85
			})
		);
		b.rotation.y = Math.PI / 2;
		const cap = (y: number) => {
			const m = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.13, 32), black);
			m.position.y = y;
			return m;
		};
		const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, len + 6, 6), black);
		const knot = new THREE.Mesh(new THREE.SphereGeometry(0.065, 12, 10), goldM),
			tas = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.075, 0.34, 10), goldM);
		knot.position.y = -0.86;
		tas.position.y = -1.06;
		const ja = new THREE.Group(),
			en = makeKom(s, i),
			bodies = new THREE.Group();
		ja.add(b, cap(0.74), cap(-0.74), knot, tas);
		bodies.add(ja, en);
		g.add(bodies, rope);
		lan.add(g);
		L.push({
			g,
			bodies,
			ja,
			en,
			rope,
			base: len + 0.8,
			len: len + 0.8,
			a: 0,
			v: 0,
			tw: 0,
			tv: 0,
			i,
			x: 0,
			y: 0,
			R: 1
		});
	});
	lan.traverse((o) => o.layers.set(1));

	// Lantern physics: each lantern is a pendulum; round bodies push each other apart and trade speed.
	function swing(dt: number, t: number) {
		const s = L[0].g.scale.x,
			rad = 0.735 * s;
		for (let n = 0; n < 4; n++) {
			const h = dt / 4;
			L.forEach((l) => {
				const len = l.len * s;
				l.v +=
					((-9.8 / len) * 0.55 * Math.sin(l.a) -
						l.v * 0.55 +
						Math.sin(t * 0.8 + l.i * 1.7) * 0.035) *
					h;
				l.v = Math.max(-2.1, Math.min(2.1, l.v));
				l.a += l.v * h;
				l.tv += (-l.tw * 14 - l.tv * 2.4) * h;
				l.tw += l.tv * h;
				l.x = l.g.position.x + Math.sin(l.a) * len;
				l.y = l.g.position.y - Math.cos(l.a) * len;
				l.R = len;
			});
			for (let k = 0; k < 3; k++)
				for (let i = 0; i < L.length; i++)
					for (let j = i + 1; j < L.length; j++) {
						const A = L[i],
							B = L[j];
						let dx = B.x - A.x,
							dy = (B.y - A.y) * 0.93;
						const d = Math.hypot(dx, dy) || 1e-4;
						if (d >= rad * 2) continue;
						dx /= d;
						dy /= d;
						// how far each can move along the contact line (it can only swing around its rope)
						const ta = Math.cos(A.a) * dx + Math.sin(A.a) * dy,
							tb = Math.cos(B.a) * dx + Math.sin(B.a) * dy,
							m = ta * ta + tb * tb;
						if (m < 0.02) continue;
						const pen = rad * 2 - d;
						A.a -= (pen * ta) / m / A.R;
						B.a += (pen * tb) / m / B.R;
						const rel = B.v * B.R * tb - A.v * A.R * ta;
						if (rel < 0) {
							const J = (-(1 + 0.55) * rel) / m;
							A.v -= (J * ta) / A.R;
							B.v += (J * tb) / B.R;
							if (k === 0) {
								A.tv -= J * 0.5;
								B.tv += J * 0.5;
							}
						}
						for (const l of [A, B]) {
							l.x = l.g.position.x + Math.sin(l.a) * l.R;
							l.y = l.g.position.y - Math.cos(l.a) * l.R;
						}
					}
		}
		L.forEach((l) => {
			l.g.rotation.z = l.a;
			l.tw = Math.max(-0.3, Math.min(0.3, l.tw));
			l.bodies.rotation.y = l.tw - Math.atan(l.x / 12) * 0.8;
		});
	}

	// ---- models
	const me = new THREE.Group(),
		angkor = new THREE.Group(),
		japan = new THREE.Group(),
		fuji = new THREE.Group();
	front.add(me);
	S.add(angkor, japan, fuji);
	let head: THREE.Object3D, body: THREE.Object3D, down: THREE.Object3D, greet: THREE.Object3D;
	let eyes: THREE.Object3D[] = [],
		ready = false,
		got = 0;
	const loader = new GLTFLoader();
	const one = async (
		name: 'me' | 'angkor' | 'japan' | 'fuji',
		use: (scene: THREE.Group) => void
	) => {
		try {
			use((await loader.loadAsync(options.asset(`models/${name}.glb`))).scene);
		} catch (error) {
			console.warn(`Could not load ${name}`, error);
		}
		options.onProgress(Math.round((++got / 4) * 100));
	};
	// weathered sandstone: block courses, stains and lichen drawn from the position on the temple
	const stone = (m: THREE.Material) => {
		m.onBeforeCompile = (h) => {
			h.vertexShader = h.vertexShader
				.replace('#include <common>', '#include <common>\nvarying vec3 sp;')
				.replace('#include <begin_vertex>', '#include <begin_vertex>\nsp=position;');
			h.fragmentShader = h.fragmentShader
				.replace('#include <common>', '#include <common>\nvarying vec3 sp;' + noise)
				.replace(
					'#include <color_fragment>',
					`#include <color_fragment>
      float co=smoothstep(.0,.10,abs(fract(sp.y*7.)-.5)*2.-.06),n1=ns(vec2(sp.x+sp.z,sp.y)*3.),n2=ns(vec2(sp.x-sp.z*.7,sp.y*.35)*9.),bl=h2(floor(vec2((sp.x+sp.z)*4.+floor(sp.y*7.)*.5,sp.y*7.)));
      diffuseColor.rgb*=(.62+.55*n1)*(.80+.30*n2)*(.90+.18*bl)*mix(.72,1.,co);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.24,.20),smoothstep(.62,.9,n2)*.28);`
				);
		};
	};
	const meshes = (
		root: THREE.Object3D,
		each: (mesh: THREE.Mesh, material: THREE.MeshStandardMaterial) => void
	) =>
		root.traverse((o) => {
			if (o instanceof THREE.Mesh)
				each(o as THREE.Mesh, (o as THREE.Mesh).material as THREE.MeshStandardMaterial);
		});
	/** Lit windows and doors. */
	const glow = (root: THREE.Object3D, strength: number) =>
		meshes(root, (_, m) => {
			if (m.emissiveIntensity > 1) {
				m.emissiveIntensity = strength;
				m.emissive.set('#FF9A3A');
				m.color.set('#000');
			}
		});
	const part = (root: THREE.Object3D, name: string) => {
		const o = root.getObjectByName(name);
		if (!o) throw new Error(`${name} is missing`);
		return o;
	};
	const loaded = Promise.all([
		one('me', (s) => {
			me.add(s);
			s.traverse((o) => o.layers.set(1));
			meshes(s, (o, m) => {
				o.frustumCulled = false;
				if (m.emissiveIntensity > 1) m.emissiveIntensity = 0.75;
			});
			head = part(s, 'Head');
			body = part(s, 'Body');
			down = part(s, 'ArmsDown');
			greet = part(s, 'ArmsGreet');
			eyes = [part(s, 'EyeL'), part(s, 'EyeR')];
			ready = true;
		}),
		one('angkor', (s) => {
			glow(s, 1.5);
			meshes(s, (o, m) => {
				if (/^stone/.test(m.name + o.name)) stone(m);
			});
			angkor.add(s);
		}),
		one('japan', (s) => {
			glow(s, 1.7);
			japan.add(s);
		}),
		one('fuji', (s) => {
			meshes(s, (_, m) => {
				m.emissive = C('#2A2F66');
				m.emissiveIntensity = 0.5;
			});
			fuji.add(s);
		})
	]);

	// ---- glow
	let comp: EffectComposer | undefined;
	if (!phone) {
		comp = new EffectComposer(
			R,
			new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })
		);
		comp.addPass(new RenderPass(S, cam));
		comp.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.38, 0.6, 1.15));
		comp.addPass(new OutputPass());
	}

	// ---- story: one row per section, blended while scrolling
	let W = 0,
		H = 0,
		tall = false;
	let K: Vec11[], hw: number;
	const size = () => {
		// the canvas is 100lvh high, so it stays still when a phone hides its address bar
		const nw = canvas.clientWidth,
			nh = canvas.clientHeight;
		if (nw === W && nh === H) return;
		W = nw;
		H = nh;
		tall = W / H < 0.85;
		R.setSize(W, H, false);
		if (comp) {
			comp.setPixelRatio(R.getPixelRatio());
			comp.setSize(W, H);
		}
		cam.aspect = W / H;
		cam.updateProjectionMatrix();
		hw = (3.215 * W) / H;
		//      me x, y, scale, turn | lanterns | camera x y z | look x y z
		K = tall
			? [
					[0, -1.58, 0.66, 0, 9, 0, 2, 15, 0, 3.4, -20],
					[0, -0.25, 0.8, 0, 9, -2.2, 2, 6, -3, -1, -20],
					[0, -9, 0.7, 0, 9, 0, 7, 8, 0, 4, -26],
					[0, -9, 0.7, 0, 0, 1, 3, 8, 1, 7, -24],
					[0, -3.12, 0.7, 0, 9, 2.2, 1.9, 9, 3, 4.4, -20]
				]
			: [
					[0, -2.55, 1.06, 0, 6, 0, 1.9, 14, 0, 2.9, -20],
					[-hw * 0.56, -2.6, 1.16, 0.3, 6, -6.5, 2.1, 5, -9.4, 3.8, -24],
					[-hw * 0.6, -9, 1, 0.3, 6, 0, 7.5, 9, 0, 3, -26],
					[0, -9, 1, 0, 0, 1.5, 3.2, 7, 0.4, 7.6, -24],
					[hw * 0.5, -2.6, 1.14, -0.26, 6, 6.4, 1.9, 5, 10.3, 3.6, -22]
				];
		if (tall) {
			angkor.position.set(-3.3, 0, -16);
			angkor.scale.set(0.36, 0.44, 0.36);
			japan.position.set(2.5, 0, -13);
			japan.scale.setScalar(0.46);
			fuji.position.set(7.5, -0.2, -80);
			fuji.scale.setScalar(1.35);
		} else {
			const q = Math.min(1.25, W / H / 1.6);
			angkor.position.set(-9.9 * q, 0, -24);
			angkor.scale.set(0.86, 1.04, 0.86);
			japan.position.set(7.9 * q, 0, -22);
			japan.scale.setScalar(0.98);
			fuji.position.set(18.5 * q, -0.3, -78);
			fuji.scale.setScalar(2.1);
		}
		angkor.rotation.y = 0.34;
		japan.rotation.y = -0.16;
		const n = L.length,
			gap = tall ? hw * 0.62 : Math.min(1.75, (hw * 2) / (n + 0.55)),
			sc = tall ? Math.min(0.62, hw * 0.335) : Math.min(1, gap / 1.62);
		L.forEach((l) => {
			l.g.scale.setScalar(sc);
			if (tall) {
				// two rows on a phone: three short ropes, then the rest on long ropes between them
				const top = l.i < 3,
					rest = Math.max(1, n - 3),
					step = Math.min(gap * 0.5, (hw * 1.5) / rest);
				l.g.position.set(top ? (l.i - 1) * gap : (l.i - 3 - (rest - 1) / 2) * step, 3.0, 0);
				l.len = top ? [2.2, 1.7, 2.4][l.i] : [6.4, 5.6, 6.6, 5.8][(l.i - 3) % 4];
			} else {
				l.g.position.set((l.i - (n - 1) / 2) * gap, 3.0, 0);
				l.len = l.base;
			}
			const len = l.len - 0.8;
			l.bodies.position.y = -l.len;
			l.rope.scale.y = (len + 6) / (l.base - 0.8 + 6);
			l.rope.position.y = -len / 2 + 3;
		});
	};
	const moods = (
		[
			// top, mid, low, horizon, stars, water, fog
			['#0A1038', '#4C2F80', '#D9506C', '#FFB765', 0.7, '#0A1030', '#B9557F'],
			['#0A1038', '#532E7A', '#E05A62', '#FFC070', 0.6, '#0C1030', '#C05E78'],
			['#040614', '#0E1540', '#2A2A66', '#6A4A86', 1, '#050716', '#2A2A5E'],
			['#040720', '#101C58', '#2E3A8A', '#7C5AA8', 1.3, '#060A22', '#34387E'],
			['#0C1A4C', '#3E4BA0', '#E0708E', '#FFC98A', 0.8, '#0A1234', '#9A6AA0']
		] as const
	).map((m) => m.map((v) => (typeof v === 'string' ? C(v) : v)) as unknown as Mood);
	addEventListener('resize', size, { signal: stop.signal });
	size();

	const veil = $('#veil'),
		byobu = $('#byobu');
	const secs = ['#top', '#about', '#work', '#skills', '#contact'].map($),
		ptr = { x: 0, y: 0, vx: 0 };
	addEventListener(
		'pointermove',
		(e) => {
			const nx = (e.clientX / W) * 2 - 1,
				ny = 1 - (e.clientY / H) * 2,
				d = nx - ptr.x;
			ptr.x = nx;
			ptr.y = ny;
			const wx = nx * hw,
				wy = ny * 3.215 - lan.position.y;
			L.forEach((l) => {
				if (Math.hypot(wx - l.x, wy - l.y) < 0.85 * l.g.scale.x) {
					l.v += Math.max(-0.5, Math.min(0.5, d * 14));
					l.tv += Math.max(-1, Math.min(1, d * 20));
				}
			});
		},
		{ passive: true, signal: stop.signal }
	);
	addEventListener(
		'pointerdown',
		(e) => {
			const wx = ((e.clientX / W) * 2 - 1) * hw,
				wy = (1 - (e.clientY / H) * 2) * 3.215 - lan.position.y;
			L.forEach((l) => {
				if (Math.hypot(wx - l.x, wy - l.y) < 0.9 * l.g.scale.x) l.v += (wx < l.x ? 1 : -1) * 1.8;
			});
		},
		{ signal: stop.signal }
	);
	// changing the language swaps the lanterns one after another
	let shownLang = options.lang(),
		swap = 1e3;
	function dress(dt: number) {
		if (options.lang() !== shownLang) {
			shownLang = options.lang();
			swap = calm ? 1e3 : 0;
		}
		swap += dt;
		L.forEach((l) => {
			const k = Math.max(0, Math.min(1, swap * 2.4 - l.i * 0.16)),
				en = (shownLang === 'en') === k >= 0.5;
			l.ja.visible = !en;
			l.en.visible = en;
			l.bodies.scale.setScalar(Math.max(0.02, Math.abs(1 - 2 * k)));
		});
	}
	let bow = 0;
	const ease = (t: number) => t * t * (3 - 2 * t),
		cur: Vec11 = [],
		O = new THREE.Object3D(),
		look = new THREE.Vector3();
	let raf = 0,
		last = 0,
		hx = 0,
		hy = 0,
		px = 0,
		py = 0;

	function frame(ms: number) {
		raf = requestAnimationFrame(frame);
		if (document.hidden || options.isPaused()) {
			last = ms;
			return;
		}
		const t = calm ? 0 : ms / 1000,
			dt = Math.min(0.05, (ms - last) / 1000);
		last = ms;
		const mid = scrollY + H / 2,
			box = secs.map((s) => s.offsetTop + s.offsetHeight);
		let i = 0,
			f = 0;
		for (; i < 4; i++) {
			const a = box[i] - H * 0.42,
				b = box[i] + H * 0.42;
			if (mid < a) break;
			if (mid < b) {
				f = ease((mid - a) / (b - a));
				break;
			}
		}
		const A = K[i],
			B = K[Math.min(4, i + 1)];
		for (let q = 0; q < 11; q++) {
			const v = A[q] + (B[q] - A[q]) * f;
			cur[q] = cur[q] === undefined || calm ? v : cur[q] + (v - cur[q]) * Math.min(1, dt * 7);
		}
		const pos = i + f,
			w = (n: number) => Math.max(0, 1 - Math.abs(pos - n)),
			[mx, my, sc, turn, ly, cx, cy, cz, tx, ty, tz] = cur;
		veil.style.opacity = String(w(2) * 0.55);
		byobu.style.setProperty(
			'--f',
			calm
				? '0'
				: Math.max(0, Math.min(1, 1 - (mid - secs[2].offsetTop - H * 0.1) / (H * 0.62))).toFixed(3)
		);

		const m0 = moods[i],
			m1 = moods[Math.min(4, i + 1)],
			mix = (u: THREE.Color, k: 0 | 1 | 2 | 3 | 5 | 6) => u.copy(m0[k]).lerp(m1[k], f);
		mix(sky.top.value, 0);
		mix(sky.mid.value, 1);
		mix(sky.low.value, 2);
		mix(sky.hor.value, 3);
		sky.star.value = m0[4] + (m1[4] - m0[4]) * f;
		sky.t.value = t;
		uTime.value = t;
		mix(uDeep.value, 5);
		mix(uFar.value, 6);
		fog.color.copy(uFar.value);
		const dark = Math.min(1, w(2) + w(3));
		key.intensity = 2.0 - dark * 1.4;
		back.intensity = 2.4 - dark * 1.5;
		cool.intensity = 0.85 - dark * 0.1;
		px += (ptr.x - px) * 0.04;
		py += (ptr.y - py) * 0.04;
		cam.position.set(
			cx + px * 0.7 + Math.sin(t * 0.25) * 0.12,
			cy + py * 0.25 + Math.sin(t * 0.4) * 0.04,
			cz
		);
		look.set(tx + px * 0.3, ty, tz);
		cam.lookAt(look);
		dome.position.copy(cam.position).setY(0);
		F.forEach((l, n) => {
			const z = ((((l.z + t * 0.1 + 21) % 21) + 21) % 21) - 21.5,
				x = l.x + Math.sin(t * 0.2 + l.r) * 0.4,
				y = Math.sin(t * 1.1 + l.r) * 0.025;
			O.position.set(x, 0.2 * l.s + y, z);
			O.rotation.set(Math.sin(t + l.r) * 0.05, l.r + t * 0.08, Math.cos(t * 0.9 + l.r) * 0.05);
			O.scale.setScalar(l.s);
			O.updateMatrix();
			body0.setMatrixAt(n, O.matrix);
			O.position.y = 0.03 + y;
			O.updateMatrix();
			raft.setMatrixAt(n, O.matrix);
		});
		body0.instanceMatrix.needsUpdate = raft.instanceMatrix.needsUpdate = true;
		P.forEach((p, n) => {
			const y = ((((p.y - t * p.v) % 9) + 9) % 9) - 4.5;
			O.position.set(p.x + Math.sin(t * 0.6 + p.r) * 0.6, y, p.z);
			O.rotation.set(t * 0.7 + p.r, t * 0.5 + p.r * 2, p.r);
			O.scale.setScalar(p.s * (1 - w(2) * 0.999));
			O.updateMatrix();
			fall.setMatrixAt(n, O.matrix);
		});
		fall.instanceMatrix.needsUpdate = true;
		dress(dt);
		lan.position.y = ly;
		lan.visible = pos > 1.9 && pos < 4;
		if (lan.visible || L[0].x === 0) swing(calm ? 0 : dt, t);

		let x = mx,
			y = my,
			big = sc,
			end = pos >= 3;
		me.visible = pos < 1.98 || pos > 3.02;
		if (tall) {
			// On a phone he belongs to the first and last sections and scrolls with them,
			// so the words never slide over his face.
			const unit = 6.43 / H,
				s0 = secs[0],
				s4 = secs[4],
				toEnd = s4.offsetTop + s4.offsetHeight - scrollY;
			end = scrollY > s0.offsetHeight + H * 0.2;
			const row = end ? K[4] : K[0];
			x = row[0];
			big = row[2];
			y = row[1] + (end ? H - toEnd : scrollY + (H - s0.offsetHeight) / 2) * unit;
			me.visible = end ? toEnd < H * 2 : scrollY < H * 1.3;
		}
		me.position.set(x, y + Math.sin(t * 1.5) * 0.02, 0);
		me.scale.setScalar(big);
		if (ready) {
			hx += (ptr.x - mx / hw - hx) * 0.08;
			hy += (ptr.y - 0.1 - hy) * 0.08;
			down.visible = !end;
			greet.visible = end;
			if (w(4) > 0.9 && !calm && t % 9 < dt) bow = 1;
			bow = Math.max(0, bow - dt * 0.5);
			const b = Math.sin(bow * Math.PI);
			me.rotation.set(b * 0.3, turn + hx * 0.1, 0);
			head.rotation.set(-hy * 0.26 + b * 0.35, hx * 0.5, -hx * 0.05);
			body.scale.y = 1 + Math.sin(t * 1.5) * 0.006;
			eyes.forEach((e) => e.position.set(hx * 0.035, hy * 0.03, 0));
		}
		if (comp) comp.render();
		else R.render(S, cam);
	}
	raf = requestAnimationFrame(frame);
	await loaded;

	return {
		/** Ojigi and sampeah: he bows with his palms together. */
		bow() {
			bow = 1;
		},
		destroy() {
			cancelAnimationFrame(raf);
			stop.abort();
			R.dispose();
		}
	};
}
