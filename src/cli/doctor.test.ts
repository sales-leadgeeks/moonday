import { describe, expect, it, vi } from 'vitest';
import { loadConfig } from '$lib/server/config';
import {
	createProviderHealthApi,
	parseDoctorCommandArgs,
	renderDoctorReport,
	runDoctor,
	type DoctorTarget,
	type ProviderHealthApi
} from './doctor';

describe('CLI provider doctor', () => {
	it('uses the shared health probe and does not expose catalogs by default', async () => {
		const config = loadConfig({ GROQ_API_KEY: 'test-key' });
		const fetchMock = vi
			.fn<typeof globalThis.fetch>()
			.mockImplementation(
				async () =>
					new Response(JSON.stringify({ data: [{ id: 'openai/gpt-oss-20b' }] }), { status: 200 })
			);

		const report = await runDoctor(
			config,
			{ provider: 'groq', all: false, listModels: false },
			createProviderHealthApi(config, { fetch: fetchMock })
		);

		expect(report.exitCode).toBe(0);
		expect(report.results[0]).toMatchObject({ provider: 'groq', status: 'available' });
		expect(report.results[0].models).toBeUndefined();
		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.groq.com/openai/v1/models',
			expect.objectContaining({ method: 'GET' })
		);
	});

	it('reports billing failures through the normalized health status', async () => {
		const config = loadConfig({ GROQ_API_KEY: 'test-key' });
		const api = createProviderHealthApi(config, {
			fetch: vi
				.fn<typeof globalThis.fetch>()
				.mockResolvedValue(new Response('balance=sk-live-secret', { status: 402 }))
		});

		const report = await runDoctor(
			config,
			{ provider: 'groq', all: false, listModels: false },
			api
		);
		const output = renderDoctorReport(report, true);

		expect(report.exitCode).toBe(1);
		expect(report.results[0].status).toBe('billing_error');
		expect(output.stdout).toContain('billing_error');
		expect(output.stdout).not.toContain('sk-live-secret');
		expect(output.stderr).not.toContain('sk-live-secret');
	});

	it('looks at the provider that will answer, not at one without a key', async () => {
		const config = loadConfig({ ANTHROPIC_API_KEY: 'test-key' });
		const check = vi.fn(async ({ provider, model }: DoctorTarget) => ({
			provider,
			model,
			status: 'available' as const,
			message: 'ok'
		}));
		const report = await runDoctor(config, { all: false, listModels: false }, {
			check
		} as unknown as ProviderHealthApi);
		expect(check.mock.calls[0][0].provider).toBe('claude');
		expect(renderDoctorReport(report).stdout).toContain('groq is not set up, so claude answers');

		const nobody = await runDoctor(loadConfig({}), { all: false, listModels: false }, {
			check
		} as unknown as ProviderHealthApi);
		expect(nobody.targets[0].provider).toBe('groq');
		expect(renderDoctorReport(nobody).stdout).not.toContain('answers');
	});

	it('parses doctor scope without allowing ambiguous overrides', () => {
		expect(parseDoctorCommandArgs(['--provider', 'groq', '--model', 'openai/gpt-oss-20b'])).toEqual(
			{
				provider: 'groq',
				model: 'openai/gpt-oss-20b',
				all: false,
				listModels: false
			}
		);
		expect(() => parseDoctorCommandArgs(['--all', '--provider', 'groq'])).toThrow(
			/cannot be combined/
		);
	});
});
