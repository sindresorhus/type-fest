import {expectTypeOf} from 'nz';
import type {FixedLengthArray, ArraySlice, NegativeInfinity, Opaque, PositiveInfinity, StringRepeat, StringSlice, Tagged, TupleOf} from '../index.d.ts';

expectTypeOf<ArraySlice<[0, 1, 2, 3]>>().toBe<[0, 1, 2, 3]>();
expectTypeOf<[0, 1, 2] | [0, 1, 2, 3]>().toBe<ArraySlice<[0, 1, 2] | [0, 1, 2, 3], 0>>();
expectTypeOf<[0, 1] | [3, 2]>().toBe<ArraySlice<[0, 1, 2] | [3, 2, 1, 0], 0, 2>>();
expectTypeOf<ArraySlice<[0, 1, 2, 3]>>().toBe<[0, 1, 2, 3]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], 1>>().toBe<[1, 2, 3]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], 1, 2>>().toBe<[1]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], 1, -1>>().toBe<[1, 2]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -1, -1>>().toBe<[]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -2, -1>>().toBe<[2]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -100>>().toBe<[0, 1, 2, 3]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -100, 4>>().toBe<[0, 1, 2, 3]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -100, 3>>().toBe<[0, 1, 2]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -100, -1>>().toBe<[0, 1, 2]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], 2, 1>>().toBe<[]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -10, 1>>().toBe<[0]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], 0, -3>>().toBe<[0]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], 0, -4>>().toBe<[]>();
expectTypeOf<ArraySlice<[], -10, 1>>().toBe<[]>();
expectTypeOf<ArraySlice<[]>>().toBe<[]>();

expectTypeOf<ArraySlice<[...string[], 1, 2]>>().toBe<[...string[], 1, 2]>();
expectTypeOf<ArraySlice<[...string[], 1, 2], 0>>().toBe<[...string[], 1, 2]>();
expectTypeOf<ArraySlice<[...string[], 1, 2], 0, 2>>().toBe<[string | 1 | 2, string | 1 | 2]>();
expectTypeOf<ArraySlice<[...string[], 1, 2], 1, 4>>().toBe<[string | 1 | 2, string | 1 | 2, string | 1 | 2]>();

expectTypeOf<ArraySlice<[1, 2, 3, ...string[]]>>().toBe<[1, 2, 3, ...string[]]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[]], 0>>().toBe<[1, 2, 3, ...string[]]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[]], 0, 3>>().toBe<[1, 2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[]], 1, 5>>().toBe<[2, 3, string, string]>();

expectTypeOf<ArraySlice<[1, 2, 3, ...string[], 4, 5]>>().toBe<[1, 2, 3, ...string[], 4, 5]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[], 4, 5], 0>>().toBe<[1, 2, 3, ...string[], 4, 5]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[], 4, 5], 1, 5>>().toBe<[2, 3, string | 4 | 5, string | 4 | 5]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[], 4, 5], 0>>().toBe<[1, 2, 3, ...string[], 4, 5]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[], 4, 5], 1>>().toBe<[2, 3, ...string[], 4, 5]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[], 4, 5], 3>>().toBe<[...string[], 4, 5]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[], 4, 5], 10>>().toBe<[...string[], 4, 5]>();
expectTypeOf<ArraySlice<string[] & {0: 'first'}, 0>>().toBe<string[]>();
expectTypeOf<ArraySlice<any, 0>>().toBe<any[]>();

// Unions
// Array is union
expectTypeOf<[0, 1, 2] | ['a', 'b', 'c', 'd']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 0>>(); // Positive start, no end
expectTypeOf<[1, 2] | ['c', 'd']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], -2>>(); // Negative start, no end
expectTypeOf<[0, 1] | ['a', 'b']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 0, 2>>(); // Positive start, positive end
expectTypeOf<[1] | ['c']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], -2, -1>>(); // Negative start, negative end
expectTypeOf<[0, 1] | ['b']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], -3, 2>>(); // Negative start, positive end
expectTypeOf<[1] | ['b', 'c']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 1, -1>>(); // Positive start, negative end

// Start is union
expectTypeOf<[1, 2, 3] | [2, 3]>().toBe<ArraySlice<[0, 1, 2, 3], 1 | -2>>(); // Positive/Negative start, no end
expectTypeOf<[2] | [1, 2]>().toBe<ArraySlice<[0, 1, 2, 3], 2 | -3, 3>>(); // Positive/Negative start, positive end
expectTypeOf<[2] | [0, 1, 2]>().toBe<ArraySlice<[0, 1, 2, 3], 0 | -2, -1>>(); // Positive/Negative start, negative end

