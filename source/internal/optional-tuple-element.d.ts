import type {ArraySlice} from '../array-slice.d.ts';
import type {IsNegative} from '../numeric.d.ts';
import type {_SplitOnRestElement} from '../split-on-rest-element.d.ts';
import type {Sum} from '../sum.d.ts';
import type {UnionMin} from '../union-min.d.ts';
import type {UnknownArray} from '../unknown-array.d.ts';
import type {MaxLength} from './array.d.ts';

/**
Read every possible element at a negative index in a fixed optional tuple. Its shortest and longest lengths give the bounds of the reachable positions. The earliest offset may be farther from the end when a variadic rest element precedes this search.
*/
export type OptionalTupleElementFromEnd<
	Tuple extends UnknownArray,
	Index extends number,
	EarliestOffset extends number = Index,
	First extends number = Sum<UnionMin<Tuple['length']>, EarliestOffset>,
	Last extends number = Sum<MaxLength<Tuple>, Index>,
> = IsNegative<Last> extends true
	? undefined
	: _SplitOnRestElement<Tuple, {preserveOptionalModifier: false}> extends [infer Positions extends UnknownArray, [], []]
		? ArraySlice<Positions, IsNegative<First> extends true ? 0 : First, Sum<Last, 1>>[number] | (IsNegative<First> extends true ? undefined : never)
		: never;

export {};
