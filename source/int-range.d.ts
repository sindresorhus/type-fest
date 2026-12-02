import type {Negate} from './negate.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {Subtract} from './subtract.d.ts';
import type {Absolute} from './absolute.d.ts';
import type {IsNegative} from './numeric.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';
import type {TupleMin} from './tuple-min.d.ts';
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {IntClosedRange} from './int-closed-range.d.ts'; // For `@link`
import type {ArrayIndices} from './array-indices.d.ts';
import type {IndexTuple} from './index-tuple.d.ts';
import type {NonNegativeIntegerDifference, NonNegativeIntegerSum} from './internal/numeric.d.ts';
import type {PositiveNumericStringGt} from './internal/string.d.ts';

/**
Generate a union of numbers between a specified start (inclusive) and end (exclusive), with an optional step.

You skip over numbers using the `Step` parameter (defaults to `1`). For example, `IntRange<0, 10, 2>` will create a union of `0 | 2 | 4 | 6 | 8`.

Note: `Start` and `End` must each be between `-998` and `999`. Larger bounds can exceed TypeScript's tuple-size or instantiation-depth limits. If `Start` is greater than `End`, the result is `never`. A non-literal bound or step, such as `number`, also gives `never`.

Use-cases:
1. This can be used to define a set of valid input/output values. for example:

@example
```
import type {IntRange} from 'type-fest';

type Age = IntRange<0, 20>;
//=> 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19

type FontSize = IntRange<10, 20>;
//=> 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19

type EvenNumber = IntRange<0, 11, 2>;
//=> 0 | 2 | 4 | 6 | 8 | 10

type Offset = IntRange<-3, 3>;
//=> -3 | -2 | -1 | 0 | 1 | 2
```

2. This can be used to define random numbers in a range. For example, `type RandomNumber = IntRange<0, 100>;`

@example
```
import type {IntRange} from 'type-fest';

type ZeroToNine = IntRange<0, 10>;
//=> 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9

type Hundreds = IntRange<100, 901, 100>;
//=> 100 | 200 | 300 | 400 | 500 | 600 | 700 | 800 | 900
```

@see {@link IntClosedRange}
*/
export type IntRange<Start extends number, End extends number, Step extends number = 1> =
	// Both bounds are distributed, because a comparison against a union only considers the first member, which would silently give a smaller range than the bound asks for. The result is the union of the ranges of every combination of members, so the widest pair of bounds decides how far the range reaches. `Start` needs it as much as `End` does: it is compared and counted through `TupleOf<Start>`, and `TupleOf<-1 | 0>` is an empty tuple, so a negative member was dropped and a positive one made the recursion non-terminating. Each `Step` member also generates its entire range independently, so the recursion cannot mix different steps between iterations.
	Start extends unknown
		? End extends unknown
			? Step extends unknown
				// Non-literal bounds or steps, like `number` or `any`, cannot be counted, so they give no range.
				// Check each member's primitive values before arithmetic so a brand cannot hide an unknown number; normalization follows distribution to retain finite alternatives beside it.
				// Numeric enum members also accept `number`, so compare printed values to recognize known bounds.
				? `${number}` extends `${UnwrapBrandedPrimitive<Start> | UnwrapBrandedPrimitive<End> | UnwrapBrandedPrimitive<Step>}`
					? never
					: IsNegative<Start> extends true
						? PrivateNegativeIntRange<Start, End, Step>
						: PrivateIntRange<Start, End, Step>
				: never // Should never happen
			: never // Should never happen
		: never; // Should never happen

/**
The implementation of `IntRange` for a negative `Start`.

A tuple length can never be negative, so unit steps reverse a range of magnitude indices directly. For larger steps, count down from the start magnitude and hand off to the positive traversal at zero.
*/
type PrivateNegativeIntRange<
	Start extends number,
	End extends number,
	Step extends number,
	// The span determines whether the range is empty and bounds the largest useful step.
	Remaining extends UnknownArray = TupleOf<Subtract<End, Start>>,
	// A `Step` below `1` cannot advance the range, so fall back to `1` like `PrivateIntRange` does. A step beyond the remaining span needs no larger tuple.
	StepTuple extends UnknownArray = TupleOf<TupleMin<[Step, Remaining['length']]>> extends [] ? [unknown] : TupleOf<TupleMin<[Step, Remaining['length']]>>,
	// The starting value is the negated length of this tuple.
	Magnitude extends UnknownArray = TupleOf<Absolute<Start>>,
> = Remaining extends []
	? never
	: StepTuple['length'] extends 1
		// Shift both magnitude tuples by one so the negative start is included and the negative end is excluded. A non-negative end gives an empty reversed tuple, excluding only zero from the negative half.
		? Negate<Exclude<ArrayIndices<[...Magnitude, unknown]>, ArrayIndices<[...TupleOf<Negate<End>>, unknown]>>> | PrivateIntRange<0, End, 1>
		: CollectNegativeRange<Magnitude, IsNegative<End> extends true ? Absolute<End> : 0, StepTuple['length'], End, Step>;

