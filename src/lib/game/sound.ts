/** All the sound of the game is made here with code: short effects and an original chiptune. */

type Song = { bpm: number; lead: number[]; bass: number[]; drum: string };

// notes are semitones above A2 (110 Hz); 0 is a rest; one step is an eighth note
const songs: Record<'walk' | 'code' | 'boss', Song> = {
	// bright pentatonic tune, shared by Khmer and Japanese folk music
	walk: {
		bpm: 138,
		lead: [
			27, 0, 29, 32, 0, 29, 27, 24, 22, 0, 24, 27, 0, 24, 22, 0, 20, 0, 22, 24, 0, 27, 29, 27, 24,
			0, 22, 20, 22, 0, 0, 0, 27, 0, 29, 32, 0, 34, 32, 29, 27, 0, 29, 27, 24, 0, 22, 24, 27, 27, 0,
			24, 22, 0, 20, 22, 20, 0, 0, 20, 20, 0, 0, 0
		],
		bass: [8, 0, 15, 0, 5, 0, 12, 0, 10, 0, 17, 0, 3, 0, 10, 0],
		drum: 'k.h.s.h.k.hks.h.'
	},
	code: {
		bpm: 150,
		lead: [
			24, 27, 24, 31, 0, 29, 27, 0, 24, 27, 24, 34, 0, 31, 29, 0, 22, 26, 22, 29, 0, 27, 26, 0, 22,
			24, 26, 27, 29, 0, 31, 0
		],
		bass: [12, 0, 12, 24, 0, 12, 0, 12, 10, 0, 10, 22, 0, 10, 0, 10],
		drum: 'k.h.s.hhk.k.s.h.'
	},
	boss: {
		bpm: 168,
		lead: [
			24, 0, 25, 24, 0, 31, 30, 0, 24, 0, 25, 24, 0, 22, 23, 0, 24, 0, 25, 24, 0, 34, 31, 0, 30, 31,
			30, 27, 25, 0, 24, 0
		],
		bass: [12, 12, 0, 12, 12, 0, 13, 0, 12, 12, 0, 12, 10, 0, 11, 0],
		drum: 'k.hks.h.kkh.s.hs'
	}
};
export type SongName = keyof typeof songs;

export function createSound() {
	let ac: AudioContext | undefined, master: GainNode, music: GainNode, noise: AudioBuffer;
	let mute = false,
		song: SongName = 'walk',
		step = 0,
		next = 0,
		timer = 0;

	const note = (
		at: number,
		f: number,
		d: number,
		type: OscillatorType,
		v: number,
		to = 0,
		out: AudioNode = master
	) => {
		if (!ac) return;
		const o = ac.createOscillator(),
			a = ac.createGain();
		o.type = type;
		o.frequency.setValueAtTime(f, at);
		if (to) o.frequency.exponentialRampToValueAtTime(to, at + d);
		a.gain.setValueAtTime(v, at);
		a.gain.exponentialRampToValueAtTime(0.0001, at + d);
		o.connect(a).connect(out);
		o.start(at);
		o.stop(at + d);
	};
	const hit = (at: number, d: number, v: number, low: number) => {
		if (!ac) return;
		const s = ac.createBufferSource(),
			f = ac.createBiquadFilter(),
			a = ac.createGain();
		s.buffer = noise;
		f.type = 'highpass';
		f.frequency.value = low;
		a.gain.setValueAtTime(v, at);
		a.gain.exponentialRampToValueAtTime(0.0001, at + d);
		s.connect(f).connect(a).connect(music);
		s.start(at, Math.random() * 0.5, d);
	};
	/** Plans the next notes a little ahead of time, so the rhythm never stutters. */
	const plan = () => {
		if (!ac || ac.state !== 'running') return;
		if (next < ac.currentTime) next = ac.currentTime + 0.05;
		while (next < ac.currentTime + 0.25) {
			const s = songs[song],
				beat = 30 / s.bpm,
				hz = (n: number) => 110 * 2 ** (n / 12),
				l = s.lead[step % s.lead.length],
				b = s.bass[step % s.bass.length],
				d = s.drum[step % s.drum.length];
			if (l) {
				note(next, hz(l), beat * 1.5, 'square', 0.1, 0, music);
				note(next + beat / 2, hz(l), beat, 'triangle', 0.07, 0, music); // soft echo
			}
			if (b) note(next, hz(b - 12), beat * 0.9, 'triangle', 0.34, 0, music);
			if (d === 'k') note(next, 130, 0.13, 'sine', 0.42, 45, music);
			if (d === 's') hit(next, 0.12, 0.16, 1500);
			if (d === 'h') hit(next, 0.04, 0.07, 6000);
			next += beat;
			step++;
		}
	};

	return {
		/** Browsers only allow sound after a tap or key press, so call this from one. */
		wake() {
			if (!ac) {
				// iPhone and iPad: play like a music app, even when the silent switch is on
				const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
				if (session) session.type = 'playback';
				ac = new AudioContext();
				const squash = ac.createDynamicsCompressor();
				master = ac.createGain();
				master.gain.value = mute ? 0 : 1;
				music = ac.createGain();
				music.gain.value = 0.5;
				music.connect(master);
				master.connect(squash).connect(ac.destination);
				noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
				const data = noise.getChannelData(0);
				for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
				timer = setInterval(plan, 60) as unknown as number;
			}
			if (ac.state !== 'running') void ac.resume();
		},
		sleep() {
			void ac?.suspend();
		},
		beep(f: number, d = 0.09, type: OscillatorType = 'square', v = 0.035, to = 0) {
			if (ac?.state === 'running') note(ac.currentTime, f, d, type, v * 4, to);
		},
		tune(notes: number[], gap = 0.07) {
			if (ac?.state !== 'running') return;
			const now = ac.currentTime;
			notes.forEach((f, i) => note(now + i * gap, f, 0.13, 'square', 0.14));
		},
		play(name: SongName) {
			if (name === song) return;
			song = name;
			step = 0;
		},
		/** Softer music while a window is open. */
		soft(on: boolean) {
			if (ac) music.gain.setTargetAtTime(on ? 0.2 : 0.5, ac.currentTime, 0.1);
		},
		setMute(value: boolean) {
			mute = value;
			if (ac) master.gain.value = value ? 0 : 1;
		},
		destroy() {
			clearInterval(timer);
			void ac?.close();
		}
	};
}
