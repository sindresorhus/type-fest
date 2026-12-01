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
	: CanSliceLiteral<S, Start, End> extends true
		? SliceLiteral<S, [Start] extends [never] ? 0 : Start, End>
		// ArraySlice can resolve empty ranges even when the input text is unknown.
		: ArraySlice<StringToArray<S>, Start, End> extends infer R extends readonly string[]
			? Join<R, ''>
			: never;

// Nonnegative bounds below 1000 keep the count tuples small. The fallback handles normalization and open templates.
type CanSliceLiteral<Value extends string, Start extends number, End extends number> =
	[End] extends [never]
		? false
		: `${Start | End}` extends keyof TupleOf<1000>
			? [Extract<Value, object>, IsStringLiteral<Value>] extends [never, true] ? true : false
			: false;

// Match the start against the end to get the requested length without scanning the input.
type SliceLiteral<Value extends string, Start extends number, End extends number> =
	Start extends unknown
		? End extends unknown
			? TupleOf<End> extends [...TupleOf<Start>, ...infer Count]
				? TakeCharacters<DropCharacters<Value, TupleOf<Start>>, Count>
				: ''
			: never
		: never;

type TenPositions = TupleOf<10>;

// Skip complete groups without retaining their characters.
type DropCharacters<Value extends string, Count extends unknown[]> =
	Count extends [...TenPositions, ...infer Remaining]
		? Value extends `${string}${string}${string}${string}${string}${string}${string}${string}${string}${string}${infer Rest}` ? DropCharacters<Rest, Remaining> : ''
		: Count extends [unknown, ...infer Remaining]
			? Value extends `${string}${infer Rest}` ? DropCharacters<Rest, Remaining> : ''
			: Value;

// Stop at the requested length or the end of the literal.
type TakeCharacters<Value extends string, Count extends unknown[], Result extends string = ''> =
	Count extends [...TenPositions, ...infer Remaining]
		? Value extends `${infer First}${infer Second}${infer Third}${infer Fourth}${infer Fifth}${infer Sixth}${infer Seventh}${infer Eighth}${infer Ninth}${infer Tenth}${infer Rest}`
			? TakeCharacters<Rest, Remaining, `${Result}${First}${Second}${Third}${Fourth}${Fifth}${Sixth}${Seventh}${Eighth}${Ninth}${Tenth}`>
			: `${Result}${Value}`
		: Count extends [unknown, ...infer Remaining]
			? Value extends `${infer First}${infer Rest}` ? TakeCharacters<Rest, Remaining, `${Result}${First}`> : Result
			: Result;

export {};
