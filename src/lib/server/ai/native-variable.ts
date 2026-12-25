/**
 * Sets a variable where native libraries look for it. Node hands changes of `process.env` on to them; Bun keeps them to
 * itself, and they go on with what was there when the program started. Says whether it worked. The Windows library has no
 * use for it.
 */
export async function setNativeVariable(name: string, value: string): Promise<boolean> {
	process.env[name] = value;
	if (!process.versions.bun || process.platform === 'win32') return true;
	const libraries =
		process.platform === 'darwin'
			? ['libSystem.B.dylib']
			: ['libc.so.6', `libc.musl-${process.arch === 'arm64' ? 'aarch64' : 'x86_64'}.so.1`];
	// Hidden from the bundler, which does not know it. It is part of Bun.
	const ffi = 'bun:ffi';
	const { dlopen } = (await import(/* @vite-ignore */ ffi)) as {
		dlopen: (
			library: string,
			symbols: Record<string, { args: string[]; returns: string }>
		) => { symbols: Record<string, (...args: unknown[]) => unknown> };
	};
	for (const library of libraries) {
		try {
			const { symbols } = dlopen(library, {
				setenv: { args: ['cstring', 'cstring', 'i32'], returns: 'i32' },
				getenv: { args: ['cstring'], returns: 'cstring' }
			});
			const text = (words: string) => Buffer.from(`${words}\0`);
			symbols.setenv(text(name), text(value), 1);
			return String(symbols.getenv(text(name))) === value;
		} catch {
			// Another C library, or none that is known here.
		}
	}
	return false;
}
