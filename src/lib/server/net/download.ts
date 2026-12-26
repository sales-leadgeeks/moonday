/**
 * For something large: it may take as long as the connection needs, but ends when nothing has come for `limitMs`.
 */
export async function whileItMoves(
	ask: (signal: AbortSignal) => Promise<Response>,
	limitMs: number
): Promise<Response> {
	const still = new AbortController();
	let timer: ReturnType<typeof setTimeout>;
	const watch = () => {
		clearTimeout(timer);
		timer = setTimeout(
			() => still.abort(new DOMException('The download stood still.', 'TimeoutError')),
			limitMs
		);
		timer.unref();
	};
	watch();
	try {
		const response = await ask(still.signal);
		if (!response.body) {
			clearTimeout(timer!);
			return response;
		}
		watch();
		const watched = response.body.pipeThrough(
			new TransformStream<Uint8Array, Uint8Array>({
				transform(chunk, controller) {
					watch();
					controller.enqueue(chunk);
				},
				flush: () => clearTimeout(timer)
			})
		);
		return new Response(watched, response);
	} catch (error) {
		clearTimeout(timer!);
		throw error;
	}
}
