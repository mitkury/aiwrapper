import { setTimeout as delay } from 'node:timers/promises';
import { locate, toPixels } from './vision.mjs';

// One decision in flight, one latest frame. A newer instruction also invalidates
// a pending decision when the screen itself has not changed.
export class Controller {
  #frame;
  #sent;
  #intent;
  #sample;
  #busy = false;
  #closed = false;
  stats = { frames: 0, calls: 0, tracked: 0, staleFrame: 0, staleIntent: 0, dispatched: 0 };

  constructor({ mode, viewport, point, click, fail, pace = 0, trace = () => {} }) {
    Object.assign(this, { mode, viewport, point, click, fail, pace, trace });
  }
  offer(png) {
    if (this.#closed || this.#frame?.png === png) return;
    this.#frame = { png, at: performance.now(), id: ++this.stats.frames };
    this.trace({ type: 'frame', frame: this.#frame });
    this.#pump();
  }
  steer(instruction) {
    this.#intent = instruction ? { instruction } : null;
    this.#sample = null;
    this.#pump();
  }
  close() {
    this.#closed = true;
    this.#intent = null;
  }
  #stale(frame, intent) {
    if (this.#closed) return true;
    if (this.#intent !== intent) this.stats.staleIntent++;
    else if (this.#frame !== frame) this.stats.staleFrame++;
    else return false;
    return true;
  }
  async #pump() {
    if (this.#busy || this.#closed) return;
    this.#busy = true;
    try {
      while (this.#intent && this.#frame && this.#frame !== this.#sent) {
        const frame = this.#frame,
          intent = this.#intent;
        const start = performance.now();
        let target = this.#sample && locate(frame.png, this.#sample);
        const tracked = !!target;
        if (!tracked) {
          this.stats.calls++;
          this.trace({ type: 'thinking', id: frame.id });
          const point = await this.point(frame.png, intent.instruction);
          if (this.#stale(frame, intent)) continue;
          target = toPixels(point, this.viewport);
          if (this.mode === 'track') this.#sample = locate(frame.png, target);
        }
        if (this.pace) {
          await delay(this.pace);
          if (this.#stale(frame, intent)) continue;
        }
        if (tracked) this.stats.tracked++;
        this.#sent = frame;
        const { x, y } = target;
        this.stats.dispatched++;
        await this.click(x, y);
        this.trace({
          type: 'click',
          frame,
          x,
          y,
          tracked,
          age: performance.now() - frame.at,
          ms: performance.now() - start
        });
      }
    } catch (error) {
      if (!this.#closed) {
        this.close();
        this.fail(error);
      }
    } finally {
      this.#busy = false;
    }
  }
}
