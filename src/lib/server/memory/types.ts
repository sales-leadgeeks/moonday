import type { MemoryType } from '../../types/memory';

export type { MemoryType } from '../../types/memory';

export interface ExtractedMemory {
	type: MemoryType;
	title: string;
	content: string;
	importance: number; // 1-5
	confidence: number; // 0.0-1.0
	isSensitive?: boolean;
}
