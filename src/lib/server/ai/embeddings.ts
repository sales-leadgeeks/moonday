import { whileItMoves } from '../net/download';
import { isLocalOnly, outboundFetch } from '../net/outbound';
import { setNativeVariable } from './native-variable';

export const EMBEDDING_MODEL_NAME = 'Xenova/all-MiniLM-L6-v2';
export const EMBEDDING_DIMENSION = 384;
export const EMBEDDING_CACHE_ENV = 'MOONDAY_TRANSFORMERS_CACHE';

export type EmbeddingFailurePhase = 'initialization' | 'inference' | 'invalid_output';

export class EmbeddingUnavailableError extends Error {
	readonly code = 'EMBEDDING_UNAVAILABLE' as const;
	readonly phase: EmbeddingFailurePhase;

	constructor(phase: EmbeddingFailurePhase, cause: unknown) {
		super(`Embedding service is unavailable during ${phase}.`);
		this.name = 'EmbeddingUnavailableError';
		this.phase = phase;
		this.cause = cause;
	}
}

export interface EmbeddingService {
	/**
	 * With `wait: false` it fails at once while the model is not there yet, and gets it in the meantime: loading
	 * takes seconds the first time, and a reply must not wait for it.
	 */
	getEmbedding(text: string, options?: { wait?: boolean }): Promise<number[]>;
	/** Begins to load the model. Never fails; without it, memories are recalled by their words. */
	prepare(): Promise<void>;
}

/** How long to leave it alone after the model could not be loaded, for example without a network. */
const REST_MS = 10 * 60 * 1000;
/** A download that stands still for this long would keep the model away until the next start. */
const STANDS_STILL_MS = 2 * 60 * 1000;

export type FeatureExtractor = (
	text: string,
	options: { pooling: 'mean'; normalize: boolean }
) => Promise<{ data: ArrayLike<number> }>;

export type EmbeddingPipelineFactory = (
	task: 'feature-extraction',
	model: string,
	options: {
		device: 'cpu';
		session_options: {
			executionProviders: readonly string[];
			intraOpNumThreads: number;
			interOpNumThreads: number;
		};
	}
) => Promise<FeatureExtractor>;

const defaultPipelineFactory: EmbeddingPipelineFactory = async (task, model, options) => {
	const runtime = await loadTransformers();
	configureLoadedRuntime(runtime);
	return runtime.pipeline(task, model, options) as unknown as Promise<FeatureExtractor>;
};

type TransformersRuntime = {
	env: {
		logLevel: number;
		allowRemoteModels: boolean;
		allowLocalModels: boolean;
		useFS: boolean;
		useFSCache: boolean;
		useBrowserCache: boolean;
		fetch: (input: string | URL, init?: RequestInit) => Promise<Response>;
		cacheDir: string | null;
		backends: { onnx?: { wasm?: { numThreads?: number } } };
	};
	LogLevel: { ERROR: number };
};

async function loadTransformers(): Promise<{
	pipeline: (task: 'feature-extraction', model: string, options: unknown) => Promise<unknown>;
	env: TransformersRuntime['env'];
	LogLevel: TransformersRuntime['LogLevel'];
}> {
	// The ONNX runtime tells Microsoft about every use, over a connection of its own that nothing here would notice. It takes
	// one variable to stop that, and without it the model stays away: memories are found by their words then.
	if (!(await setNativeVariable('ORT_DISABLE_TELEMETRY', '1'))) {
		throw new Error('The telemetry of the ONNX runtime could not be switched off.');
	}
	// Keep the native ONNX binding out of SvelteKit/Vitest module evaluation.
	// It is only needed when an embedding is actually requested.
	return import('@huggingface/transformers') as Promise<{
		pipeline: (task: 'feature-extraction', model: string, options: unknown) => Promise<unknown>;
		env: TransformersRuntime['env'];
		LogLevel: TransformersRuntime['LogLevel'];
	}>;
}

