const createAsyncIterator = <T>(
  add: (handler: (value: T) => void) => void,
  remove: (handler: (value: T) => void) => void
) => {
  return {
    [Symbol.asyncIterator]() {
      const queue: T[] = [];
      const pending: ((value: IteratorResult<T>) => void)[] = [];

      const handler = (value: T) => {
        const next = pending.shift();
        if (next) {
          next({ done: false, value });
        } else queue.push(value);
      };

      add(handler);

      const next = () =>
        new Promise<IteratorResult<T>>((resolve) => {
          const value = queue.shift();
          if (value !== undefined) {
            resolve({ done: false, value });
          } else pending.push(resolve);
        });

      const returnFn = () => {
        remove(handler);
        return Promise.resolve({ done: true } as IteratorReturnResult<T>);
      };

      return { next, return: returnFn } as AsyncIterator<T>;
    }
  } as AsyncIterable<T>;
};

export default createAsyncIterator;
