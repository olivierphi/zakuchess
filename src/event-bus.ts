export class EventBase {}
export class CommandBase extends EventBase {
  // An event that has the semantic of a command to be executed,
  // rather than something that just happened.
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type EventType<E extends EventBase> = new (...args: any[]) => E;
export type EventListener<E extends EventBase> = (event: E) => void;

export class EventBus {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  #listeners: Map<EventType<any>, EventListener<any>[]> = new Map();

  constructor() {
    this.#listeners = new Map();
  }

  addListener<E extends EventBase>(eventClass: EventType<E>, listener: EventListener<E>): void {
    if (typeof eventClass !== "function" || !(eventClass.prototype instanceof EventBase)) {
      throw new Error(`addListener() first argument must be a type, got '${typeof eventClass}'`);
    }
    if (typeof listener !== "function") {
      throw new Error(`addListener() second argument must be a callable, got '${typeof listener}'`);
    }

    if (!this.#listeners.has(eventClass)) {
      this.#listeners.set(eventClass, []);
    }
    this.#listeners.get(eventClass)!.push(listener);
  }

  removeListener<E extends EventBase>(
    eventClass: EventType<E>,
    listener: EventListener<E>,
  ): boolean {
    /**
     * Returns `true` if a handler was found for this message class and caller and removed,
     * `false` otherwise
     */
    if (typeof eventClass !== "function") {
      throw new Error(`removeListener() first argument must be a type, got '${typeof eventClass}'`);
    }
    if (typeof listener !== "function") {
      throw new Error(
        `removeListener() second argument must be a callable, got '${typeof listener}'`,
      );
    }

    if (!this.#listeners.has(eventClass)) {
      return false;
    }

    const listeners = this.#listeners.get(eventClass)!;
    const index = listeners.indexOf(listener);
    if (index === -1) {
      return false;
    }

    listeners.splice(index, 1);

    if (listeners.length === 0) {
      this.#listeners.delete(eventClass);
    }

    return true;
  }

  dispatch<E extends EventBase>(event: E): void {
    const eventClass = event.constructor as EventType<E>;
    console.debug(`eventBus.dispatch()`, event.constructor, event);
    if (!this.hasHandlerFor(eventClass)) {
      return;
    }

    const listeners = this.#listeners.get(eventClass)!;
    // copy of the listeners, so listeners that would remove themselves during the iteration don't cause chaos:
    for (const listener of [...listeners]) {
      listener(event);
    }
  }

  hasHandlerFor<E extends EventBase>(eventClass: EventType<E>): boolean {
    return this.#listeners.has(eventClass);
  }

  destroy() {
    this.#listeners.clear();
    this.#listeners = null as any; // eslint-disable-line @typescript-eslint/no-explicit-any
  }
}