function configureLoadedRuntime(runtime: TransformersRuntime): void {
	const { env, LogLevel } = runtime;
	env.logLevel = LogLevel.ERROR;
	// In local-only mode the model has to be in the cache already; recall goes by words until it is.
	env.allowRemoteModels = !isLocalOnly();
	env.allowLocalModels = true;
	env.useFS = true;
	env.useFSCache = true;
	env.useBrowserCache = false;
	// The model is public. A token that somebody has exported for other programs says who they are.
	env.fetch = (input, init = {}) => {
		const headers = new Headers(init.headers);
		headers.delete('Authorization');
		return whileItMoves(
			(still) =>
				outboundFetch(input, {
					...init,
					headers,
					signal: init.signal ? AbortSignal.any([init.signal, still]) : still
				}),
			STANDS_STILL_MS
		);
	};

	if (env.backends.onnx?.wasm) env.backends.onnx.wasm.numThreads = 1;

	const cacheDirectory =
		typeof process === 'undefined' ? undefined : process.env[EMBEDDING_CACHE_ENV];
	if (cacheDirectory?.trim()) env.cacheDir = cacheDirectory.trim();
}

/**
 * Keep local inference quiet and deterministic under Bun/Node. CPU with one
 * thread avoids the worker/blob initialization path that was intermittently
 * failing in the previous Transformers.js package.
 */
export async function configureEmbeddingRuntime(): Promise<void> {
	const runtime = await loadTransformers();
	configureLoadedRuntime(runtime);
}

function validateEmbedding(data: ArrayLike<number>): number[] {
	const embedding = Array.from(data);
	if (
		embedding.length !== EMBEDDING_DIMENSION ||
		embedding.some((value) => typeof value !== 'number' || !Number.isFinite(value))
	) {
		throw new Error(
			`Expected a finite ${EMBEDDING_DIMENSION}-dimension embedding, received ${embedding.length} values.`
		);
	}
	return embedding;
}

export class HuggingFaceEmbeddingService implements EmbeddingService {
	private extractorPromise: Promise<FeatureExtractor> | null = null;
	private isReady = false;
	private restsUntil = 0;
	private lastFailure: unknown;
	private readonly modelName: string;
	private readonly pipelineFactory: EmbeddingPipelineFactory;

	constructor(options: { modelName?: string; pipelineFactory?: EmbeddingPipelineFactory } = {}) {
		this.modelName = options.modelName ?? EMBEDDING_MODEL_NAME;
		this.pipelineFactory = options.pipelineFactory ?? defaultPipelineFactory;
	}

	private getExtractor(): Promise<FeatureExtractor> {
		if (!this.extractorPromise) {
			if (Date.now() < this.restsUntil) {
				return Promise.reject(new EmbeddingUnavailableError('initialization', this.lastFailure));
			}
			this.extractorPromise = this.pipelineFactory('feature-extraction', this.modelName, {
				device: 'cpu',
				session_options: {
					executionProviders: ['cpu'],
					intraOpNumThreads: 1,
					interOpNumThreads: 1
				}
			}).then(
				(extractor) => {
					this.isReady = true;
					return extractor;
				},
				(cause) => {
					// Not forever: the model may be downloaded or the network may be back later.
					this.extractorPromise = null;
					this.restsUntil = Date.now() + REST_MS;
					this.lastFailure = cause;
					throw new EmbeddingUnavailableError('initialization', cause);
				}
			);
		}
		return this.extractorPromise;
	}

	async prepare(): Promise<void> {
		await this.getExtractor().catch(() => {});
	}

	async getEmbedding(text: string, { wait = true } = {}): Promise<number[]> {
		if (!wait && !this.isReady) {
			void this.prepare();
			throw new EmbeddingUnavailableError('initialization', 'still loading');
		}
		const extractor = await this.getExtractor();
		try {
			const output = await extractor(text, { pooling: 'mean', normalize: true });
			return validateEmbedding(output.data);
		} catch (cause) {
			this.extractorPromise = null;
			this.isReady = false;
			if (cause instanceof EmbeddingUnavailableError) throw cause;
			const phase: EmbeddingFailurePhase =
				cause instanceof Error && cause.message.includes('Expected a finite')
					? 'invalid_output'
					: 'inference';
			throw new EmbeddingUnavailableError(phase, cause);
		}
	}
}

export const embeddingService: EmbeddingService = new HuggingFaceEmbeddingService();
