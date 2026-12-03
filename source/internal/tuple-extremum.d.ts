import type {GreaterThan} from '../greater-than.d.ts';
import type {IsAny} from '../is-any.d.ts';
import type {NegativeInfinity, PositiveInfinity} from '../numeric.d.ts';
import type {TupleOf} from '../tuple-of.d.ts';
import type {UnwrapBrandedPrimitive} from '../unwrap-branded-primitive.d.ts';
import type {ArrayForTupleOperations} from './array.d.ts';

/**
Finds the minimum or maximum of a numeric tuple. A strict comparison keeps the first element's type when values tie.
*/
export type TupleExtremum<Tuple extends readonly number[], Order extends 'minimum' | 'maximum'> = IsAny<Tuple> extends true
	? any
	: Tuple extends unknown
		? ArrayForTupleOperations<Tuple> extends infer Items extends readonly number[]
			? TupleExtremumFromPositions<Items, Order>
			: TupleExtremumFromPositions<Tuple, Order>
		: never;

type TupleExtremumFromPositions<Tuple extends readonly number[], Order extends 'minimum' | 'maximum'> = number extends Tuple['length']
	? number
	: `${number}` extends `${UnwrapBrandedPrimitive<Tuple[number]>}`
		// `any` is printed as `${string}`, so it reaches this branch too.
		? IsAny<Tuple[number]> extends true ? any : number
		: Tuple extends readonly [infer First extends number, ...infer Rest extends number[]]
			// The comparisons accept branded values, so the brands are removed only from the result.
			? UnwrapBrandedPrimitive<FindWideTupleExtremum<Rest, Order, First>>
			// The empty tuple returns an identity, as in Math.min() and Math.max(). `never` would mark reachable code as unreachable and hide the empty case in a union. The identity also lets separately computed extrema compose, like the identity of AndAll<[]>.
			: Order extends 'minimum' ? PositiveInfinity : NegativeInfinity;

type ExtremaBlock = TupleOf<50>;

// Evaluate each block with the previous winner so the order and tie handling stay the same.
type FindWideTupleExtremum<Tuple extends readonly number[], Order extends 'minimum' | 'maximum', Result extends number> =
	[Result] extends [never]
		? never
		: '99' extends keyof Tuple
			? Tuple extends readonly [...ExtremaBlock, ...infer Rest extends number[]]
				? Tuple extends readonly [...infer Block extends number[], ...Rest]
					? Block['length'] extends ExtremaBlock['length']
						? FindTupleExtremum<Block, Order, Result> extends infer Winner extends number
							? FindWideTupleExtremum<Rest, Order, Winner>
							: never
						: FindTupleExtremum<Tuple, Order, Result>
					: FindTupleExtremum<Tuple, Order, Result>
				: FindTupleExtremum<Tuple, Order, Result>
			: FindTupleExtremum<Tuple, Order, Result>;

type FindTupleExtremum<Tuple extends readonly number[], Order extends 'minimum' | 'maximum', Result extends number> =
	[Result] extends [never]
		? never
		: Tuple extends readonly [infer First extends number, ...infer Rest extends number[]]
			? FindTupleExtremum<Rest, Order, SelectExtremum<First, Result, Order>>
			: Result;

// Distribute only the comparison so the next position receives all possible winners in a single recursive step.
type SelectExtremum<Candidate extends number, Result extends number, Order extends 'minimum' | 'maximum'> =
	Candidate extends unknown
		? Result extends unknown
			? (Order extends 'minimum' ? GreaterThan<Result, Candidate> : GreaterThan<Candidate, Result>) extends true
				? Candidate
				: Result
			: never // Should never happen
		: never; // Should never happen

export {};
