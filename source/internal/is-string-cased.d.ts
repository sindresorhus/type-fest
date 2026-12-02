import type {IsAny} from '../is-any.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {IsStringLiteral} from '../is-string-literal.d.ts';
import type {UnwrapBrandedPrimitive} from '../unwrap-branded-primitive.d.ts';
import type {TitlecaseCharacter} from './characters.d.ts';

type CasePatterns = {
	lowercase: {
		match: Lowercase<string>;
		mismatch: Uppercase<string> | Capitalize<string> | `${string}${Uppercase<string>}${string}`;
	};
	uppercase: {
		match: Uppercase<string>;
		mismatch: Lowercase<string> | Uncapitalize<string> | `${string}${Lowercase<string>}${string}`;
	};
};

/**
Checks whether a string is in the given case. For a partially known string, a known mismatch returns `false`; an undecided part can leave the result `boolean`.
*/
export type IsStringCased<Value extends string, Case extends keyof CasePatterns> =
	// Check a whole literal directly to avoid a character walk and its recursion limit.
	IsStringLiteral<Value> extends true
		// The template form reads a string enum member by its value, since the member itself is not assignable to the intrinsic string type.
		? Value extends unknown
			? `${UnwrapBrandedPrimitive<Value>}` extends CasePatterns[Case]['match'] ? true : false
			: never
		: IsAny<Value> extends true
			? boolean
			: IsNever<Value> extends true ? false : CheckStringParts<Value, Case>;

/**
Check each part in order. A mismatch decides the result, so the loop only needs to remember whether any earlier part was uncertain.
*/
type CheckStringParts<Value extends string, Case extends keyof CasePatterns, Result extends boolean = true> =
	SkipMatchingBlock<Value, Case> extends [infer Tail extends string]
		? CheckStringParts<Tail, Case, Result>
		: Value extends `${infer First}${infer Rest}`
			// A known mismatch decides the result even when the rest of the input is long or unknown.
			? CheckStringPart<First, Case> extends infer Part extends boolean
				? [Part] extends [false] ? false : CheckStringParts<Rest, Case, Result | Part>
				: never
			: CheckStringPart<Value, Case> extends false ? false : Result | CheckStringPart<Value, Case>;

// For a long literal part of a template, skip any block whose characters already match the requested case.
type SkipMatchingBlock<Value extends string, Case extends keyof CasePatterns> =
	Value extends `${infer First}${infer Second}${infer Third}${infer Fourth}${infer Fifth}${infer Rest}`
		? [First | Second | Third | Fourth | Fifth] extends [CasePatterns[Case]['match']] ? [Rest] : []
		: [];

/**
Returns a boolean for whether an individual part of the string is in the given case.
*/
type CheckStringPart<Value extends string, Case extends keyof CasePatterns> = Value extends CasePatterns[Case]['match']
	? true
	: Value extends CasePatterns[Case]['mismatch']
		? false
		// A titlecase character changes in both directions, so it is neither case, but none of the mismatch patterns name it.
		: Value extends TitlecaseCharacter
			? false
			: boolean;

export {};
