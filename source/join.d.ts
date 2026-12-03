import type {ArrayChunk} from './array-chunk.d.ts';
import type {_UnwrapIfBranded} from './unwrap-branded-primitive.d.ts';
import type {ArrayForTupleOperations, SplitLeadingRequiredChunks} from './internal/array.d.ts';
import type {NonNegativeIntegerSum} from './internal/numeric.d.ts';
import type {JoinableItem} from './internal/string.d.ts';
import type {IsAny} from './is-any.d.ts';
import type {_SplitOnRestElement} from './split-on-rest-element.d.ts';
import type {TupleOf} from './tuple-of.d.ts';

// `null` and `undefined` are treated uniquely in the built-in join method, in a way that differs from the default `toString` that would result in the type `${undefined}`. That's why we need to handle it specifically with this helper.
// @see https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/join#description
type JoinPart<Value extends JoinableItem> = Value extends undefined | null ? '' : _UnwrapIfBranded<Value>;

/**
Join an array of strings and/or numbers using the given string as a delimiter.

Use-case: Defining key paths in a nested object. For example, for dot-notation fields in MongoDB queries.

@example
```
import type {Join} from 'type-fest';

// Mixed (strings & numbers) items
const path1 = ['foo', 0, 'baz'].join('.') as Join<['foo', 0, 'baz'], '.'>;
//=> 'foo.0.baz'

// Only string items
const path2 = ['foo', 'bar', 'baz'].join('.') as Join<['foo', 'bar', 'baz'], '.'>;
//=> 'foo.bar.baz'

// Only number items
const path3 = [1, 2, 3].join('.') as Join<[1, 2, 3], '.'>;
//=> '1.2.3'

// Only bigint items
const path4 = [1n, 2n, 3n].join('.') as Join<[1n, 2n, 3n], '.'>;
//=> '1.2.3'

// Only boolean items
const path5 = [true, false, true].join('.') as Join<[true, false, true], '.'>;
//=> 'true.false.true'

// Contains nullish items
const path6 = ['foo', undefined, 'baz', null, 'xyz'].join('.') as Join<['foo', undefined, 'baz', null, 'xyz'], '.'>;
//=> 'foo..baz..xyz'

// Partial tuple shapes (rest param last)
const path7 = ['prefix'].join('.') as Join<['prefix', ...string[]], '.'>;
//=> 'prefix' | `prefix.${string}`

// Partial tuple shapes (rest param first)
const path8 = ['suffix'].join('.') as Join<[...string[], 'suffix'], '.'>;
//=> 'suffix' | `${string}.suffix`

// Tuples items with nullish unions
const path9 = ['hello', 'world'].join('.') as Join<['hello' | undefined, 'world' | null], '.'>;
//=> '.' | '.world' | 'hello.' | 'hello.world'
```

Note: Each optional element doubles the number of possible results, so a tuple with 16 or more optional elements makes TypeScript report that the union type is too complex to represent.

@category Array
@category Template literal
*/
export type Join<
	Items extends readonly JoinableItem[],
	Delimiter extends string,
> = Delimiter extends unknown
	// Select one delimiter for the whole recursion, so a union cannot mix separators in the result.
	? _UnwrapIfBranded<Delimiter> extends infer Separator extends string
		? Items extends unknown
			// Infer the positions from the array itself so a tuple tag cannot widen them.
			? ArrayForTupleOperations<Items> extends infer Parts extends readonly JoinableItem[]
				? JoinItems<Parts, Separator>
				: JoinItems<Items, Separator>
			: never
		: never
	: never;

// Distribute before selecting a traversal so a short union member cannot hide a wide tuple.
type JoinItems<Items extends readonly JoinableItem[], Delimiter extends string> = Items extends unknown
	? number extends Items['length']
		? JoinVariableLength<Items, Delimiter>
		// Walk short tuples directly to avoid the cost of checking their shape.
		: '5' extends keyof Items
			? Items extends readonly [...infer Elements extends JoinableItem[]]
				// Use direct indexing only when the inferred required tuple reconstructs the input.
				? Elements extends readonly [...JoinableItem[], JoinableItem] & Items
					? '989' extends keyof Elements ? JoinWideTuple<Elements, Delimiter> : JoinFixed<Elements, Delimiter>
					: '989' extends keyof Items ? JoinWidePrefix<Items, Delimiter> : JoinHelper<Items, Delimiter>
				: JoinHelper<Items, Delimiter>
			: JoinHelper<Items, Delimiter>
	: never;

// A wide fixed side has its own traversal budget, so split it off before joining.
type JoinVariableLength<Items extends readonly JoinableItem[], Delimiter extends string> = IsAny<Items> extends true
	? string
	: '989' extends keyof Items
		? JoinWideRest<Items, Delimiter>
		: Items extends readonly [...JoinableItem[], ...TupleOf<990, JoinableItem>]
			? JoinWideRest<Items, Delimiter>
			: JoinHelper<Items, Delimiter>;

type JoinWideRest<Items extends readonly JoinableItem[], Delimiter extends string> = [...Items] extends Items
	? _SplitOnRestElement<Items, {preserveOptionalModifier: true}> extends [
		infer Prefix extends JoinableItem[],
		infer Rest extends JoinableItem[],
		infer Suffix extends JoinableItem[],
	]
		? Prefix extends Required<Prefix>
			? JoinRequiredSides<Prefix, Rest, Suffix, Delimiter>
			: JoinWidePrefix<Items, Delimiter>
		: never
	: JoinHelper<Items, Delimiter>;

