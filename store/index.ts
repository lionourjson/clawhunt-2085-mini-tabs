export type BadgeListener = (badge: number) => void;

/** Global in-memory store. The badge is intentionally independent of page authentication. */
export class BadgeStore {
  private value = 0;
  private listeners = new Set<BadgeListener>();

  get badge(): number {
    return this.value;
  }

  setBadge(input: number): number {
    this.value = Number.isFinite(input) && Number.isInteger(input) && input > 0 ? input : 0;
    this.listeners.forEach((listener) => listener(this.value));
    return this.value;
  }

  subscribe(listener: BadgeListener): () => void {
    this.listeners.add(listener);
    listener(this.value);
    return () => this.listeners.delete(listener);
  }
}

export const badgeStore = new BadgeStore();
