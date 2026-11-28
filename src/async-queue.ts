type QueueState =
  | { status: "open" }
  | { status: "ended" }
  | { status: "failed"; error: Error };

export class AsyncQueue<T> implements AsyncIterableIterator<T> {
  private state: QueueState = { status: "open" };
  private readonly values: T[] = [];
  private readonly readers: Array<{
    resolve: (value: IteratorResult<T>) => void;
    reject: (error: Error) => void;
  }> = [];

  get ended(): boolean {
    return this.state.status === "ended";
  }

  [Symbol.asyncIterator](): AsyncIterableIterator<T> {
    return this;
  }

  next(): Promise<IteratorResult<T>> {
    // Deliver buffered values before reporting either terminal outcome.
    if (this.values.length) {
      return Promise.resolve({ value: this.values.shift()!, done: false });
    }
    if (this.state.status === "failed") return Promise.reject(this.state.error);
    if (this.state.status === "ended") {
      return Promise.resolve({ value: undefined, done: true });
    }
    return new Promise((resolve, reject) => this.readers.push({ resolve, reject }));
  }

  push(value: T): void {
    if (this.state.status !== "open") return;
    const reader = this.readers.shift();
    if (reader) reader.resolve({ value, done: false });
    else this.values.push(value);
  }

  end(): void {
    if (this.state.status !== "open") return;
    this.state = { status: "ended" };
    for (const reader of this.readers.splice(0)) {
      reader.resolve({ value: undefined, done: true });
    }
  }

  fail(error: Error): void {
    if (this.state.status !== "open") return;
    this.state = { status: "failed", error };
    for (const reader of this.readers.splice(0)) reader.reject(error);
  }
}
