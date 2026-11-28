import { expect, it } from "vitest";
import { AsyncQueue } from "../../src/async-queue.js";

it("drains buffered input before reporting the first terminal outcome", async () => {
  const queue = new AsyncQueue<number>();
  const failure = new Error("interrupted");
  queue.push(1);
  queue.fail(failure);
  queue.end();
  queue.push(2);
  await expect(queue.next()).resolves.toEqual({ value: 1, done: false });
  await expect(queue.next()).rejects.toBe(failure);
});

it("settles all waiting readers on close and ignores a later failure", async () => {
  const queue = new AsyncQueue<number>();
  const readers = [queue.next(), queue.next()];
  queue.end();
  queue.fail(new Error("late failure"));
  for (const reader of [...readers, queue.next()]) {
    await expect(reader).resolves.toEqual({ done: true, value: undefined });
  }
});
