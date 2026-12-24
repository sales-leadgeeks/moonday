/**
 * Whether the server can be reached, as far as the last request told. Not whether there is internet: MOONDAY
 * may run on this very machine, or be gone while everything else works.
 */
class Connection {
	isLost = $state(false);
	private readonly waiting = new Set<() => void>();

	/** A request got no answer. */
	lost(): void {
		this.isLost = true;
	}

	/** The server answered, whatever it said. */
	found(): void {
		if (!this.isLost) return;
		this.isLost = false;
		for (const callback of [...this.waiting]) callback();
	}

	/** Runs each time the server is back. Returns how to stop that. */
	onReturn(callback: () => void): () => void {
		this.waiting.add(callback);
		return () => void this.waiting.delete(callback);
	}
}

export const connection = new Connection();
