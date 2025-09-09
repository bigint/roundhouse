const createAsyncIterator = <T>(
  add: (handler: (value: T) => void) => void,
  remove: (handler: (value: T) => void) => void
): AsyncIterable<T> => ({
  [Symbol.asyncIterator]: async function* () {
    const queue: T[] = [];
    const waiting: ((value: T) => void)[] = [];

    const handler = (value: T) => {
      const r = waiting.shift();
      r ? r(value) : queue.push(value);
    };

    add(handler);

    try {
      for (;;)
        yield queue.length
          ? (queue.shift() as T)
          : await new Promise<T>((r) => waiting.push(r));
    } finally {
      remove(handler);
    }
  }
});

export default createAsyncIterator;
