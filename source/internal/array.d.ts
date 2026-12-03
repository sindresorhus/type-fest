import type {ExtendsStrict} from '../extends-strict.d.ts';
import type {IsAny} from '../is-any.d.ts';
import type {IsEqual} from '../is-equal.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {Not} from '../not.d.ts';
import type {Or} from '../or.d.ts';
import type {PropertyValue} from '../property-value.d.ts';
import type {_SplitOnRestElement} from '../split-on-rest-element.d.ts';
import type {TupleOf} from '../tuple-of.d.ts';
import type {UnknownArray} from '../unknown-array.d.ts';
import type {IfNotAnyOrNever} from './type.d.ts';

/**
Properties added to an array or tuple, excluding standard array properties and numeric positions.
*/
export type ArrayMetadata<Array_ extends UnknownArray> = Pick<Array_, Exclude<keyof Array_, keyof unknown[] | `${number}`>>;

/**
Infer the underlying array separately when the input has extra properties.
*/
export type ArrayWithoutMetadata<Array_ extends UnknownArray> = keyof ArrayMetadata<Array_> extends never
	? Array_
	: Array_ extends (infer Underlying extends UnknownArray) & ArrayMetadata<Array_> ? Underlying : Array_;

/**
Checks for a fixed length without a number index signature. A declared numeric key is not an index signature.
*/
export type IsFixedArrayWithoutIndexSignature<Array_ extends UnknownArray> = number extends keyof Array_ | Array_['length'] ? false : true;

/**
Provides a tuple shape for positional operations, including fixed-length arrays that lack a number index signature.
*/
export type ArrayForTupleOperations<Array_ extends UnknownArray> = IsFixedArrayWithoutIndexSignature<Array_> extends true
	? ReadPositions<TupleOf<Array_['length']>, Array_>
	: ArrayWithoutMetadata<Array_>;

/**
Compare the given element type and item type exactly, or by assignability in either direction when `Distribute` is `true`.

Returns `true` if they match certainly, `boolean` if they only possibly match, and `false` if they do not match.
*/
export type IsEqualOrExtend<Type, Item, Distribute extends boolean> =
	// Exact comparisons do not need the distribution guard.
	(Distribute extends true ? Not<IsNever<Type>> : false) extends true
		? Type extends unknown // Distribute element
			// `any` is assignable both ways to anything, which would make any element match, so an `any` on only one side is a possible match, not a certain one.
			? Or<IsAny<Type>, IsAny<Item>> extends true
				? IsEqual<Type, Item> extends true ? true : boolean
				// `true` if both extend each other, `boolean` if only one extends the other, and `false` if neither does.
				: ExtendsStrict<Type, Item> | ExtendsStrict<Item, Type>
			: never
		: IsEqual<Type, Item>;

/**
Returns the static, fixed-length portion of the given array, excluding variable-length parts.

Known limitations:
- A tuple with a leading rest element, such as `[...string[], 1, 2]`, has its fixed part at the other end, which this does not reach, so the result is `[]` rather than `[1, 2]`.

@example
```
type A = [string, number, boolean, ...string[]];
type B = StaticPartOfArray<A>;
//=> [string, number, boolean]
```
*/
export type StaticPartOfArray<Array_ extends UnknownArray> =
	Array_ extends unknown
		? number extends Array_['length']
			? PrefixKeys extends keyof Array_
				? SplitLeadingRequiredChunks<Array_> extends [infer Head extends UnknownArray, infer Rest extends UnknownArray]
					? ReadStaticPart<Rest, Head>
					: never
				: ReadStaticPart<Array_>
			: Array_
		: never; // Should never happen

type ReadStaticPart<Array_ extends UnknownArray, Result extends UnknownArray = []> = Array_ extends readonly [infer First, ...infer Rest]
	? ReadStaticPart<Rest, [...Result, First]>
	: Result;

type PrefixChunk = TupleOf<50>;
type PrefixKeys = keyof PrefixChunk & `${number}`;

/**
Splits off whole chunks of required positions before the rest element, leaving the remaining positions together.
*/
export type SplitLeadingRequiredChunks<Array_ extends UnknownArray> =
	// Read chunks only if the copy keeps the input's shape and declares all of the positions in a chunk.
	[PrefixKeys, [...Array_]] extends [keyof [...Array_], Array_]
		? ReadPrefixChunks<Array_>
		: [[], Array_];

