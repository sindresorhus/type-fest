import type {IsAny} from '../is-any.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {CollapseLiterals} from '../collapse-literals.d.ts';
import type {UnwrapBrandedPrimitive} from '../unwrap-branded-primitive.d.ts';

/**
Normalize the input of a literal predicate. A sentinel becomes `unknown`, which every literal predicate rejects.
*/
// Check any before never so wrapped generic results keep resolving after inference.
export type LiteralPredicateInput<Value> = IsAny<Value> extends true
	? unknown
	: IsNever<Value> extends true
		? unknown
		// Plain primitives need no brand normalization.
		: CollapseLiterals<Value extends object ? UnwrapBrandedPrimitive<Value> : Value>;

export {};
