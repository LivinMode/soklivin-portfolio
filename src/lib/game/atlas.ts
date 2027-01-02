/** Where each sprite is inside static/game/atlas.png: [x, y, width, height]. */
export type Rect = [x: number, y: number, width: number, height: number];

export const atlas = {
	s0: [0, 0, 84, 108],
	s2: [85, 0, 84, 104],
	of: [170, 0, 92, 122],
	tor: [263, 0, 60, 70],
	sak: [324, 0, 50, 58],
	rem: [375, 0, 66, 30],
	bug: [442, 0, 24, 14],
	h0: [467, 0, 23, 33],
	h1: [0, 123, 23, 32],
	h2: [24, 123, 23, 32],
	hd: [48, 123, 23, 20],
	kab: [72, 123, 25, 33],
	gol: [98, 123, 29, 19],
	car: [128, 123, 50, 27],
	mug: [179, 123, 32, 24],
	boss: [212, 123, 78, 57],
	lab: [291, 123, 120, 96],
	c1: [412, 123, 39, 20],
	c2: [452, 123, 39, 20],
	lv: [0, 221, 96, 104]
} satisfies Record<string, Rect>;

export type Sprite = keyof typeof atlas;
