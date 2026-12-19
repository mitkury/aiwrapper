// Keep a single POST in flight. Only group commands that are already waiting,
// so an idle connection never adds a timer to microphone or interruption input.
export const maxPendingInputs = 32;

export class SessionInput {
	private tail = Promise.resolve();
	private pending: unknown[] = [];

	constructor(private send: (batch: unknown[]) => Promise<void>) {}

	get queued() {
		return this.pending.length;
	}

	push(value: unknown) {
		if (this.queued >= maxPendingInputs)
			return Promise.reject(
				new Error(
					`The local playground fell behind with ${this.queued} input messages waiting. Start a new session to reconnect.`
				)
			);
		this.pending.push(value);
		if (this.queued === 1) {
			this.tail = this.tail.then(() => {
				const batch = this.pending;
				this.pending = [];
				return this.send(batch);
			});
		}
		return this.tail;
	}
}
