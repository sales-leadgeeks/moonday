import { existsSync } from 'node:fs';

// Keep the supported production shape private by default. adapter-node reads
// HOST and PORT from process.env when the generated server starts; operators
// can still make an intentional deployment decision by setting them explicitly.
process.env.HOST ||= '127.0.0.1';
process.env.PORT ||= '3000';
// `.env.example` leaves it empty, which means "not set" here, but the adapter refuses to start with it.
if (!process.env.ORIGIN?.trim()) delete process.env.ORIGIN;
// The adapter's default of 512 KB would reject attachments, recordings and backups. Every route enforces
// its own limit; the largest is that of `/api/import`.
process.env.BODY_SIZE_LIMIT ||= '129M';

if (
	process.env.APP_ENV === 'staging' &&
	(process.env.HOST !== '127.0.0.1' || process.env.NODE_ENV !== 'production')
) {
	throw new Error('Staging must use NODE_ENV=production and bind to 127.0.0.1.');
}

if (!existsSync(new URL('./build/index.js', import.meta.url))) {
	console.error('There is nothing to start yet. Run `bun run build` first.');
	process.exit(1);
}
const { server } = await import('./build/index.js');
// Files are sent before the program itself sees a request. Without this, any website could load an icon from here, and
// know that somebody uses a companion like this one.
server.server.prependListener('request', (request, response) => {
	if (request.method === 'HEAD') {
		// Bun would send the body along, and whoever keeps the connection open takes it for the next answer.
		const end = response.end.bind(response);
		response.write = () => true;
		response.end = (...given) => {
			end(given.findLast((one) => typeof one === 'function'));
			// Nor does it hang up after an answer without one, when it was asked to.
			if (request.headers.connection?.toLowerCase() === 'close') request.socket.end();
			return response;
		};
	}
	response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
	response.setHeader('X-Content-Type-Options', 'nosniff');
	response.setHeader('X-Frame-Options', 'DENY');
});