// End is union
expectTypeOf<[0] | [0, 1]>().toBe<ArraySlice<[0, 1, 2, 3], 0, 1 | -2>>(); // Positive start, positive/negative end
expectTypeOf<[] | [2]>().toBe<ArraySlice<[0, 1, 2, 3], -2, 2 | -1>>(); // Negative start, positive/negative end

// Array and start are unions
expectTypeOf<[1, 2] | [2] | ['b', 'c', 'd'] | ['d']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 1 | -1>>(); // Positive/Negative start, no end
expectTypeOf<[1] | ['b'] | []>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 1 | -2, 2>>(); // Positive/Negative start, positive end
expectTypeOf<[0, 1] | [1] | ['a', 'b', 'c'] | ['c']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 0 | -2, -1>>(); // Positive/Negative start, negative end

// Array and end are unions
expectTypeOf<[2] | [] | ['c']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 2, 3 | -1>>(); // Positive start, positive/negative end
expectTypeOf<[0, 1, 2] | [0] | ['b', 'c'] | ['b']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], -3, 3 | -2>>(); // Negative start, positive/negative end

// Start and end are unions
// Positive/Negative start, positive/negative end
expectTypeOf<[0, 1] | [0, 1, 2] | [] | [1] | [1, 2]>().toBe<ArraySlice<[0, 1, 2, 3], -5 | 0 | 1, -2 | 0 | 3>>();

// Array, start and end are unions
// Positive/Negative start, positive/negative end
expectTypeOf<[1] | [1, 2] | [0, 1] | [0, 1, 2] | ['a', 'b', 'c', 'd'] | ['a', 'b', 'c'] | ['b', 'c'] | ['b', 'c', 'd']>().toBe<ArraySlice<[0, 1, 2] | ['a', 'b', 'c', 'd'], 1 | -4, 4 | -1>>();

// Optional elements (https://github.com/sindresorhus/type-fest/issues/1090)
declare const withOptionalParameter: (a: number, b: string, isLast?: boolean) => void;
expectTypeOf<ArraySlice<Parameters<typeof withOptionalParameter>, 1>>().toBe<[string, (boolean | undefined)?]>();
expectTypeOf<ArraySlice<Parameters<typeof withOptionalParameter>, -2>>().toBe<[string, (boolean | undefined)?]>();
expectTypeOf<ArraySlice<Parameters<typeof withOptionalParameter>>>().toBe<[number, string, (boolean | undefined)?]>();
expectTypeOf<ArraySlice<Parameters<typeof withOptionalParameter>, 1, 2>>().toBe<[string]>();
expectTypeOf<ArraySlice<Parameters<typeof withOptionalParameter>, 3>>().toBe<[]>();
expectTypeOf<ArraySlice<[number, string?, boolean?], 1>>().toBe<[string?, boolean?]>();
expectTypeOf<ArraySlice<[number?, string?], 0>>().toBe<[number?, string?]>();
expectTypeOf<ArraySlice<[number, string?], -1>>().toBe<[string?]>();
expectTypeOf<ArraySlice<[number, string?], 1, 2>>().toBe<[string?]>();
expectTypeOf<ArraySlice<readonly [number, string?, boolean?], 1>>().toBe<readonly [string?, boolean?]>();

// A variable-length array can be shorter than the requested range, so the slice keeps an unknown length.
expectTypeOf<ArraySlice<number[], 0, -1>>().toBe<number[]>();
expectTypeOf<ArraySlice<number[], -2>>().toBe<number[]>();
expectTypeOf<ArraySlice<number[], 1, 3>>().toBe<number[]>();
expectTypeOf<ArraySlice<number[], 0, 2>>().toBe<number[]>();
expectTypeOf<ArraySlice<readonly number[], 1, 3>>().toBe<readonly number[]>();
expectTypeOf<ArraySlice<Array<number | string>, 1, 3>>().toBe<Array<number | string>>();

// A `readonly` array keeps its `readonly` modifier no matter which branch produces the slice.
expectTypeOf<ArraySlice<readonly number[]>>().toBe<readonly number[]>();
expectTypeOf<ArraySlice<readonly number[], 0>>().toBe<readonly number[]>();
expectTypeOf<ArraySlice<readonly number[], 2>>().toBe<readonly number[]>();
expectTypeOf<ArraySlice<readonly number[], -2>>().toBe<readonly number[]>();
expectTypeOf<ArraySlice<number[]>>().toBe<number[]>();
expectTypeOf<ArraySlice<number[], 2>>().toBe<number[]>();

