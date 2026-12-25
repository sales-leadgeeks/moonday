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
// What runs on this machine is asked directly, and never through a proxy that is meant for the internet.
const local = ['localhost', '127.0.0.1', '::1'];
const direct = new Set([
	...(process.env.NO_PROXY ?? process.env.no_proxy ?? '').split(','),
	...local
]);
process.env.NO_PROXY = process.env.no_proxy = [...direct].filter(Boolean).join(',');

const { server } = await import('./build/index.js');
// Files are sent before the program itself sees a request. Without this, any website could load an icon from here, and
// know that somebody uses a companion like this one.
server.server.prependListener('request', (_request, response) => {
	response.setHeader('Cross-Origin-Resource-Policy', 'same-origin');
	response.setHeader('X-Content-Type-Options', 'nosniff');
	response.setHeader('X-Frame-Options', 'DENY');
});
