import type {IsEqual} from '../is-equal.d.ts';

/**
Checks whether a union has an exact match for `Value`. Only assignable members need the stronger identity check.
*/
export type HasExactUnionMember<Value, Candidates> = true extends (Candidates extends Value ? IsEqual<Value, Candidates> : false) ? true : false;

/**
Retains each filter that can select at least one member. A known matching member contributes `true` even when another member remains generic.
*/
export type MatchingUnionFilters<Union, Filters> = Filters extends unknown
	? true extends (Union extends Filters ? true : never) ? Filters : never
	: never;

export {};