// Join the required prefix separately, then use the optional traversal for its remaining positions.
type JoinWidePrefix<Items extends readonly JoinableItem[], Delimiter extends string> = SplitLeadingRequiredChunks<Items> extends [
	infer Prefix extends JoinableItem[],
	infer Tail extends readonly JoinableItem[],
]
	? Prefix extends []
		? JoinHelper<Items, Delimiter>
		: JoinItems<Prefix, Delimiter> extends infer Joined extends string
			// An optional tail may be empty or may start with a hole. Only a present tail has a separator.
			? `${Joined}${Delimiter}${JoinHelper<Tail, Delimiter>}` | ([] extends Tail ? Joined : never)
			: never
	: never;

// An empty rest needs a separator only when both fixed sides have at least one item, even if they join to the empty string.
type JoinRequiredSides<
	Prefix extends JoinableItem[],
	Rest extends JoinableItem[],
	Suffix extends JoinableItem[],
	Delimiter extends string,
	Before extends string = JoinItems<Prefix, Delimiter>,
	After extends string = JoinItems<Suffix, Delimiter>,
> = `${Before}${Prefix extends [] ? '' : Suffix extends [] ? '' : Delimiter}${After}`
	| (Rest extends never[] ? never : `${Before}${Prefix extends [] ? '' : Delimiter}${string}${Suffix extends [] ? '' : Delimiter}${After}`);

// Join short chunks in order to keep the indexed traversal within the compiler's recursion budget.
type JoinWideTuple<Items extends readonly JoinableItem[], Delimiter extends string> =
	ArrayChunk<Items, 50> extends infer Chunks extends ReadonlyArray<readonly JoinableItem[]>
		? JoinChunks<Chunks, Delimiter>
		: never;

type JoinChunks<Chunks extends ReadonlyArray<readonly JoinableItem[]>, Delimiter extends string, Result extends string = ''> =
	Chunks extends readonly [infer First extends readonly JoinableItem[], ...infer Rest extends ReadonlyArray<readonly JoinableItem[]>]
		? JoinFixed<First, Delimiter> extends infer Joined extends string
			? Rest extends readonly []
				? `${Result}${Joined}`
				: JoinChunks<Rest, Delimiter, `${Result}${Joined}${Delimiter}`>
			: never
		: Result;

// Keep the tuple intact and read one position at a time instead of inferring a new tail on every step.
type JoinFixed<
	Items extends readonly JoinableItem[],
	Delimiter extends string,
	Index extends number = 0,
	Result extends string = '',
	NextIndex extends number = NonNegativeIntegerSum<Index, 1>,
> = NextIndex extends Items['length']
	? `${Result}${JoinPart<Items[Index]>}`
	: JoinFixed<Items, Delimiter, NextIndex, `${Result}${JoinPart<Items[Index]>}${Delimiter}`>;

type JoinHelper<
	Items extends readonly JoinableItem[],
	Delimiter extends string,
	// The joined items so far, each followed by the delimiter, are kept in `Result`, so the recursion over required items is in tail position and a long tuple does not hit the recursion limit.
	Result extends string = '',
	// Required trailing items are accumulated separately, so tuples with a leading rest element also use tail recursion.
	Suffix extends string = '',
> = Items extends readonly []
	? `${Result}${Suffix}`
	: Items extends readonly [JoinableItem?]
		? `${Result}${JoinPart<Items[0]>}${Suffix}`
		: Items extends readonly [
			infer First extends JoinableItem,
			...infer Tail extends readonly JoinableItem[],
		]
			? [] extends Tail
				// A rest element can contain no items, in which case there is no separator after the first item.
				? Tail extends readonly never[]
					? `${Result}${JoinPart<First>}${Suffix}`
					: `${Result}${JoinPart<First>}${Delimiter}${JoinHelper<Tail, Delimiter>}${Suffix}` | `${Result}${JoinPart<First>}${Suffix}`
				: JoinHelper<Tail, Delimiter, `${Result}${JoinPart<First>}${Delimiter}`, Suffix>
			: Items extends readonly [
				...infer Head extends readonly JoinableItem[],
				infer Last extends JoinableItem,
			]
				? [] extends Head
					? Head extends readonly never[]
						? `${Result}${JoinPart<Last>}${Suffix}`
						: `${Result}${JoinHelper<Head, Delimiter>}${Delimiter}${JoinPart<Last>}${Suffix}` | `${Result}${JoinPart<Last>}${Suffix}`
					: JoinHelper<Head, Delimiter, Result, `${Delimiter}${JoinPart<Last>}${Suffix}`>
				: '0' extends keyof Items
					? Items extends readonly [JoinableItem?, ...infer Tail extends readonly JoinableItem[]]
						// A fixed optional slot can be absent or a hole; making its read value required lets the same traversal account for both.
						? JoinHelper<[Items[0], ...Tail], Delimiter, Result, Suffix>
						: never
					: Items extends readonly never[]
						? `${Result}${Suffix}`
						: `${Result}${string}${Suffix}`;

export {};
