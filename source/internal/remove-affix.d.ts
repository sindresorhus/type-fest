import type {ApplyDefaultOptions} from '../apply-default-options.d.ts';
import type {If} from '../if.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {IsStringLiteral} from '../is-string-literal.d.ts';
import type {Not} from '../not.d.ts';
import type {Or} from '../or.d.ts';
import type {UnwrapBrandedPrimitive} from '../unwrap-branded-primitive.d.ts';
import type {IfNotAnyOrNever} from './type.d.ts';

type AffixOptions = {strict?: boolean};
type AffixSide = 'start' | 'end';

/**
Removes a prefix or suffix, with the same option and literal handling in both directions.
*/
export type RemoveAffix<
	Value extends string,
	Affix extends string,
	Side extends AffixSide,
	Options extends AffixOptions,
	// A brand describes the input, so it is removed even when the affix does not match.
	Text extends string = Value extends object ? UnwrapBrandedPrimitive<Value> : Value,
> = IfNotAnyOrNever<Value, {
	ifNot: If<
		IsNever<Affix>,
		Text,
		RemoveNormalizedAffix<Text, Affix extends object ? UnwrapBrandedPrimitive<Affix> : Affix, Side, ApplyDefaultOptions<AffixOptions, {strict: true}, Options>>
	>;
}>;

type RemoveNormalizedAffix<Value extends string, Affix extends string, Side extends AffixSide, Options extends Required<AffixOptions>> =
	Affix extends string // For distributing `Affix`
		// Keep `Or` so a literal affix stays decidable before generic options resolve.
		? Or<IsStringLiteral<Affix>, Not<Options['strict']>> extends true
			? Value extends unknown // Keep each literal union member's own fallback.
				? RemoveMatchingAffix<Value, Affix, Side>
				: never // Should never happen
			: string // A non-literal affix with strict matching gives no precise result.
		: never;

// Preserve literal inputs on a miss. An unknown part may still contain the affix.
type UnmatchedValue<Value extends string> = IsStringLiteral<Value> extends true ? Value : string;

type RemoveMatchingAffix<Value extends string, Affix extends string, Side extends AffixSide> = Side extends 'start'
	? Value extends `${Affix}${infer Rest}` ? Rest : UnmatchedValue<Value>
	: Value extends `${infer Rest}${Affix}` ? Rest : UnmatchedValue<Value>;

export {};