expectTypeOf<ArraySlice<readonly [1, 2, 3]>>().toBe<readonly [1, 2, 3]>();
expectTypeOf<ArraySlice<readonly [1, 2, 3], 1>>().toBe<readonly [2, 3]>();
expectTypeOf<ArraySlice<readonly [1, 2, 3], 0, 2>>().toBe<readonly [1, 2]>();
expectTypeOf<ArraySlice<readonly [1, 2, 3], -1>>().toBe<readonly [3]>();
expectTypeOf<ArraySlice<readonly [1, 2, 3], 3>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly [1, 2, 3], 1, 1>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly [], 0>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly [1, 2, 3, ...string[]], 1, 2>>().toBe<readonly [2]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[]], 1, 2>>().toBe<[2]>();

// An array with a statically known prefix still produces a fixed-length slice.
expectTypeOf<ArraySlice<[...string[], 1, 2], 0, 2>>().toBe<[string | 1 | 2, string | 1 | 2]>();

// A non-literal index can be any value, so the slice can start or end anywhere and its length is unknown.
expectTypeOf<ArraySlice<[0, 1, 2, 3, 4], number>>().toBe<Array<0 | 1 | 2 | 3 | 4>>();
expectTypeOf<ArraySlice<[0, 1, 2, 3, 4], number, 4>>().toBe<Array<0 | 1 | 2 | 3 | 4>>();
expectTypeOf<ArraySlice<readonly [0, 1, 2, 3, 4], number>>().toBe<ReadonlyArray<0 | 1 | 2 | 3 | 4>>();

// A negative `End` is resolved against the longest length a tuple with optional elements can have, so the result is that longest-case slice. See the known limitation in the docs.
declare const optionalTailNegativeEnd: ArraySlice<[1, 2?], 0, -1>;
expectTypeOf(optionalTailNegativeEnd).toBe<[1]>();

declare const allOptionalNegativeEnd: ArraySlice<[1?, 2?], 0, -1>;
expectTypeOf(allOptionalNegativeEnd).toBe<[1?]>();

// A fractional index truncates toward zero at runtime, but the range is resolved through the tuple helpers, which have no answer for a decimal, so the whole slice comes out as `never`. The runtime answers `[1, 2, 3].slice(1.5)` with `[2, 3]` and `[1, 2, 3, 4].slice(0, 2.5)` with `[1, 2]`. Round the index before passing it, or use `StringSlice` for a string.
expectTypeOf<ArraySlice<[1, 2, 3], 1.5>>().toBe<never>();
expectTypeOf<ArraySlice<[1, 2, 3, 4], 0, 2.5>>().toBe<never>();

// Empty ranges remain empty even when the source length is unknown.
expectTypeOf<ArraySlice<string[], 2, 1>>().toBe<[]>();
expectTypeOf<ArraySlice<readonly [1, ...string[]], 2, 2>>().toBe<readonly []>();
expectTypeOf<ArraySlice<string[], 0, 0>>().toBe<[]>();

// An omitted start still defaults to zero when an end is supplied.
expectTypeOf<ArraySlice<[1, 2, ...string[]], never, 2>>().toBe<[1, 2]>();

// An index of `1e21` or more is printed in exponential notation, and is still clamped to the length.
declare const exponentEnd: ArraySlice<[1, 2, 3], 1, 1e21>;
expectTypeOf(exponentEnd).toBe<[2, 3]>();

declare const exponentEndFromStart: ArraySlice<[1, 2, 3], 0, 1e21>;
expectTypeOf(exponentEndFromStart).toBe<[1, 2, 3]>();

declare const exponentStart: ArraySlice<[1, 2, 3], 1e21>;
expectTypeOf(exponentStart).toBe<[]>();

declare const negativeExponentStart: ArraySlice<[1, 2, 3], -1e21>;
expectTypeOf(negativeExponentStart).toBe<[1, 2, 3]>();

declare const negativeExponentEnd: ArraySlice<[1, 2, 3], 0, -1e21>;
expectTypeOf(negativeExponentEnd).toBe<[]>();

// A negative index counts back from the end, like `Array#slice()` (https://github.com/sindresorhus/type-fest/issues/1325)
expectTypeOf<ArraySlice<readonly [1, 2, 3, 4], -2, -1>>().toBe<readonly [3]>();
expectTypeOf<ArraySlice<readonly ['a', 3], -2, -1>>().toBe<readonly ['a']>();
expectTypeOf<ArraySlice<readonly ['a', 3], -3, 2>>().toBe<readonly ['a', 3]>();
expectTypeOf<ArraySlice<readonly ['a', 3], 1, -2>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly ['a', 3], -1, -1>>().toBe<readonly []>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -4>>().toBe<[0, 1, 2, 3]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -4, -1>>().toBe<[0, 1, 2]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], -3, 3>>().toBe<[1, 2]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3], 1, -4>>().toBe<[]>();

