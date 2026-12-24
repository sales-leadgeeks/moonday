import { createServer, type IncomingMessage, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';

/**
 * A stand-in for Ollama, with the parts of its API that MOONDAY uses, over real HTTP. The answers have the
 * shape that Ollama documents (docs/api.md in its repository). What happens depends on the model's name:
 *
 * - `moon-local`: answers. `moon-eyes` can look at pictures as well.
 * - `moon-cloud`: one that Ollama would pass on to its own cloud.
 * - `moon-breaks`: fails in the middle of an answer. `moon-stops`: ends without saying so.
 * - Anything else is not installed.
 */
export type OllamaRequest = {
	path: string;
	headers: IncomingMessage['headers'];
	body: Record<string, unknown> & { messages?: Array<Record<string, unknown>> };
};

const MODELS: Record<string, { capabilities: string[]; remote_host?: string }> = {
	'moon-local': { capabilities: ['completion', 'tools'] },
	'moon-eyes': { capabilities: ['completion', 'vision'] },
	'moon-cloud': { capabilities: ['completion'], remote_host: 'https://ollama.com:443' },
	'moon-breaks': { capabilities: ['completion'] },
	'moon-stops': { capabilities: ['completion'] }
};

const lastOf = (body: OllamaRequest['body']) => String(body.messages?.at(-1)?.content ?? '');

/** JSON for the jobs that ask for it, a sentence for everything else. */
function answerTo(body: OllamaRequest['body']): string {
	const system = String(body.messages?.find(({ role }) => role === 'system')?.content ?? '');
	if (system.includes('Emotion Engine')) {
		return JSON.stringify({ primaryEmotion: 'calm', moodScore: 1, confidence: 0.9, danger: null });
	}
	if (/title/i.test(system) && !/companion/i.test(system)) return 'An evening at home';
	return `Your own machine read: ${lastOf(body).slice(0, 80)}`;
}

async function readBody(request: IncomingMessage): Promise<OllamaRequest['body']> {
	const parts: Buffer[] = [];
	for await (const part of request) parts.push(part as Buffer);
	return parts.length ? JSON.parse(Buffer.concat(parts).toString('utf8')) : {};
}

const send = (response: ServerResponse, status: number, value: unknown) =>
	response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(value));

export async function startOllama(port = 0) {
	const requests: OllamaRequest[] = [];
	let disconnects = 0;

	const server = createServer(async (request, response) => {
		const path = request.url ?? '';
		const body = await readBody(request);
		requests.push({ path, headers: request.headers, body });

		if (path === '/api/tags') {
			const models = Object.entries(MODELS).map(([name, { remote_host }]) => ({
				name: `${name}:latest`,
				model: `${name}:latest`,
				...(remote_host ? { remote_host } : {})
			}));
			return send(response, 200, { models });
		}
		const name = String(body.model);
		const model = MODELS[name];
		if (!model) return send(response, 404, { error: `model '${name}' not found` });
		if (path === '/api/show') return send(response, 200, model);
		if (path !== '/api/chat') return send(response, 404, { error: 'not found' });

		const last = { done: true, done_reason: 'stop', prompt_eval_count: 21, eval_count: 8 };
		const content = answerTo(body);
		if (!body.stream) {
			return send(response, 200, { model: name, message: { role: 'assistant', content }, ...last });
		}
		response.on('close', () => {
			if (!response.writableFinished) disconnects++;
		});
		response.writeHead(200, { 'Content-Type': 'application/x-ndjson' });
		const words = content.match(/\S+\s*/g) ?? [];
		for (const [index, word] of words.entries()) {
			if (response.destroyed) return;
			if (name === 'moon-breaks' && index === 2) {
				return response.end(
					`${JSON.stringify({ error: 'model runner has unexpectedly stopped' })}\n`
				);
			}
			const line = `${JSON.stringify({ model: name, message: { role: 'assistant', content: word }, done: false })}\n`;
			// In two pieces, because the network does not respect lines either.
			response.write(line.slice(0, 15));
			await new Promise((resolve) => setTimeout(resolve, 2));
			response.write(line.slice(15));
		}
		if (name === 'moon-stops') return response.end();
		response.end(
			`${JSON.stringify({ model: name, message: { role: 'assistant', content: '' }, ...last })}\n`
		);
	});

	await new Promise<void>((resolve) => server.listen(port, '127.0.0.1', resolve));
	return {
		url: `http://127.0.0.1:${(server.address() as AddressInfo).port}`,
		requests,
		get disconnects() {
			return disconnects;
		},
		stop: () =>
			new Promise<void>((resolve) => {
				server.closeAllConnections();
				server.close(() => resolve());
			})
	};
}