type CollectNegativeRange<Magnitude extends UnknownArray, Stop extends number, Stride extends number, End extends number, Step extends number> =
	IsDenseSteppedRange<TupleOf<Stop>, Magnitude, Stride> extends true
		? CollectIndexedNegativeIndices<Magnitude, Stop, Stride, End, Step>
		: CollectSteppedNegativeIndices<Magnitude['length'], Stop, Stride, End, Step>;

// A magnitude at or below the stride has no next negative position. In the table, `never` marks this handoff to the positive traversal.
type CollectIndexedNegativeIndices<Magnitude extends UnknownArray, Stop extends number, Stride extends number, End extends number, Step extends number> =
	IndexTuple<Magnitude> extends [0, ...infer NonZeroIndices extends number[]]
		? FollowPreviousStride<[...TupleOf<Stride, never>, never, ...NonZeroIndices], [...TupleOf<Stop>, unknown], Magnitude['length'], End, Step, Stride>
		: never;

type FollowPreviousStride<
	Previous extends number[],
	Excluded extends UnknownArray,
	Current extends number,
	End extends number,
	Step extends number,
	Stride extends number,
	Result extends number = never,
> =
	`${Current}` extends keyof Excluded
		? Negate<Result>
		: [Previous[Current]] extends [never]
			? Negate<Result | Current> | PrivateIntRange<NonNegativeIntegerDifference<Stride, Current>, End, Step>
			: FollowPreviousStride<Previous, Excluded, Previous[Current], End, Step, Stride, Result | Current>;

// Decrease the magnitude without rebuilding a tuple at each step. The first non-negative index is the part of the stride past zero.
type CollectSteppedNegativeIndices<Current extends number, Stop extends number, Stride extends number, End extends number, Step extends number, Result extends number = never> =
	PositiveNumericStringGt<`${Current}`, `${Stop}`> extends true
		? PositiveNumericStringGt<`${Current}`, `${Stride}`> extends true
			? CollectSteppedNegativeIndices<NonNegativeIntegerDifference<Current, Stride>, Stop, Stride, End, Step, Result | Negate<Current>>
			: Result | Negate<Current> | PrivateIntRange<NonNegativeIntegerDifference<Stride, Current>, End, Step>
		: Result;

/**
Build the non-negative portion of `IntRange` from the normalized endpoint tuples.

A negative end is an empty tuple, so there are no indices at or above the starting offset.
*/
type PrivateIntRange<
	Start extends number,
	End extends number,
	Step extends number,
	// Subtraction rejects fractional and exponential steps.
	Gap extends number = Subtract<Step, 1>,
	Prefix extends UnknownArray = TupleOf<Start>,
	EndTuple extends UnknownArray = TupleOf<End>,
> = Gap extends number
	? `${UnwrapBrandedPrimitive<Step>}` extends '0' | '1' | `-${string}`
		// Without a gap, subtract the prefix's indices from the endpoint's indices. Their normalized lengths preserve the exclusive endpoint for branded bounds.
		? Exclude<ArrayIndices<EndTuple>, ArrayIndices<Prefix>>
		: EndTuple extends [...Prefix, unknown, ...unknown[]]
			// A stride larger than the end only needs to reach it.
			? CollectPositiveRange<Prefix, EndTuple, TupleMin<[Step, EndTuple['length']]>>
			: never
	: never;

// An index table pays for itself on wide ranges with many steps. Sparse ranges can finish sooner with arithmetic.
type IsDenseSteppedRange<Prefix extends UnknownArray, Extent extends UnknownArray, Stride extends number> =
	[Stride, Extent] extends [2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10, readonly [...Prefix, ...TupleOf<200>, ...unknown[]]] ? true : false;

type CollectPositiveRange<Prefix extends UnknownArray, EndTuple extends UnknownArray, Stride extends number> =
	IsDenseSteppedRange<Prefix, EndTuple, Stride> extends true
		? CollectIndexedRange<Prefix['length'], EndTuple, TupleOf<Stride>>
		: CollectSteppedIndices<Prefix['length'], EndTuple['length'], Stride>;

// Match away the first stride so each index points straight to the next index in the range.
type CollectIndexedRange<Start extends number, EndTuple extends UnknownArray, Stride extends UnknownArray> =
	IndexTuple<[...EndTuple, ...Stride]> extends [...Stride, ...infer NextIndices extends number[]]
		? FollowStride<NextIndices, Start>
		: never;

// Advance the numeric index directly to avoid rebuilding a longer counter tuple on every step.
type FollowStride<NextIndices extends number[], Current extends number, Result extends number = never> =
	`${Current}` extends keyof NextIndices
		? FollowStride<NextIndices, NextIndices[Current], Result | Current>
		: Result;

type CollectSteppedIndices<Current extends number, End extends number, Stride extends number, Result extends number = never> =
	PositiveNumericStringGt<`${End}`, `${Current}`> extends true
		? CollectSteppedIndices<NonNegativeIntegerSum<Current, Stride>, End, Stride, Result | Current>
		: Result;

export {};
