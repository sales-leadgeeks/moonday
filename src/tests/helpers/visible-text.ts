import { readFileSync } from 'node:fs';
import { parse } from 'svelte/compiler';

/** What the parser gives us; its own types leave out half of it. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Node = any;

/** Attributes and component properties that somebody sees or hears. */
const SPOKEN =
	/^(aria-(label|description|roledescription|valuetext)|title|placeholder|alt|label|description|hint|heading|text|message|\w+Label)$/;
const hasWords = (text: string) => /\p{L}{2,}/u.test(text.replace(/&\w+;/g, ''));
/** Several words, or one that begins like a sentence. Class lists and selectors are neither. */
const readsLikeText = (text: string) =>
	hasWords(text) &&
	(/^\p{Lu}[\p{Ll}’']+[.!?…]?$/u.test(text.trim()) ||
		(/\p{L}{2,}[,.!?…]?\s+\p{L}{2,}/u.test(text) &&
			!/^[a-z0-9:/[\]().%#&,_!\-\s]+$/.test(text.trim())));

const parseFile = (path: string) => {
	const source = readFileSync(path, 'utf8').replace(/^#!.*/, '');
	return parse(path.endsWith('.svelte') ? source : `<script lang="ts">\n${source}\n</script>`, {
		modern: true
	});
};

const children = (node: Node) =>
	Object.entries(node)
		.filter(([key]) => !['type', 'loc', 'leadingComments', 'trailingComments'].includes(key))
		.flatMap(([, value]) => (Array.isArray(value) ? value : [value]))
		.filter((value: Node) => value && typeof value === 'object');

/** The texts in a template that are written there instead of in the messages. */
export function textInTemplate(path: string): string[] {
	const found: string[] = [];
	/** What an expression can come out as. */
	const outcomes = (node: Node) => {
		if (!node) return;
		if (node.type === 'ConditionalExpression') {
			outcomes(node.consequent);
			outcomes(node.alternate);
		} else if (node.type === 'LogicalExpression') {
			outcomes(node.left);
			outcomes(node.right);
		} else if (node.type === 'Literal' && typeof node.value === 'string') {
			if (hasWords(node.value)) found.push(node.value);
		} else if (node.type === 'TemplateLiteral') {
			const text = node.quasis.map((part: Node) => part.value.cooked).join(' ');
			if (hasWords(text)) found.push(text);
		}
	};
	const visit = (node: Node) => {
		if (node.type === 'Text' && hasWords(node.data)) found.push(node.data.trim());
		if (node.type === 'ExpressionTag') outcomes(node.expression);
		// Lists and handlers that are written into the template.
		if (node.type === 'Literal' && typeof node.value === 'string' && readsLikeText(node.value)) {
			found.push(node.value);
		}
		if (['StyleSheet', 'Script', 'Comment'].includes(node.type)) return;
		if (node.type === 'StyleDirective') return;
		if (node.type === 'Attribute') {
			if (!SPOKEN.test(node.name)) return;
			for (const part of [node.value].flat()) if (part && part !== true) visit(part);
			return;
		}
		children(node).forEach(visit);
	};
	visit(parseFile(path).fragment);
	return found;
}

/** Texts in code that read like something for people. */
export function textInCode(path: string): string[] {
	const found: string[] = [];
	const visit = (node: Node) => {
		if (/^(Import|Export(All|Named)Declaration$|TS(TypeAlias|Interface))/.test(node.type)) {
			if (node.declaration) visit(node.declaration);
			return;
		}
		// What is thrown away or only logged is for developers.
		if (node.type === 'CallExpression' && /^(console|log)/.test(calleeName(node))) return;
		if (node.type === 'Literal' && typeof node.value === 'string' && readsLikeText(node.value)) {
			found.push(node.value);
		}
		if (node.type === 'TemplateLiteral') {
			const text = node.quasis.map((part: Node) => part.value.cooked).join(' X ');
			if (readsLikeText(text) && !/^[^\s]+$/.test(text)) found.push(text);
		}
		children(node).forEach(visit);
	};
	const { instance, module } = parseFile(path);
	for (const script of [instance, module]) if (script) visit(script.content);
	return found;
}

const calleeName = ({ callee }: Node): string =>
	callee?.type === 'MemberExpression' ? (callee.object?.name ?? '') : (callee?.name ?? '');

/**
 * Texts that are read when the module loads. There the language of a request is not known yet, so the first
 * one would decide for everybody.
 */
export function textReadOnImport(path: string): string[] {
	const found: string[] = [];
	const visit = (node: Node) => {
		if (
			/Function|^MethodDefinition$/.test(node.type) ||
			/^TS(?!(As|Satisfies|NonNull)Expression)/.test(node.type)
		)
			return;
		// Worked out when it is asked for.
		if (node.type === 'CallExpression' && node.callee?.name === '$derived') return;
		const isText = (reader = '') => ['t', 'say'].includes(reader) || /^\w+Texts$/.test(reader);
		if (
			node.type === 'MemberExpression' &&
			node.object?.type === 'MemberExpression' &&
			isText(node.object.object?.name)
		) {
			found.push(`${node.object.object.name}.${node.object.property?.name}.${node.property?.name}`);
		}
		children(node).forEach(visit);
	};
	const { instance, module } = parseFile(path);
	// The script of a component runs for every one of them; only its module script does not.
	const script = path.endsWith('.svelte') ? module : instance;
	if (script) visit(script.content);
	return found;
}
