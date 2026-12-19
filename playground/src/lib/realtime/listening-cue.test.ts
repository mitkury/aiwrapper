import { expect, it } from 'vitest';
import { ListeningCue } from './listening-cue';

const sound = { text: 'Mm-hmm', frame: { sampleRate: 16000, samples: [1] } };

it('plays once on a dip after speech and skips long silence', () => {
	const cue = new ListeningCue('1');
	cue.offer(sound, 0);
	expect(cue.sample(0, 100)).toBeUndefined();
	expect(cue.sample(0.12, 200)).toBeUndefined();
	expect(cue.sample(0, 550)).toBeUndefined();
	expect(cue.sample(0.09, 1600)).toBeUndefined();
	expect(cue.sample(0.01, 1685)).toBe(sound);
	expect(cue.sample(0, 1770)).toBeUndefined();
});

it('drops a late cue instead of playing over continuous speech', () => {
	const cue = new ListeningCue('1');
	cue.offer(sound, 100);
	expect(cue.sample(0.1, 1200)).toBeUndefined();
	expect(cue.sample(0.1, 2150)).toBe('expired');
	expect(cue.sample(0, 2250)).toBeUndefined();
});
