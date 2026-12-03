import type {ArrayWithoutMetadata, MaxLength} from './internal/array.d.ts';
import type {_SplitOnRestElement} from './split-on-rest-element.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {LessThan} from './less-than.d.ts';
import type {Subtract} from './subtract.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';

/**
Flatten an array type to the given depth, like [`Array#flat()`](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/flat).

Unlike the built-in `FlatArray` type, which only gives the element type, this keeps the position of each element of a tuple. Elements that can repeat or be absent, which are those of a rest element or of an optional element, are merged into a single rest element. A readonly input gives a readonly result, like `ArraySlice` and `ArrayTail` do.

Use-case: Type the result of `array.flat()` on a tuple.

@example
```
import type {ArrayFlat, PositiveInfinity} from 'type-fest';

type A = ArrayFlat<[[1, 2], [3, [4]]]>;
//=> [1, 2, 3, [4]]

type B = ArrayFlat<[[1, 2], [3, [4]]], 2>;
//=> [1, 2, 3, 4]

type C = ArrayFlat<[1, [2, [3, [4]]]], PositiveInfinity>;
//=> [1, 2, 3, 4]

type D = ArrayFlat<['a', number[], 'b']>;
//=> ['a', ...number[], 'b']

type E = ArrayFlat<Array<[number, string]>>;
//=> (string | number)[]
```

Note: The depth must be an integer. A depth below 1, like `0` or `-1`, does not flatten, just like `Array#flat()`. A depth of type `number` gives the same type as the built-in `Array#flat()`. Flattening more than about 20 levels of nesting is not supported.

Note: An `object` or `{}` element is kept as one element even though it could be an array, like the built-in `Array#flat()` does. An `any` or `unknown` element becomes a rest element.

@category Array
*/
export type ArrayFlat<Array_ extends UnknownArray, Depth extends number = 1> = ArrayFlatImplementation<Array_, Depth extends object ? UnwrapBrandedPrimitive<Depth> : Depth>;

type ArrayFlatImplementation<Array_ extends UnknownArray, Depth extends number> = IfNotAnyOrNever<Array_, {
	ifNot: Array_ extends unknown // For distributing `Array_`
		? FlattenArray<ArrayWithoutMetadata<Array_>, Depth> extends infer Result extends unknown[]
			// Only the outer array keeps its `readonly` modifier. Nested readonly arrays are spread into it.
			? Array_ extends unknown[] ? Result : Readonly<Result>
			: never // Should never happen
		: never; // Should never happen
}>;

// Numeric enum members also accept `number`, so compare printed values to recognize known depths.
type FlattenArray<Array_ extends UnknownArray, Depth extends number> = `${number}` extends `${Depth}`
	? Array<FlatArray<Array_, Depth>>
	: Depth extends unknown // For distributing `Depth`
		? LessThan<Depth, 1> extends true
			? [...Array_]
			// Copy when no element needs flattening and no optional position needs conversion to a rest element.
			: [unknown extends Array_[number] ? true : false, Extract<Array_[number], UnknownArray>, [...Array_]] extends [false, never, Required<Array_>]
				? [...Array_]
				: SpreadArray<Array_, Subtract<Depth, 1>>
		: never; // Should never happen

/**
Spreads wide tuples in chunks at every nesting level.

Inferring the result with an array constraint lets TypeScript use that constraint for a generic `Array_`, instead of expanding the recursion without end.
*/
type SpreadArray<Array_ extends UnknownArray, Depth extends number> = (
	'499' extends keyof Array_
		? FlattenWideArray<Array_, Depth>
		: Array_ extends readonly [...unknown[], ...TupleOf<500>]
			? FlattenWideArray<Array_, Depth>
			: SpreadElements<Array_, Depth>
) extends infer Result extends unknown[] ? Result : never;

/**
Flattens tuples with at least 500 fixed positions on one side in chunks when the inferred elements reconstruct the input.

Each fallback uses an intersection to start with its own recursion budget.
*/
type FlattenWideArray<Array_ extends UnknownArray, Depth extends number> =
	number extends Array_['length']
		? [...Array_] extends Array_
			// Treat the rest as one chunk so the flattened parts combine in their original order.
			? _SplitOnRestElement<Array_, {preserveOptionalModifier: true}> extends [
				infer Head extends UnknownArray,
				infer Rest extends UnknownArray,
				infer Tail extends UnknownArray,
			]
				? SpreadChunks<[...ChunkFixedTuple<Head>, Rest, ...ChunkFixedTuple<Tail>], Depth>
				: never
			: SpreadElements<Array_, Depth> & {}
		: Array_ extends readonly [...infer Elements]
			? Elements extends Array_
				? SpreadChunks<ChunkFixedTuple<Elements>, Depth>
				: SpreadElements<Array_, Depth> & {}
			: SpreadElements<Array_, Depth> & {};