/**
The callers handle the remaining prefix, the rest element, and the suffix.
*/
type ReadPrefixChunks<Array_ extends UnknownArray, Head extends UnknownArray = []> = PrefixKeys extends keyof Array_
	? Array_ extends readonly [...PrefixChunk, ...infer Rest]
		? ReadPrefixChunks<Rest, [...Head, ...ReadPositions<PrefixChunk, Array_>]>
		: [Head, Array_]
	: [Head, Array_];

/**
Reads positions from the input while keeping the result a tuple.
*/
export type ReadPositions<Positions extends UnknownArray, Array_ extends UnknownArray> = {
	[Key in keyof Positions]: Key extends keyof Array_
		? Array_[Key]
		// Without a number index signature, a canonical alias can only name a declared position.
		: number extends keyof Array_ ? never : PropertyValue<Array_, Key>;
};

/**
Returns the variable, non-fixed-length portion of the given array, excluding static-length parts.

Known limitations:
- A tuple with a leading rest element, such as `[...string[], 1, 2]`, is returned whole rather than reduced to `string[]`, because the fixed part is at the other end. See {@link StaticPartOfArray}.

@example
```
type A = [string, number, boolean, ...string[]];
type B = VariablePartOfArray<A>;
//=> string[]
```
*/
export type VariablePartOfArray<T extends UnknownArray> =
	T extends unknown
		? T extends readonly [...StaticPartOfArray<T>, ...infer U]
			? U
			: []
		: never; // Should never happen

/**
Set the given array to readonly if `IsReadonly` is `true`, otherwise set the given array to normal, then return the result.

@example
```
type ReadonlyStringArray = readonly string[];
type NormalStringArray = string[];

type ReadonlyResult = SetArrayAccess<NormalStringArray, true>;
//=> readonly string[]

type NormalResult = SetArrayAccess<ReadonlyStringArray, false>;
//=> string[]
```
*/
export type SetArrayAccess<T extends UnknownArray, IsReadonly extends boolean> =
	T extends readonly [...infer U]
		? IsReadonly extends true
			? readonly [...U]
			: [...U]
		: T;

/**
The largest length the array can have, including its optional elements.

`T['length']` is a union such as `1 | 2` for `[string, number?]`, which breaks index arithmetic that needs a single length.

@example
```
type A = MaxLength<[string, number?]>;
//=> 2
```
*/
export type MaxLength<Array_ extends UnknownArray> = Required<Array_>['length'];

/**
Returns whether the given array has no statically known element at either end, so it can be shorter than any given index.

@example
```
type A = HasNoStaticElements<string[]>;
//=> true

type B = HasNoStaticElements<[...string[], 1, 2]>;
//=> false

type C = HasNoStaticElements<[1, 2, ...string[]]>;
//=> false
```
*/
export type HasNoStaticElements<Array_ extends UnknownArray> = Array_ extends readonly [unknown, ...unknown[]]
	? false
	: Array_ extends readonly [...unknown[], unknown]
		? false
		: true;

/**
Returns whether the given array is an array of unknown length, such as `string[]`, rather than a tuple. A tuple with a rest element still has fixed elements, so it is not one.

@example
```
type A = IsArrayOfUnknownLength<string[]>;
//=> true

type B = IsArrayOfUnknownLength<[1?, ...string[]]>;
//=> false

type C = IsArrayOfUnknownLength<[...string[], 1]>;
//=> false
```
*/
export type IsArrayOfUnknownLength<Array_ extends UnknownArray> = number extends Array_['length']
	? '0' extends keyof Array_
		? false
		: Array_ extends readonly [...unknown[], unknown]
			? false
			: true
	: false;

/**
Transforms a tuple type by replacing its rest element with a single element that has the same type as the rest element, while keeping all the non-rest elements intact.

@example
```
type A = CollapseRestElement<[string, string, ...number[]]>;
//=> [string, string, number]

type B = CollapseRestElement<[...string[], number, number]>;
//=> [string, number, number]

type C = CollapseRestElement<[string, string, ...Array<number | bigint>]>;
//=> [string, string, number | bigint]

type D = CollapseRestElement<[string, number]>;
//=> [string, number]
```

Note: Optional modifiers (`?`) are removed from elements. Explicitly declared `undefined` is preserved.

@example
```
// Optional elements become required.
type A = CollapseRestElement<[string?, string?, ...number[]]>;
//=> [string, string, number]

// Explicitly declared `undefined` is preserved.
type B = CollapseRestElement<[(string | undefined)?, (string | undefined)?, ...number[]]>;
//=> [string | undefined, string | undefined, number]
```
*/
export type CollapseRestElement<TArray extends UnknownArray> = IfNotAnyOrNever<TArray, {ifNot: _CollapseRestElement<TArray>}>;

