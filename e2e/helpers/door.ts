import { connect, createServer, type AddressInfo, type Server, type Socket } from 'node:net';

/**
 * A door in front of the real server. Shut, the server is gone for whoever comes through it, while everybody
 * else goes on using it. A page that was opened through it belongs to its address.
 */
export class Door {
	private server: Server | null = null;
	private readonly sockets = new Set<Socket>();

	/** Whichever is free the first time, and the same one ever after. */
	private port = 0;

	constructor(private readonly behind: number) {}

	get url() {
		return `http://127.0.0.1:${this.port}`;
	}

	open(): Promise<void> {
		this.server = createServer((socket) => {
			const upstream = connect(this.behind, '127.0.0.1');
			for (const end of [socket, upstream]) {
				this.sockets.add(end);
				end.on('close', () => this.sockets.delete(end));
				end.on('error', () => end.destroy());
			}
			socket.pipe(upstream).pipe(socket);
		});
		return new Promise((resolve) =>
			this.server!.listen(this.port, '127.0.0.1', () => {
				this.port = (this.server!.address() as AddressInfo).port;
				resolve();
			})
		);
	}

	shut(): Promise<void> {
		const { server } = this;
		this.server = null;
		for (const socket of this.sockets) socket.destroy();
		return new Promise((resolve) => (server ? server.close(() => resolve()) : resolve()));
	}
}
