import { createInterface } from 'node:readline';
import { CliError } from './errors';

/** Reads one line. On a terminal the characters are not shown; a pipe is read as it is. */
export async function readLine(prompt: string, { secret = false } = {}): Promise<string> {
	const { stdin, stderr } = process;
	if (!stdin.isTTY) {
		let piped = '';
		for await (const chunk of stdin) piped += String(chunk);
		return piped.split(/\r?\n/, 1)[0];
	}
	stderr.write(prompt);
	if (!secret) {
		const lines = createInterface({ input: stdin, output: stderr });
		return new Promise((resolve) => lines.question('', (line) => (lines.close(), resolve(line))));
	}
	return new Promise((resolve, reject) => {
		let typed = '';
		const finish = (settle: () => void) => {
			stdin.off('data', onData);
			stdin.setRawMode(false);
			stdin.pause();
			stderr.write('\n');
			settle();
		};
		const onData = (data: Buffer) => {
			for (const character of data.toString('utf8')) {
				if (character === '\r' || character === '\n') return finish(() => resolve(typed));
				if (character === '\u0003') return finish(() => reject(new CliError('Cancelled.', 130)));
				if (character === '\u007f' || character === '\b') typed = [...typed].slice(0, -1).join('');
				else if (character >= ' ') typed += character;
			}
		};
		stdin.setRawMode(true);
		stdin.resume();
		stdin.on('data', onData);
	});
}