// A negative index on an array without a fixed length gives an array of unknown length instead of `[]`. This can be wider than the runtime result, for example `[...string[], 1, 2]` sliced from `-2` is always `[1, 2]`.
expectTypeOf<ArraySlice<string[], -2, -1>>().toBe<string[]>();
expectTypeOf<ArraySlice<unknown[], -1>>().toBe<unknown[]>();
expectTypeOf<ArraySlice<any[], -2>>().toBe<any[]>();
expectTypeOf<ArraySlice<readonly any[], -2, -1>>().toBe<readonly any[]>();
expectTypeOf<ArraySlice<any, -2>>().toBe<any[]>();
expectTypeOf<ArraySlice<any, 3>>().toBe<unknown[]>();
expectTypeOf<ArraySlice<[1, 2, ...string[]], -2, -1>>().toBe<Array<string | 1 | 2>>();
expectTypeOf<ArraySlice<[...string[], 1, 2], -2>>().toBe<Array<string | 1 | 2>>();
expectTypeOf<ArraySlice<readonly [1, ...string[]], -1>>().toBe<ReadonlyArray<string | 1>>();

// `never` is an empty union of arrays, so its slice is `never` too.
expectTypeOf<ArraySlice<never, -2>>().toBe<never>();

// Enum offsets have the same range as their numeric values.
enum SlicePosition {
	BeforeEnd = -1,
	Start = 0,
	Middle = 1,
	End = 2,
}
expectTypeOf<ArraySlice<[1, 2, 3], SlicePosition.Middle>>().toBe<[2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3], 0, SlicePosition.End>>().toBe<[1, 2]>();
expectTypeOf<ArraySlice<[1, 2, 3], SlicePosition.BeforeEnd>>().toBe<[3]>();

declare enum RuntimeSlicePosition {
	Value,
}
expectTypeOf<ArraySlice<readonly [1, 2, 3], SlicePosition.Middle, SlicePosition.End>>().toBe<readonly [2]>();
expectTypeOf<ArraySlice<[1, 2, 3], SlicePosition.Start, SlicePosition.Start>>().toBe<[]>();
expectTypeOf<ArraySlice<[1, 2, 3], SlicePosition.End, SlicePosition.Middle>>().toBe<[]>();
expectTypeOf<ArraySlice<[1, 2, 3], SlicePosition.Middle, SlicePosition.BeforeEnd>>().toBe<[2]>();
expectTypeOf<ArraySlice<[1, 2, 3], SlicePosition.Middle | SlicePosition.End>>().toBe<[2, 3] | [3]>();
expectTypeOf<ArraySlice<[1, 2, 3], 0, SlicePosition.Middle | SlicePosition.End>>().toBe<[1] | [1, 2]>();
expectTypeOf<ArraySlice<[1, 2?, 3?], SlicePosition.Middle, SlicePosition.End>>().toBe<[2?]>();
expectTypeOf<ArraySlice<[1, 2, 3, ...string[]], SlicePosition.Middle, SlicePosition.End>>().toBe<[2]>();
expectTypeOf<ArraySlice<string[], SlicePosition.Middle, SlicePosition.End>>().toBe<string[]>();
expectTypeOf<ArraySlice<[1, 2, 3], RuntimeSlicePosition.Value>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySlice<[undefined, any, never, unknown], SlicePosition.Middle, SlicePosition.End>>().toBe<[any]>();
expectTypeOf<ArraySlice<never, SlicePosition.Middle>>().toBe<never>();

// Branded offsets retain their known numeric values when selecting a range.
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<1, 'Index'>>>().toBe<[2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3, 4], Tagged<1, 'Index'>, Tagged<3, 'Index'>>>().toBe<[2, 3]>();

