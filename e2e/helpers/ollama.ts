import { startOllama } from '../../src/tests/helpers/ollama-server';

// The stand-in for Ollama as a process of its own, for the browser tests.
await startOllama(Number(process.argv[2]));