type _CollapseRestElement<Array_ extends UnknownArray> = Array_ extends unknown // For distributing `Array_`
	// The splitter preserves explicitly declared `undefined` when removing optional modifiers.
	? _SplitOnRestElement<Array_, {preserveOptionalModifier: false}> extends [infer Prefix extends UnknownArray, infer Rest extends UnknownArray, infer Suffix extends UnknownArray]
		// Add the element type of a rest array between the fixed prefix and suffix.
		? [...Prefix, ...Rest extends readonly [] ? [] : [Rest[number]], ...Suffix]
		: never
	: never;

/**
Returns the count of elements in the given list that are exactly equal to the given search type.

Note: The variable part of the list and everything after it is ignored.

@example
```
type StaticList = [string, 1, 'Hello', number, 2, string, 1, boolean, 4, 1, 'bye'];

type A = CountExactInArray<StaticList, number>;
//=> 1

type B = CountExactInArray<StaticList, string>;
//=> 2

type C = CountExactInArray<StaticList, 1>;
//=> 3

type VariableList = [string, number, 1, string, ...string[], number, 1, string, 2];

type D = CountExactInArray<VariableList, string>;
//=> 2

type E = CountExactInArray<VariableList, 1>;
//=> 1

type F = CountExactInArray<VariableList, 2>;
//=> 0
```
*/
export type CountExactInArray<List extends UnknownArray, SearchType, Count extends unknown[] = []> =
	IsNever<List> extends true
		? Count['length']
		// Match the required prefix directly so each union member keeps its own count, stopping at optional and rest elements.
		: List extends readonly [infer Head, ...infer Tail]
			? CountExactInArray<Tail, SearchType, IsEqual<Head, SearchType> extends true ? [...Count, unknown] : Count>
			: Count['length'];

/**
Drops a required prefix in one match, falling back to element-wise traversal for optional positions.
*/
export type DropLeadingElementsFromFixedArray<ArrayType extends UnknownArray, Count extends number, Exhausted extends UnknownArray> =
	// Check the exact length so building a tuple cannot truncate a fractional index.
	[TupleOf<Count>['length'], ArrayType] extends [Count, readonly [...TupleOf<Count>, ...infer Remaining]]
		? Remaining
		: SplitOptionalTuple<ArrayType, Count> extends infer Parts
			? [Parts] extends [never]
				? DropLeadingElements<ArrayType, Count, Exhausted>
				: Parts extends [UnknownArray, infer Remaining extends UnknownArray] ? Remaining : never
			: never;

/**
Splits a fixed tuple at an optional position without losing declared element values or optional modifiers.
*/
export type SplitOptionalTuple<ArrayType extends UnknownArray, Count extends number> =
	[TupleOf<Count>['length'], [...ArrayType], ArrayType] extends [Count, ArrayType, readonly [...Partial<TupleOf<Count>>, ...infer Rest]]
		? ArrayType extends readonly [...infer Prefix, ...Rest]
			? MaxLength<Prefix> extends Count ? [Prefix, Rest] : never
			: never
		: never;

/**
The elements of an array once the given number of leading ones is removed. An optional element counts as a position too.

Returns `Exhausted` if the array ends before the count is reached.
*/
export type DropLeadingElements<ArrayType extends UnknownArray, Count extends number, Exhausted extends UnknownArray> =
	// Give the per-position walk its own tail-recursion budget.
	DropLeadingElementsRecursively<ArrayType, Count, Exhausted> extends infer Remaining extends UnknownArray ? Remaining : never;

type DropLeadingElementsRecursively<
	ArrayType extends UnknownArray,
	Count extends number,
	Exhausted extends UnknownArray,
	Counter extends unknown[] = [],
> = Counter['length'] extends Count
	? ArrayType
	: ArrayType extends readonly []
		? Exhausted
		: ArrayType extends readonly [unknown?, ...infer Rest]
			? DropLeadingElementsRecursively<Rest, Count, Exhausted, [...Counter, unknown]>
			: [];

export {};