/**
Split a fixed tuple into 50-position chunks, retaining required and optional positions.

Infer the remainder first, then recover the chunk from the original tuple so its optional modifiers and explicit `undefined` are retained.
*/
type ChunkFixedTuple<Elements extends UnknownArray, Chunks extends UnknownArray[] = []> = '50' extends keyof Elements
	? Elements extends readonly [...Partial<TupleOf<50>>, ...infer Rest]
		? Elements extends readonly [...infer Chunk, ...Rest]
			? MaxLength<Chunk> extends 50 ? ChunkFixedTuple<Rest, [...Chunks, Chunk]> : [...Chunks, Elements]
			: [...Chunks, Elements]
		: [...Chunks, Elements]
	: [...Chunks, Elements];

/**
Flattens each chunk to the requested depth, then spreads the resulting chunks once in order.
*/
type SpreadChunks<Chunks extends readonly UnknownArray[], Depth extends number> = SpreadElements<{
	[Index in keyof Chunks]: SpreadElements<Chunks[Index], Depth>;
}, 0>;

/**
The elements of the given array, with each element that is an array spread into its own elements. `Depth` is the number of levels to flatten after that: `0` spreads the elements once, and a negative depth keeps them as they are.

The elements before and after the rest element keep their positions. The rest element is flattened into a single rest element. When a flattened element has a rest element of its own, TypeScript merges it with any later rest element, so the elements in between keep their types but lose their positions.

The elements of each fixed tuple part are flattened to the given depth as they are consumed, avoiding a separate pass over those parts.
*/
type SpreadElements<
	Array_ extends UnknownArray,
	Depth extends number,
	BeforeAccumulator extends UnknownArray = [],
	AfterAccumulator extends UnknownArray = [],
> = '0' extends keyof Array_
	? Array_ extends readonly [(infer First)?, ...infer Rest]
		? (
			Array_ extends readonly [unknown, ...unknown[]]
				? FlattenElement<First, Depth>
				// An optional element can be absent, so it becomes a rest element. Keeping it optional would be wrong when a required element follows it in the result, because TypeScript would then make the optional element required.
				// Optional `never` cannot hold a value, and `flat()` skips a hole in that position.
				: [Required<Pick<Array_, '0'>>['0']] extends [never]
					? []
					: FlattenElement<First, Depth> extends infer OptionalElements extends UnknownArray
						? Array<OptionalElements[number]>
						: never // Should never happen
		// The recursive results are inferred before they are spread, because spreading them directly makes TypeScript expand the recursion without end when checking this type.
		) extends infer Elements extends UnknownArray
			? SpreadElements<Rest, Depth, [...BeforeAccumulator, ...Elements], AfterAccumulator>
			: never // Should never happen
		: never // Should never happen
	: Array_ extends readonly [...infer Rest, infer Last]
		? FlattenElement<Last, Depth> extends infer Elements extends UnknownArray
			? SpreadElements<Rest, Depth, BeforeAccumulator, [...Elements, ...AfterAccumulator]>
			: never // Should never happen
		: (Array_ extends readonly []
			? []
			: FlattenElement<Array_[number], Depth> extends infer RestElements extends UnknownArray
				? Array<RestElements[number]>
				: never // Should never happen
		) extends infer RestElements extends UnknownArray
			? [...BeforeAccumulator, ...RestElements, ...AfterAccumulator]
			: never; // Should never happen

/**
A single element as a tuple: an array is spread into its elements if `Depth` is not negative, and anything else is kept as it is.
*/
type FlattenElement<Element, Depth extends number> =
	// `never` would remove the whole result, so it is kept as it is.
	[Element] extends [never]
		? [Element]
		: LessThan<Depth, 0> extends true
			? [Element]
			// `any` and `unknown` can be an array of any length, so they become a rest element.
			: unknown extends Element
				? Element[]
				// The members that are not arrays are kept together, so that a union such as `boolean` does not split the result into one tuple per member.
				: ([Exclude<Element, UnknownArray>] extends [never] ? never : [Exclude<Element, UnknownArray>])
					| (Element extends UnknownArray // For distributing the arrays in `Element`
						? FlattenNestedArray<ArrayWithoutMetadata<Element>, Depth>
						: never);

// At the final level, copy when the spread keeps every required position; optional elements still need the traversal that turns them into a rest element.
type FlattenNestedArray<Element extends UnknownArray, Depth extends number> = [Depth, [...Element]] extends [0, Required<Element>]
	? [...Element]
	: SpreadArray<Element, Subtract<Depth, 1>>;

export {};
