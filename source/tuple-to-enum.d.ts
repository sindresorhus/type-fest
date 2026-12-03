import type {ArrayValues} from './array-values.d.ts';
import type {ArrayChunk} from './array-chunk.d.ts';
import type {ArrayFlat} from './array-flat.d.ts';
import type {Absolute} from './absolute.d.ts';
import type {ArrayReverse} from './array-reverse.d.ts';
import type {IndexTuple} from './index-tuple.d.ts';
import type {Negate} from './negate.d.ts';
import type {ApplyDefaultOptions} from './apply-default-options.d.ts';
import type {DigitCharacter} from './characters.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {UnionToEnum} from './union-to-enum.d.ts'; // For `@link`
import type {IsUnion} from './is-union.d.ts';
import type {IsLiteral} from './is-literal.d.ts';
import type {Sum} from './sum.d.ts';

/**
{@link TupleToEnum `TupleToEnum`} options.
*/
export type TupleToEnumOptions = {
	/**
	Use the index of each element as its value, instead of the element itself.

	@default false

	@example
	```
	import type {TupleToEnum} from 'type-fest';

	type A = TupleToEnum<['play', 'pause']>;
	//=> {readonly play: 'play'; readonly pause: 'pause'}

	type B = TupleToEnum<['play', 'pause'], {numeric: true}>;
	//=> {readonly play: 0; readonly pause: 1}
	```
	*/
	numeric?: boolean;

	/**
	The value of the first element when `numeric` is `true`. Must be an integer.

	@default 0

	@example
	```
	import type {TupleToEnum} from 'type-fest';

	type A = TupleToEnum<['play', 'pause'], {numeric: true; startIndex: 1}>;
	//=> {readonly play: 1; readonly pause: 2}
	```
	*/
	startIndex?: number;
};

type DefaultTupleToEnumOptions = {
	numeric: false;
	startIndex: 0;
};

/**
Create an enum-like object type from a tuple of property keys, where each key maps to itself, or to its index with the `numeric` option.

Elements that are not literals, like `string` or `` `on${string}` ``, are ignored.

Use-case: Type an object built from a list of values at runtime, like `Object.fromEntries(values.map((value, index) => [value, index]))`.

Note: With `numeric`, a key that appears more than once gets a union of its indexes.

In a generic function, use concrete option values before relying on the entry values. While any option is generic, TypeScript can read the result as if the default options were used.

@example
```
import type {TupleToEnum} from 'type-fest';

const levels = ['debug', 'info', 'error'] as const;

type Level = TupleToEnum<typeof levels>;
//=> {readonly debug: 'debug'; readonly info: 'info'; readonly error: 'error'}

type LevelNumber = TupleToEnum<typeof levels, {numeric: true}>;
//=> {readonly debug: 0; readonly info: 1; readonly error: 2}
```

@see {@link UnionToEnum}
@category Object
*/
export type TupleToEnum<Tuple extends readonly PropertyKey[], Options extends TupleToEnumOptions = {}> = IfNotAnyOrNever<Tuple, {
	ifNot: Tuple extends unknown // For distributing `Tuple`
		? ApplyDefaultOptions<TupleToEnumOptions, DefaultTupleToEnumOptions, Options> extends infer ResolvedOptions extends Required<TupleToEnumOptions>
			? ResolvedOptions['numeric'] extends true
				? NumericEnumEntries<Tuple, ResolvedOptions['startIndex']> extends [infer Entries extends readonly PropertyKey[], infer StartIndex extends number | readonly number[]]
					// Inline, so that the result shows as an object instead of an internal alias.
					? {
						readonly [Index in keyof Entries as Index extends `${number}`
							? IsLiteral<Entries[Index]> extends true
								? Entries[Index]
								: never // Not a literal, like `string` or `` `on${string}` ``
							: never // Not an index
						]: Index extends `${infer IndexNumber extends number}`
							// Inferred tuple indexes already have the correct value when the offset is zero.
							? [StartIndex] extends [0]
								? IndexNumber
								: StartIndex extends readonly number[]
									? StartIndex[IndexNumber]
									: Sum<IndexNumber, StartIndex & number>
							: never; // Not an index
					}
					: never
				: {readonly [Key in LiteralElements<Tuple>]: Key}
			: never // Should never happen
		: never; // Should never happen
	ifAny: {};
	ifNever: {};
}>;

type UpToThreeDigits = `${DigitCharacter}${DigitCharacter | ''}${DigitCharacter | ''}`;

// Prefix filtered entries for a positive offset so the tuple's own indices include it.
type NumericEnumEntries<Tuple extends readonly PropertyKey[], Offset extends number> = [Offset] extends [0]
	? [Tuple, Offset]
	: '31' extends keyof Tuple
		// Bound both lengths so the padded input stays below the compiler's tuple limit.
		? `${Tuple['length'] | Offset}` extends UpToThreeDigits | `-${UpToThreeDigits}`
			? IsUnion<Offset> extends false
				// A tuple spread can lose extra declared keys. Preserve those inputs for the arithmetic mapping.
				? [keyof Tuple, [...Tuple]] extends [keyof [...Tuple], Tuple]
					? `${Offset}` extends UpToThreeDigits
						? [[...TupleOf<Offset, never>, ...Tuple], 0]
						: ['127' | `${Absolute<Offset>}`, IsLiteral<Tuple[number]>] extends [keyof Tuple, true]
							// A dense tuple with a negative offset pays for one shared table when the magnitude fits in the tuple.
							? [Tuple, IndicesForNegativeOffset<Offset, Tuple['length']>]
							: [Tuple, Offset]
					: [Tuple, Offset]
				: [Tuple, Offset]
			: [Tuple, Offset]
		: [Tuple, Offset];

// Read negative positions from a reversed magnitude list, then continue with the ordinary indices from zero.
type IndicesForNegativeOffset<Offset extends number, Length extends number> = IndexTuple<[...TupleOf<Absolute<Offset>>, unknown]> extends [0, ...infer Magnitudes extends number[]]
	? [...ReverseNegativeIndexBlocks<ArrayReverse<ArrayChunk<Magnitudes, 50>>>, ...IndexTuple<TupleOf<Length>>]
	: never;

type ReverseNegativeIndexBlocks<Chunks extends number[][]> = ArrayFlat<{
	[Index in keyof Chunks]: ArrayReverse<NegativeIndices<Chunks[Index]>>;
}>;

type NegativeIndices<Indices extends number[]> = {[Index in keyof Indices]: Negate<Indices[Index]>};

// Filter per element, because a union like `string | 'foo'` collapses to `string`
type LiteralElements<Tuple extends readonly PropertyKey[]> = ArrayValues<{
	[Index in keyof Tuple]: IsLiteral<Tuple[Index]> extends true ? Tuple[Index] : never;
}>;

export {};
