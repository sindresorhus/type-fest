import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {ApplyDefaultOptions} from './apply-default-options.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {IsStringLiteral} from './is-string-literal.d.ts';

/**
@see {@link StringToArray}
*/
export type StringToArrayOptions = {
	/**
	When enabled, a non-literal part of the string (e.g., `string`, `Uppercase<string>`) becomes `...string[]`, since its individual characters do not necessarily satisfy the type of the whole part. When disabled, each non-literal part is mapped as a single element instead.

	Note: Disabling this option can produce misleading results that might not reflect the actual runtime behavior.
	For example, `StringToArray<string, {strict: false}>` returns `[string]`, but at runtime, the string could be `'abc'` (which satisfies `string`), and converting it to an array would result in `['a', 'b', 'c']`, which doesn't satisfy `[string]`.

	So, it is recommended to not disable this option unless you are aware of the implications.

	@default true

	@example
	```
	import type {StringToArray} from 'type-fest';

	type A = StringToArray<string, {strict: true}>;
	//=> string[]

	type B = StringToArray<string, {strict: false}>;
	//=> [string]

	type C = StringToArray<`on${string}`, {strict: true}>;
	//=> ['o', 'n', ...string[]]

	type D = StringToArray<`on${string}`, {strict: false}>;
	//=> ['o', 'n', string]

	type E = StringToArray<`${string}xyz`, {strict: true}>;
	//=> [...string[], 'x', 'y', 'z']

	type F = StringToArray<`${string}xyz`, {strict: false}>;
	//=> [string, 'x', 'y', 'z']
	```
	*/
	strict?: boolean;
};

type DefaultStringToArrayOptions = {
	strict: true;
};

/**
Returns an array of the characters of the specified string.

Note: Whether a supplementary Unicode character, such as an emoji, counts as one character or two depends on the TypeScript compiler. TypeScript 7 counts it as one, unlike `String#split('')`.

@example
```
import type {StringToArray} from 'type-fest';

type A = StringToArray<'abcde'>;
//=> ['a', 'b', 'c', 'd', 'e']

type B = StringToArray<''>;
//=> []

type C = StringToArray<string>;
//=> string[]

type D = StringToArray<`foo${string}bar`>;
//=> ['f', 'o', 'o', ...string[], 'b', 'a', 'r']

type E = StringToArray<`foo${string}bar`, {strict: false}>;
//=> ['f', 'o', 'o', string, 'b', 'a', 'r']
```

@see {@link StringToArrayOptions}

@category String
*/
export type StringToArray<S extends string, Options extends StringToArrayOptions = {}> =
	IfNotAnyOrNever<
		S,
		{
			// The brand belongs to the complete input string, not to its individual characters.
			ifNot: (S extends object ? UnwrapBrandedPrimitive<S> : S) extends infer Input extends string
				? Input extends unknown // Classify each normalized union member before choosing its traversal.
					? IsStringLiteral<Input> extends true
						? CollectCharacters<Input, true>
						: CollectCharacters<Input, ApplyDefaultOptions<StringToArrayOptions, DefaultStringToArrayOptions, Options>['strict'] extends false ? true : false>
					: never
				: never;
			ifAny: unknown[];
		}
	>;

// Collect up to ten characters or placeholders per step and copy the full result only after each complete chunk.
type CollectCharacters<Value extends string, PreservePlaceholders extends boolean, Result extends string[] = [], Chunk extends string[] = []> =
	Value extends `${infer First}${infer Second}${infer Third}${infer Fourth}${infer Fifth}${infer Sixth}${infer Seventh}${infer Eighth}${infer Ninth}${infer Tenth}${infer Rest}`
		? [...Chunk, ...CharacterBlock<[First, Second, Third, Fourth, Fifth, Sixth, Seventh, Eighth, Ninth, Tenth], PreservePlaceholders>] extends infer UpdatedChunk extends string[]
			? UpdatedChunk['length'] extends 100
				? CollectCharacters<Rest, PreservePlaceholders, [...Result, ...UpdatedChunk]>
				: CollectCharacters<Rest, PreservePlaceholders, Result, UpdatedChunk>
			: never
		: Value extends `${infer First}${infer Rest}`
			? CollectCharacters<Rest, PreservePlaceholders, Result, [...Chunk, ...CharacterPart<First, PreservePlaceholders>]>
			: Value extends ''
				? [...Result, ...Chunk]
				: [...Result, ...Chunk, ...CharacterPart<Value, PreservePlaceholders>];

// Literal blocks contain no placeholders to widen. Only a strict block containing a placeholder needs to inspect its parts.
type CharacterBlock<Parts extends string[], PreservePlaceholders extends boolean> = PreservePlaceholders extends true
	? Parts
	: IsStringLiteral<Parts[number]> extends true ? Parts : ConvertCharacterBlock<Parts>;

type ConvertCharacterBlock<Parts extends string[]> = Parts extends [infer First extends string, ...infer Rest extends string[]]
	? [...CharacterPart<First, false>, ...ConvertCharacterBlock<Rest>]
	: [];

// A placeholder like `${number}` can include characters such as `-` and `.`, which are not themselves numeric strings.
type CharacterPart<Value extends string, PreservePlaceholders extends boolean> =
	(PreservePlaceholders extends true ? true : IsStringLiteral<Value>) extends true ? [Value] : string[];

export {};
