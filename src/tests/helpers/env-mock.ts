/**
 * Builds the module shape returned by a `$env/dynamic/private` mock: the real
 * (Vitest-provided) environment plus per-suite overrides. Nothing in it comes from `.env`; see `vite.config.ts`.
 */
export function mockPrivateEnv(
	actual: { env: Record<string, string | undefined> },
	overrides: Record<string, string>
) {
	return { env: { ...actual.env, ...overrides } };
}