expectTypeOf<ArraySlice<readonly [1, 2, 3], Tagged<1, 'Index'>>>().toBe<readonly [2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3], never, Tagged<2, 'Index'>>>().toBe<[1, 2]>();
expectTypeOf<ArraySlice<[1, 2, 3, 4], Tagged<-3, 'Index'>, Tagged<-1, 'Index'>>>().toBe<[2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<0, 'Index'>, Tagged<0, 'Index'>>>().toBe<[]>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<3, 'Index'>, Tagged<1, 'Index'>>>().toBe<[]>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<-100, 'Index'>, Tagged<100, 'Index'>>>().toBe<[1, 2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<1e21, 'Index'>>>().toBe<[]>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<1.5, 'Index'>>>().toBe<never>();
expectTypeOf<ArraySlice<readonly [1, 2?, 3?], Tagged<1, 'Index'>, Tagged<2, 'Index'>>>().toBe<readonly [2?]>();
expectTypeOf<ArraySlice<[Tagged<'value', 'Element'>, 2], Tagged<0, 'Index'>, Tagged<1, 'Index'>>>().toBe<[Tagged<'value', 'Element'>]>();

expectTypeOf<ArraySlice<[1, 2, 3, 4], Opaque<1, 'Index'>, Opaque<3, 'Index'>>>().toBe<[2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<Tagged<1, 'Index'>, 'Validated'>>>().toBe<[2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3], 1 & {readonly __brand: unique symbol}>>().toBe<[2, 3]>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<0 | 1, 'Index'>, Tagged<1 | 2, 'Index'>>>().toBe<[1] | [1, 2] | [] | [2]>();
expectTypeOf<ArraySlice<[1, 2, 3] | readonly ['a', 'b'], Tagged<1, 'Index'>>>().toBe<[2, 3] | readonly ['b']>();

// Variadic and broad arrays retain their existing slice approximations.
expectTypeOf<ArraySlice<[1, 2, ...string[]], Tagged<1, 'Index'>>>().toBe<[2, ...string[]]>();
expectTypeOf<ArraySlice<readonly [1, 2, ...string[]], Tagged<1, 'Index'>, Tagged<2, 'Index'>>>().toBe<readonly [2]>();
expectTypeOf<ArraySlice<[...string[], 1, 2], Tagged<1, 'Index'>, Tagged<2, 'Index'>>>().toBe<[string | 1 | 2]>();
expectTypeOf<ArraySlice<readonly unknown[], Tagged<1, 'Index'>, Tagged<2, 'Index'>>>().toBe<readonly unknown[]>();
expectTypeOf<ArraySlice<any[], Tagged<1, 'Index'>, Tagged<2, 'Index'>>>().toBe<any[]>();
expectTypeOf<ArraySlice<never, Tagged<1, 'Index'>>>().toBe<never>();
expectTypeOf<ArraySlice<[1, 2, 3], Tagged<number, 'Index'>>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySlice<[1, 2, 3], any, Tagged<2, 'Index'>>>().toBe<Array<1 | 2 | 3>>();
// @ts-expect-error - A slice offset must be numeric.
expectTypeOf<ArraySlice<[1, 2, 3], unknown>>();

// String slicing delegates its normalized bounds to the array slice.
expectTypeOf<StringSlice<'abcd', Tagged<1, 'Index'>, Tagged<3, 'Index'>>>().toBe<'bc'>();

// Skipping a required prefix preserves the remaining values, including nested modifiers and brands.
type SliceItem = Tagged<{readonly id: 'row'}, 'Item'>;
expectTypeOf<ArraySlice<readonly [0, 1, SliceItem, {readonly enabled: true}], 2, 4>>()
	.toBe<readonly [SliceItem, {readonly enabled: true}]>();
expectTypeOf<ArraySlice<[null, undefined, any, never, unknown], 1, 4>>().toBe<[undefined, any, never]>();
expectTypeOf<ArraySlice<readonly [unknown, any, never], 1, 3>>().toBe<readonly [any, never]>();

// A prefix that crosses optional positions still keeps the remaining positions optional.
expectTypeOf<ArraySlice<readonly [1?, 2?, 3?], 2, 3>>().toBe<readonly [3?]>();
expectTypeOf<ArraySlice<[1?, 2?, 3?], 0, 2>>().toBe<[1?, 2?]>();
expectTypeOf<ArraySlice<[1, (2 | undefined)?, (3 | undefined)?], 1, 3>>().toBe<[(2 | undefined)?, (3 | undefined)?]>();

// A zero offset preserves the existing inference of arrays with a refined length.
expectTypeOf<ArraySlice<string[] & {length: 3}, 0, 1>>().toBe<[string?]>();

type SliceRows = Readonly<TupleOf<80, {readonly id: 'row'}>>;
expectTypeOf<ArraySlice<SliceRows, 20, 60>>().toBe<Readonly<TupleOf<40, {readonly id: 'row'}>>>();

function _sliceKnownValue<Value>(slice: ArraySlice<readonly [Value, number, boolean], 1, 2>): number {
	return slice[0];
}

function _sliceArrayResult<Value extends readonly unknown[], Start extends number, End extends number>(slice: ArraySlice<Value, Start, End>): readonly unknown[] {
	return slice;
}

// A generic start without an end stays within the instantiation depth limit.
function _sliceArrayFromStart<Value extends unknown[], Start extends number>(slice: ArraySlice<Value, Start>): readonly unknown[] {
	return slice;
}

declare function sliceConfiguration<const Value extends readonly unknown[], Start extends number, End extends number>(value: Value, start: Start, end: End): ArraySlice<Value, Start, End>;
const selectedConfiguration = sliceConfiguration(['skip', {enabled: true}, {count: 3}], 1, 3);
expectTypeOf(selectedConfiguration).toBe<readonly [{readonly enabled: true}, {readonly count: 3}]>();
// @ts-expect-error The selected array retains its readonly modifier.
selectedConfiguration[0] = {enabled: true};
// @ts-expect-error Nested values retain their own readonly modifiers.
selectedConfiguration[1].count = 4;
// @ts-expect-error The source must be an array.
expectTypeOf<ArraySlice<unknown, 1, 2>>();

// Distinct values verify the skipped prefix's boundary rather than only the output length.
type MarkedSliceRows = readonly [...TupleOf<60, {before: true}>, {id: 'first'}, {id: 'second'}, ...TupleOf<20, {after: true}>];
expectTypeOf<ArraySlice<MarkedSliceRows, 60, 62>>().toBe<readonly [{id: 'first'}, {id: 'second'}]>();
expectTypeOf<StringSlice<`${StringRepeat<'a', 60>}bc${StringRepeat<'d', 20>}`, 60, 62>>().toBe<'bc'>();

// An infinite end includes the rest element instead of materializing it.
expectTypeOf<ArraySlice<[1, ...string[]], 1, PositiveInfinity>>().toBe<string[]>();
expectTypeOf<ArraySlice<readonly [1, 2, ...string[], 3], 1, PositiveInfinity>>().toBe<readonly [2, ...string[], 3]>();
expectTypeOf<ArraySlice<[1, ...string[]], 0, PositiveInfinity>>().toBe<[1, ...string[]]>();

// Slicing past optional positions before a rest element removes those positions.
expectTypeOf<ArraySlice<[0?, ...string[]], 1>>().toBe<string[]>();
expectTypeOf<ArraySlice<readonly [1, 2?, ...string[]], 1>>().toBe<readonly [2?, ...string[]]>();
expectTypeOf<ArraySlice<[1, 2?, ...string[]], 2>>().toBe<string[]>();

function _constructRemainingValues<Value>(value: Value): ArraySlice<readonly [0, Value, Value], 1> {
	return [value, value];
}

declare function sliceRemaining<const Values extends readonly unknown[]>(values: Values): ArraySlice<Values, 1>;
const remainingRecords = sliceRemaining([0, {id: 'first'}, {id: 'second'}]);
expectTypeOf(remainingRecords).toBe<readonly [{readonly id: 'first'}, {readonly id: 'second'}]>();
// @ts-expect-error An otherwise valid value cannot replace a readonly position.
remainingRecords[0] = {id: 'first'};
// @ts-expect-error Only the two remaining positions are present.
const _outsideRemaining: unknown = remainingRecords[2];

// A bounded slice must still stop before the end of the remainder.
expectTypeOf<ArraySlice<readonly [0, {id: 'first'}, {id: 'second'}, {id: 'third'}], 1, 3>>()
	.toBe<readonly [{id: 'first'}, {id: 'second'}]>();

declare const optionalRemaining: ArraySlice<readonly [0, {id: 'first'}?, {id: 'second'}?], 1>;
expectTypeOf(optionalRemaining[0]?.id).toBe<'first' | undefined>();
expectTypeOf(optionalRemaining[1]?.id).toBe<'second' | undefined>();

// Copying a complete remainder keeps required sentinel-valued positions.
expectTypeOf<ArraySlice<readonly [0, undefined, unknown, never], 1>>().toBe<readonly [undefined, unknown, never]>();

function hasSecondRemaining<Value>(values: ArraySlice<readonly [0, Value] | readonly [0, Value, Value], 1>): values is readonly [Value, Value] {
	return values.length === 2;
}

declare const variableLengthRemainder: ArraySlice<readonly [0, {id: 'row'}] | readonly [0, {id: 'row'}, {id: 'row'}], 1>;
if (hasSecondRemaining(variableLengthRemainder)) {
	expectTypeOf(variableLengthRemainder[1].id).toBe<'row'>();
}

// Clamping either end of an empty tuple never creates elements, including when both offsets are unions.
expectTypeOf<ArraySlice<[], -3 | 0 | 3, -3 | 0 | 3>>().toBe<[]>();
expectTypeOf<ArraySlice<readonly [], -3 | 0 | 3, -3 | 0 | 3>>().toBe<readonly []>();

// Select a fixed-width header from a longer positional record without changing its element types.
type MessageRecord = readonly [version: 1, kind: 'request', identifier: string, flags: number, ...payload: TupleOf<40, Uint8Array>];
expectTypeOf<ArraySlice<MessageRecord, 0, 4>>().toBe<readonly [1, 'request', string, number]>();
expectTypeOf<ArraySlice<MessageRecord, 1, 4>>().toBe<readonly ['request', string, number]>();
expectTypeOf<ArraySlice<[string, number, boolean?, Date?], 0, 2>>().toBe<[string, number]>();
expectTypeOf<ArraySlice<[string, number, boolean?, Date?], 0, 3>>().toBe<[string, number, boolean?]>();

// Required prefixes preserve sentinel values and distribute input and offset unions.
expectTypeOf<ArraySlice<[any, unknown, never, undefined, 'tail'], 0, 4>>().toBe<[any, unknown, never, undefined]>();
expectTypeOf<ArraySlice<readonly ['a', 1, true, Date], 0, 1 | 2>>().toBe<readonly ['a'] | readonly ['a', 1]>();
expectTypeOf<ArraySlice<[0, 1, 2, 3] | readonly ['a', 'b', 'c', 'd'], 1, 3>>().toBe<[1, 2] | readonly ['b', 'c']>();
expectTypeOf<ArraySlice<[0, 1, 2, 3, 4], -4, -1>>().toBe<[1, 2, 3]>();

function makeHeaderSlice<Value>(value: Value): ArraySlice<[Value, number, boolean, Date], 0, 2> {
	return [value, 1];
}

function readHeaderValue<Value>(header: ArraySlice<readonly [Value, number, boolean, Date], 0, 2>): Value {
	return header[0];
}

const headerSlice = makeHeaderSlice({identifier: 'request'});
expectTypeOf(headerSlice).toBe<[{identifier: string}, number]>();
expectTypeOf(readHeaderValue(headerSlice)).toBe<{identifier: string}>();
headerSlice[1] = 2;
// @ts-expect-error Slicing a required prefix retains the element type.
headerSlice[1] = 'invalid';
declare const readonlyHeaderSlice: ArraySlice<MessageRecord, 0, 4>;
// @ts-expect-error A slice of a readonly record remains readonly.
readonlyHeaderSlice[2] = 'changed';
// @ts-expect-error Slicing only the header removes the payload positions.
expectTypeOf(readonlyHeaderSlice[4]);

// An uncertain variadic match must not widen the existing reads from a tuple with metadata.
function readAnnotatedPrefix<First, Second, Third>(values: ArraySlice<[First, Second, Third] & {tag: 'record'}, 0, 2>): First | Second | Third {
	return values[0];
}

function readAnnotatedPrefixLength<First, Second, Third>(values: ArraySlice<[First, Second, Third] & {tag: 'record'}, 0, 2>): 1 | 2 {
	return values.length;
}

// A tuple label does not affect the positions selected by a slice.
type TaggedSliceRow = Tagged<readonly ['key', 'first', 'second'?], 'Row'>;
expectTypeOf<ArraySlice<TaggedSliceRow, 1, 3>>().toBe<readonly ['first', 'second'?]>();
expectTypeOf<ArraySlice<TaggedSliceRow, -2>>().toBe<readonly ['first', 'second'?]>();
expectTypeOf<ArraySlice<Tagged<readonly [0, 1?, ...string[]], 'Row'>, 1, 2>>().toBe<readonly [1?]>();
expectTypeOf<ArraySlice<TaggedSliceRow>>().toBe<TaggedSliceRow>();

// Negative starts are clamped before adding the length, including optional positions and readonly tuples.
expectTypeOf<ArraySlice<readonly [0, 1, 2], -1 | -3 | -4>>().toBe<readonly [2] | readonly [0, 1, 2]>();
expectTypeOf<ArraySlice<readonly [0, 1?, 2?], -2>>().toBe<readonly [1?, 2?]>();

function makeNegativeSlice<Value>(value: Value): ArraySlice<readonly [0, Value, Value], -2> {
	return [value, value];
}

function _readNegativeSlice<Value>(value: ArraySlice<readonly [0, Value, Value], -2>): Value {
	return value[0];
}

const negativeSlice = makeNegativeSlice({id: 'tail'});
expectTypeOf(negativeSlice[0].id).toBe<string>();
// @ts-expect-error A readonly tuple stays readonly when its start counts back from the end.
negativeSlice[0] = {id: 'tail'};

declare const annotatedPrefix: ArraySlice<[string, number, boolean] & {tag: 'record'}, 0, 2>;
expectTypeOf(readAnnotatedPrefix<string, number, boolean>(annotatedPrefix)).toBe<string | number | boolean>();
expectTypeOf(readAnnotatedPrefixLength<string, number, boolean>(annotatedPrefix)).toBe<1 | 2>();

// Each slice branch preserves the input member's readonly access.
expectTypeOf<ArraySlice<readonly [1, 2?] | [3, 4, 5], 1, 2>>().toBe<readonly [2?] | [4]>();
expectTypeOf<ArraySlice<readonly string[] | [1, 2], 1, 1>>().toBe<readonly [] | []>();
expectTypeOf<ArraySlice<readonly [1, 2] | [3, 4], number>>().toBe<ReadonlyArray<1 | 2> | Array<3 | 4>>();

// Wide optional tuples can be sliced on either side of the same boundary.
type OptionalSlots = Partial<TupleOf<1100, 'option'>>;
type OptionalArguments = readonly [key: 'row', first?: 2 | undefined, ...options: OptionalSlots, final?: 'final'];
expectTypeOf<ArraySlice<OptionalArguments, 1100, 1103>>().toBe<readonly ['option'?, 'option'?, 'final'?]>();
expectTypeOf<ArraySlice<OptionalArguments, 0, 1100>>()
	.toBe<readonly ['row', (2 | undefined)?, ...Partial<TupleOf<1098, 'option'>>]>();

// A wide bounded slice of a rest tuple includes its remaining fixed positions and the indexed rest values.
expectTypeOf<ArraySlice<readonly ['header', ...string[]], 0, 1002>>().toBe<readonly ['header', ...TupleOf<1001, string>]>();
expectTypeOf<ArraySlice<['discard', 'begin', ...number[], 'suffix'], 1, 1003>>().toBe<['begin', ...TupleOf<1001, number | 'suffix'>]>();

// Negative infinity clamps to index zero even when the input length is unknown.
expectTypeOf<ArraySlice<readonly [1, ...string[]], NegativeInfinity>>().toBe<readonly [1, ...string[]]>();
expectTypeOf<ArraySlice<readonly [1, ...string[]], NegativeInfinity, 2>>().toBe<readonly [1, string]>();
expectTypeOf<ArraySlice<readonly [1, ...string[]], 1, NegativeInfinity>>().toBe<readonly []>();
expectTypeOf<ArraySlice<string[], number, NegativeInfinity>>().toBe<[]>();
expectTypeOf<ArraySlice<readonly [1, ...string[]], Tagged<NegativeInfinity, 'Start'>, PositiveInfinity>>().toBe<readonly [1, ...string[]]>();

// Some bounds always describe an empty slice, even when the other bound is unknown.
expectTypeOf<ArraySlice<readonly [1, ...string[]], PositiveInfinity, -1>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly [1, 2?], Tagged<PositiveInfinity, 'Start'>, number>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly [1, 2?], number, NegativeInfinity>>().toBe<readonly []>();
expectTypeOf<ArraySlice<[1, ...string[]], -1, 0>>().toBe<[]>();

// A numeric enum zero is the same exclusive endpoint as the plain zero.
enum SliceEndpoint {
	Beginning = 0,
}
expectTypeOf<ArraySlice<readonly [1, 2], number, SliceEndpoint.Beginning>>().toBe<readonly []>();

// Ordered negative offsets stay ordered when they are clamped to the beginning.
expectTypeOf<ArraySlice<number[], -1, -1>>().toBe<[]>();
expectTypeOf<ArraySlice<readonly [1, ...string[], 2], -1, -3>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly [1, ...string[]], Tagged<-1, 'Offset'>, Tagged<-3, 'Offset'>>>().toBe<readonly []>();
expectTypeOf<ArraySlice<readonly [1, ...string[]], -3, -1>>().toBe<ReadonlyArray<1 | string>>();

// A range wholly inside the declared prefix keeps each optional modifier and explicit `undefined`.
expectTypeOf<ArraySlice<readonly [tag?: string, ...flags: boolean[]], 0, 1>>().toBe<readonly [tag?: string]>();
expectTypeOf<ArraySlice<readonly [key: 1, tag?: string | undefined, ...flags: boolean[]], 1, 2>>().toBe<readonly [tag?: string | undefined]>();
expectTypeOf<ArraySlice<[key: 1, tag?: string, ...flags: boolean[]], 0, 2>>().toBe<[key: 1, tag?: string]>();
expectTypeOf<ArraySlice<[key: 1, tag?: string, ...flags: boolean[]], 0, 3>>().toBe<[1, string | undefined, boolean]>();

// The fixed array declares every position even without a number index signature.
expectTypeOf<ArraySlice<FixedLengthArray<'field', 4>, 1, -1>>().toBe<readonly ['field', 'field']>();
expectTypeOf<ArraySlice<FixedLengthArray<'field', 4>, number>>().toBe<ReadonlyArray<'field'>>();
expectTypeOf<ArraySlice<any, 1, 3>>().toBe<[any, any]>();
