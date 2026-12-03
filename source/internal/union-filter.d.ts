import type {IsEqual} from '../is-equal.d.ts';

/**
Checks whether a union has an exact match for `Value`. Only assignable members need the stronger identity check.
*/
export type HasExactUnionMember<Value, Candidates> = true extends (Candidates extends Value ? IsEqual<Value, Candidates> : false) ? true : false;

export {};
