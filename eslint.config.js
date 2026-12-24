import prettier from 'eslint-config-prettier';
import path from 'node:path';
import js from '@eslint/js';
import svelte from 'eslint-plugin-svelte';
import { defineConfig, includeIgnoreFile } from 'eslint/config';
import globals from 'globals';
import ts from 'typescript-eslint';

const gitignorePath = path.resolve(import.meta.dirname, '.gitignore');

export default defineConfig(
	includeIgnoreFile(gitignorePath),
	js.configs.recommended,
	ts.configs.recommended,
	svelte.configs.recommended,
	prettier,
	svelte.configs.prettier,
	{
		languageOptions: { globals: { ...globals.browser, ...globals.node } },
		rules: {
			// typescript-eslint strongly recommend that you do not use the no-undef lint rule on TypeScript projects.
			// see: https://typescript-eslint.io/troubleshooting/faqs/eslint/#i-get-errors-from-the-no-undef-rule-about-global-variables-not-being-defined-even-though-there-are-no-typescript-errors
			'no-undef': 'off'
		}
	},
	{
		files: ['**/*.svelte', '**/*.svelte.ts', '**/*.svelte.js'],
		languageOptions: {
			parserOptions: {
				projectService: true,
				extraFileExtensions: ['.svelte'],
				parser: ts.parser
			}
		}
	},
	{
		// Everything the server sends goes through these two files, where MOONDAY_LOCAL_ONLY is enforced.
		files: [
			'src/lib/server/**/*.ts',
			'src/routes/**/*.server.ts',
			'src/routes/**/+server.ts',
			'src/cli/**/*.ts',
			'src/hooks.server.ts'
		],
		ignores: [
			'src/lib/server/net/outbound.ts',
			'src/lib/server/net/public-fetch.ts',
			'**/*.test.ts'
		],
		rules: {
			'no-restricted-globals': [
				'error',
				{ name: 'fetch', message: 'Use outboundFetch from $lib/server/net/outbound.' },
				{
					name: 'WebSocket',
					message: 'Nothing may leave this machine unseen; see net/outbound.ts.'
				}
			],
			'no-restricted-properties': [
				'error',
				{
					object: 'globalThis',
					property: 'fetch',
					message: 'Use outboundFetch from $lib/server/net/outbound.'
				},
				{
					object: 'Bun',
					property: 'fetch',
					message: 'Use outboundFetch from $lib/server/net/outbound.'
				},
				{
					object: 'Bun',
					property: 'connect',
					message: 'Nothing may leave this machine unseen; see net/outbound.ts.'
				}
			],
			'no-restricted-imports': [
				'error',
				{
					paths: ['node:http', 'node:https', 'node:http2', 'node:tls', 'node:dgram', 'undici'].map(
						(name) => ({
							name,
							message: 'Nothing may leave this machine unseen; see net/outbound.ts.'
						})
					)
				}
			]
		}
	}
);
