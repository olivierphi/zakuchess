export type Subscriber = () => void;
export type RemoveSubscriber = () => void;

export class Store<S> {
  #state: S;
  #subscribers = new Set<Subscriber>();

  constructor(initialState: S) {
    this.#state = initialState;
  }

  getState = (): Readonly<S> => this.#state;

  subscribe = (subscriber: Subscriber): RemoveSubscriber => {
    this.#subscribers.add(subscriber);
    return () => {
      this.#subscribers.delete(subscriber);
    };
  };

  update = (stateUpdater: (state: S) => S): void => {
    const next = stateUpdater(this.#state);
    if (Object.is(next, this.#state)) {
      // no changes
      return;
    }
    this.#state = next;
    this.#subscribers.forEach((subscriber) => subscriber());
  };
}

export type ReadOnlyStore<S> = Pick<Store<S>, "getState" | "subscribe">;
