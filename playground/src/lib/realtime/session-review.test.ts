import { expect, it } from 'vitest';
import { SessionReview } from './session-review.svelte';

it('keeps acknowledgements and playback cuts attached to the right turns', () => {
	const review = new SessionReview(false);
	const text = { text_output: false, final_result: true, input: true };
	review.transcript({ ...text, id: 'user', text: 'hello' }, 'cascade');
	review.cascade({ kind: 'request', itemId: 'a', conversation: { messages: [] } });
	review.transcript({ ...text, input: false, id: 'a', text: 'Hi there' }, 'cascade');
	review.cascade({
		kind: 'stt',
		event: { kind: 'overlap', id: 'other', text: 'yeah', decision: 'continue' }
	});
	review.cascade({
		kind: 'playback-cut',
		cut: {
			itemId: 'a',
			accuracy: 'estimated',
			retainedText: 'Hi',
			unplayedText: ' there',
			playedMs: 100,
			generatedMs: 300,
			playbackConfirmed: true
		}
	});
	expect(review.transcripts[0].turnId).toBe(review.turns[0].id);
	expect(review.turns[0].rounds[0].id).toBe('a');
	expect(review.transcripts[1].cut?.retainedText).toBe('Hi');
	expect(review.transcripts[2].acknowledgement).toBe(true);
	expect(review.turns[1].rounds).toHaveLength(0);
});

it('keeps a selected log entry until it is evicted by count or size', () => {
	const review = new SessionReview(true);
	review.log('first', {});
	review.log('second', {});
	review.selected = review.entries[1];
	for (let i = 0; i < 299; i++) review.log('later', i);
	expect(review.entries).toHaveLength(300);
	expect(review.selected).toBe(review.entries[0]);
	for (let i = 0; i < 65; i++) review.log('large', 'a'.repeat(65536));
	expect(review.entries.length).toBeLessThanOrEqual(64);
	expect(review.selected).toBeUndefined();
});
