/** What browsers record in. The value is the file ending that Whisper knows it by. */
const FORMATS: Array<{ extension: string; at: number; bytes: number[] }> = [
	{ extension: 'webm', at: 0, bytes: [0x1a, 0x45, 0xdf, 0xa3] },
	{ extension: 'ogg', at: 0, bytes: [...Buffer.from('OggS')] },
	{ extension: 'm4a', at: 4, bytes: [...Buffer.from('ftyp')] }
];

/** By its first bytes: the name and the type of an upload are only what somebody says about it. */
export async function audioFormat(file: Blob): Promise<string | null> {
	const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
	const isIt = ({ at, bytes }: (typeof FORMATS)[number]) =>
		bytes.every((byte, index) => head[at + index] === byte);
	return FORMATS.find(isIt)?.extension ?? null;
}
