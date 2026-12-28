/** Every sentence that a pattern like "{he|my dad} {hit|kicked} me" stands for, or as many as `most` of them, evenly spread. */
export function sentencesOf(pattern: string, most: number): string[] {
	const slots = pattern
		.split(/\{([^{}]*)\}/)
		.map((part, index) => (index % 2 ? part.split('|') : [part]));
	const count = slots.reduce((product, { length }) => product * length, 1);
	const taken = Math.min(count, most);
	const sentences = Array.from({ length: taken }, (_, nth) => {
		let rest = Math.floor((nth * count) / taken);
		return slots
			.map((ways) => {
				const way = ways[rest % ways.length];
				rest = Math.floor(rest / ways.length);
				return way;
			})
			.join('')
			.replace(/\s+/g, ' ')
			.replace(/ (?=[,.])/g, '')
			.trim();
	});
	return [...new Set(sentences)];
}
