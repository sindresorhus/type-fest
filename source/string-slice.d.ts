import type {_UnwrapIfBranded} from './unwrap-branded-primitive.d.ts';
import type {StringLength} from './string-length.d.ts';
import type {Sum} from './sum.d.ts';
import type {Subtract} from './subtract.d.ts';
import type {GreaterThan} from './greater-than.d.ts';
import type {StringToNumber} from './string-to-number.d.ts';
import type {IsAny} from './is-any.d.ts';
import type {IsStringLiteral} from './is-string-literal.d.ts';
import type {Join} from './join.d.ts';
import type {ArraySlice} from './array-slice.d.ts';
import type {StringToArray} from './string-to-array.d.ts';
import type {TupleOf} from './tuple-of.d.ts';

/**
Returns a string slice of a given range.

Note: Slicing supplementary Unicode characters, such as emoji, depends on the TypeScript compiler and is not guaranteed to match JavaScript’s UTF-16 indexing in `String#slice()`.

@see {@link ArraySlice}

@example
```
import type {StringSlice} from 'type-fest';

type A = StringSlice<'abcde', 0, 2>;
//=> 'ab'

type B = StringSlice<'abcde', 1>;
//=> 'bcde'

type C = StringSlice<'abcde', 0, -1>;
//=> 'abcd'

type D = StringSlice<'abcde', -2, -1>;
//=> 'd'
```

@category String
*/
export type StringSlice<
	S extends string,
	Start extends number = never,
	End extends number = never,
> = IsAny<S> extends true
	? string
	: SliceString<
		_UnwrapIfBranded<S>,
		NormalizeBound<Start>,
		NormalizeBound<End>
	>;

// An `any` offset can be anywhere, even when its string interpolation matches a literal offset.
type NormalizeBound<Bound extends number> = IsAny<Bound> extends true ? number : _UnwrapIfBranded<Bound>;

// Brands describe the input and offsets, not the sliced text or its character offsets.
type SliceString<S extends string, Start extends number, End extends number> = CanSliceLiteral<S, Start, End> extends true
	? SliceLiteral<S, [Start] extends [never] ? 0 : Start, End>
	: CanSliceWithLength<S, Start, End> extends true
		? SliceLiteralWithLength<S, [Start] extends [never] ? 0 : Start, End>
		// ArraySlice can resolve empty ranges even when the input text is unknown.
		: ArraySlice<StringToArray<S>, Start, End> extends infer R extends readonly string[]
			? Join<R, ''>
			: never;

type SmallIndexKey = keyof TupleOf<1000> & `${number}`;

type IsPlainLiteral<Value extends string> = [Extract<Value, object>, IsStringLiteral<Value>] extends [never, true] ? true : false;

// Small nonnegative bounds can be used without knowing the total length.
type CanSliceLiteral<Value extends string, Start extends number, End extends number> =
	`${Start | End}` extends SmallIndexKey ? IsPlainLiteral<Value> : false;

type CanSliceWithLength<Value extends string, Start extends number, End extends number> =
	`${Start | End}` extends `${bigint}` ? IsPlainLiteral<Value> : false;

type NormalizeOffset<Offset extends number, Length extends number> = Offset extends unknown
	? `${Offset}` extends `-${string}`
		? Sum<Length, Offset> extends infer Position extends number
			? `${Position}` extends `-${string}` ? 0 : Position
			: never
		// Clamp the offset before building a counter, even when it is much larger than the text.
		: GreaterThan<Offset, Length> extends true ? Length : Offset
	: never;

// Count characters first so negative and large offsets can be clamped without building an array of the whole text.
type SliceLiteralWithLength<Value extends string, Start extends number, End extends number> =
	Value extends unknown
		? StringLength<Value> extends infer Length extends number
			? SliceLiteralPositions<Value, NormalizeOffset<Start, Length>, [End] extends [never] ? Length : NormalizeOffset<End, Length>>
			: never
		: never;

type SliceLiteralPositions<Value extends string, Start extends number, End extends number> =
	Start extends unknown
		? End extends unknown
			? Subtract<End, Start> extends infer Count extends number
				? `${Count}` extends `-${string}` ? '' : TakeByCount<DropByCount<Value, Start>, Count>
				: never
			: never
		: never;

// Count groups of ten instead of building a tuple with one entry per skipped character.
type DropByCount<Value extends string, Count extends number> =
	SplitCount<`${Count}`> extends [infer Groups extends number, infer Remainder extends number]
		? DropCharacters<Value, TupleOf<Groups>, TupleOf<Remainder>>
		: never;

type SplitCount<Count extends string, Prefix extends string = ''> = Count extends `${infer Digit extends number}${infer Rest}`
	? Rest extends ''
		? [Prefix extends '' ? 0 : StringToNumber<Prefix>, Digit]
		: SplitCount<Rest, `${Prefix}${Digit}`>
	: never;

// Match the start against the end to get the requested length without scanning the input.
type SliceLiteral<Value extends string, Start extends number, End extends number> =
	Start extends unknown
		? [End] extends [never]
			? DropByCount<Value, Start>
			: End extends unknown
				? TupleOf<End> extends [...TupleOf<Start>, ...infer Count]
					? TakeByCount<DropByCount<Value, Start>, Count['length']>
					: ''
				: never
		: never;

type TakeByCount<Value extends string, Count extends number> =
	SplitCount<`${Count}`> extends [infer Groups extends number, infer Remainder extends number]
		? TakeCharacters<Value, TupleOf<Groups>, TupleOf<Remainder>>
		: never;

// Skip complete groups without retaining their characters.
type DropCharacters<Value extends string, Groups extends unknown[], Count extends unknown[]> =
	Groups extends [unknown, ...infer Remaining]
		? Value extends `${string}${string}${string}${string}${string}${string}${string}${string}${string}${string}${infer Rest}` ? DropCharacters<Rest, Remaining, Count> : ''
		: Count extends [unknown, ...infer Remaining]
			? Value extends `${string}${infer Rest}` ? DropCharacters<Rest, [], Remaining> : ''
			: `${Value}`;

// Stop at the requested length or the end of the literal.
type TakeCharacters<Value extends string, Groups extends unknown[], Count extends unknown[], Result extends string = ''> =
	Groups extends [unknown, ...infer Remaining]
		? Value extends `${infer First}${infer Second}${infer Third}${infer Fourth}${infer Fifth}${infer Sixth}${infer Seventh}${infer Eighth}${infer Ninth}${infer Tenth}${infer Rest}`
			? TakeCharacters<Rest, Remaining, Count, `${Result}${First}${Second}${Third}${Fourth}${Fifth}${Sixth}${Seventh}${Eighth}${Ninth}${Tenth}`>
			: `${Result}${Value}`
		: Count extends [unknown, ...infer Remaining]
			? Value extends `${infer First}${infer Rest}` ? TakeCharacters<Rest, [], Remaining, `${Result}${First}`> : Result
			: Result;

export {};
