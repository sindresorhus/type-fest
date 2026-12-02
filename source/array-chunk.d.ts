import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {IsInteger} from './is-integer.d.ts';
import type {IsNegative} from './numeric.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';

/**
Split an array into consecutive chunks of the given size.

Use-cases:
- Preserve exact batch contents in a static schema.
- Describe grid rows or fixed-width records.

The last chunk can be shorter. Size must be a positive integer literal; other sizes give `never`. Branded sizes are unwrapped before counting. Arrays and rest tuples produce arrays of arrays. Optional tuple elements are unsupported and give `never`. A readonly input produces a readonly outer array and readonly chunks.

Tuple intersections with brands or extra properties are unsupported.

Distributes over unions of arrays and sizes. Returns `any` if either argument is `any`; otherwise returns `never` if either argument is `never`.

@example
```
import type {ArrayChunk} from 'type-fest';

type Rows = ArrayChunk<[1, 2, 3, 4, 5], 2>;
//=> [[1, 2], [3, 4], [5]]

type Empty = ArrayChunk<[], 2>;
//=> []
```

For fixed tuples, a size of one wraps each element directly. Larger sizes split off a chunk at a time and keep any shorter remainder as the last chunk.

@category Array
*/
export type ArrayChunk<ArrayType extends UnknownArray, Size extends number> = IfNotAnyOrNever<ArrayType | Size, {
	ifNot: ArrayType extends unknown
		? Size extends unknown
			? Size extends 0
				? never
				: [IsInteger<Size>, IsNegative<Size>, ArrayType] extends [true, false, Required<ArrayType>]
					? Chunk<ArrayType, UnwrapBrandedPrimitive<Size>> extends infer Result extends UnknownArray
						? ArrayType extends unknown[] ? Result : Readonly<{[Index in keyof Result]: Readonly<Result[Index]>}>
						: never
					: never
			: never
		: never;
}>;

/**
Builds fixed chunks for fixed-length tuples, or widens arrays and rest tuples. Checking the spread keeps a literal length on an array from making it a fixed tuple.

A size of one maps positions directly to avoid repeated tuple slicing and accumulator copies. Larger sizes split the tuple once per complete chunk.
*/
type Chunk<ArrayType extends UnknownArray, Size extends number> = number extends [...ArrayType]['length']
	? Array<Array<ArrayType[number]>>
	: Size extends 1
		? {-readonly [Index in keyof ArrayType]: [ArrayType[Index]]}
		: '499' extends keyof ArrayType
			? `${Size}` extends keyof TupleOf<51>
				? ChunkTupleInBlocks<ArrayType, Size>
				: ChunkTuple<ArrayType, Size>
			: ChunkTuple<ArrayType, Size>;

type ChunkBlock<Elements extends UnknownArray> = [...Elements, ...Elements, ...Elements, ...Elements, ...Elements, ...Elements, ...Elements, ...Elements];

// A block contains whole chunks. Split large tails once per block, then process its short fixed prefix.
type ChunkTupleInBlocks<ArrayType extends UnknownArray, Size extends number, Block extends UnknownArray = ChunkBlock<TupleOf<Size>>, Result extends unknown[][] = []> =
	`${Block['length']}` extends keyof ArrayType
		? ArrayType extends readonly [...Block, ...infer Rest]
			? ArrayType extends readonly [...infer Prefix, ...Rest]
				? ChunkTuple<Prefix, Size> extends infer Groups extends unknown[][]
					? ChunkTupleInBlocks<Rest, Size, Block, [...Result, ...Groups]>
					: never
				: never
			: never
		: ChunkTuple<ArrayType, Size, Result>;

/**
Split off complete chunks until the remaining tuple fits in one chunk.
*/
type ChunkTuple<ArrayType extends UnknownArray, Size extends number, Result extends unknown[][] = []> = ArrayType extends readonly []
	? Result
	// Check the index after the first chunk before building a prefix that could be larger than the input.
	: `${Size}` extends keyof ArrayType
		// Use the prefix length to infer the remainder, then use that remainder to infer the actual chunk.
		? ArrayType extends readonly [...TupleOf<Size>, ...infer Rest]
			? ArrayType extends readonly [...infer FirstChunk, ...Rest]
				? ChunkTuple<Rest, Size, [...Result, FirstChunk]>
				: never
			: never
		: [...Result, [...ArrayType]];

export {};
