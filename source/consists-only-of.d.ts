import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {IsAny} from './is-any.d.ts';
import type {IsNever} from './is-never.d.ts';
import type {IsStringLiteral} from './is-string-literal.d.ts';
import type {IsUnion} from './is-union.d.ts';

/**
Returns a boolean for whether a string consists only of zero or more repetitions of the given pattern.

Useful for validating character sets or repeated substrings. Matching is case-sensitive and literal, with no regular expression syntax or Unicode normalization. Branded strings match by their underlying value.

A union of literal patterns allows mixing its members, and overlapping patterns match if any complete segmentation succeeds. Input unions distribute: `true` when every member matches, `false` when none does, and `boolean` when they disagree.

A `never` input returns `false`, and an empty input returns `true` for every pattern. For a non-empty literal input, empty pattern members are ignored and a `never` pattern returns `false`. A non-literal input or pattern, including `any` or a pattern union with a non-literal member, returns `boolean` unless the input is empty or `never`.

@example
```
import type {ConsistsOnlyOf, DigitCharacter} from 'type-fest';

type NumericId = ConsistsOnlyOf<'00123', DigitCharacter>;
//=> true

type Decimal = ConsistsOnlyOf<'12.3', DigitCharacter>;
//=> false

type RepeatedToken = ConsistsOnlyOf<'abab', 'ab'>;
//=> true

type MixedTokens = ConsistsOnlyOf<'aab', 'a' | 'ab'>;
//=> true

type Empty = ConsistsOnlyOf<'', DigitCharacter>;
//=> true

type DynamicInput = ConsistsOnlyOf<string, DigitCharacter>;
//=> boolean
```

@example
```
import type {ConsistsOnlyOf, DigitCharacter} from 'type-fest';

// Filter a union to identifiers containing only digits, preserving leading zeros.
type DigitOnly<Value extends string> = Value extends unknown
	? ConsistsOnlyOf<Value, DigitCharacter> extends true ? Value : never
	: never;

type NumericIds = DigitOnly<'00123' | '12.3' | '42'>;
//=> '00123' | '42'
```

It removes matching prefixes recursively, keeping every possible remainder so any complete segmentation can succeed.

@category String
@category Template literal
@category Type Guard
*/
export type ConsistsOnlyOf<Value extends string, Pattern extends string> = _ConsistsOnlyOf<Value extends object ? UnwrapBrandedPrimitive<Value> : Value, Pattern extends object ? UnwrapBrandedPrimitive<Pattern> : Pattern>;

// Each operand is checked for `any` before `never`, so generic code that wraps the result keeps resolving it after instantiation.
type _ConsistsOnlyOf<Value extends string, Pattern extends string> = IsAny<Value> extends true
	? boolean
	: IsNever<Value> extends true
		? false
		: Value extends ''
			? true
			: IsStringLiteral<Value> extends true
				? IsAny<Pattern> extends true
					? boolean
					: IsNever<Pattern> extends true
						? false
						: IsStringLiteral<Pattern> extends true
							// An empty pattern member consumes no characters, so leave it out before recurring.
							? MatchLiteral<Value, Exclude<Pattern, ''>>
							: boolean
				: boolean;

type MatchLiteral<Value extends string, Pattern extends string> = false extends IsSingleCharacter<Pattern>
	? IsUnion<Pattern> extends false
		? ConsistsOnlyOfRepeatedToken<Value, Pattern>
		: ConsistsOnlyOfMixedTokens<Value, Pattern>
	// Template interpolation also reads a string enum member by its spelling.
	: ConsistsOnlyOfCharacters<Value, `${Pattern}`>;

type IsSingleCharacter<Value extends string> = Value extends `${infer _Character}${infer Rest}` ? Rest extends '' ? true : false : false;

type CharacterTokens<Pattern extends string> = Pattern extends unknown
	? IsSingleCharacter<Pattern> extends true ? `${Pattern}` : never
	: never;

// When all tokens are made of the allowed single characters, there is no need to try each possible token boundary.
type ConsistsOnlyOfMixedTokens<Value extends string, Pattern extends string, Characters extends string = CharacterTokens<Pattern>> =
	[Characters] extends [never]
		? ConsistsOnlyOfLiteral<Value, Pattern>
		: IsRedundantToken<Value, `${Pattern}`, Characters> extends true
			? ConsistsOnlyOfCharacters<Value, Characters>
			: ConsistsOnlyOfLiteral<Value, Pattern>;

// A token that cannot occur in the input does not affect the match.
type IsRedundantToken<Value extends string, Token extends string, Characters extends string> = Token extends unknown
	? Value extends `${string}${Token}${string}` ? ConsistsOnlyOfCharacters<Token, Characters> : true
	: never;

// Repeating a single token gives one prefix. Repeating a union would generate every token combination.
type ConsistsOnlyOfRepeatedToken<Value extends string, Pattern extends string> = Value extends `${Pattern}${Pattern}${Pattern}${Pattern}${Pattern}${infer Rest}`
	? ConsistsOnlyOfRepeatedToken<Rest, Pattern>
	: ConsistsOnlyOfLiteral<Value, Pattern>;

// Test a block of characters without expanding the pattern into every possible combination.
type ConsistsOnlyOfCharacters<Value extends string, Pattern extends string, ScannedBlocks extends unknown[] = []> =
	ScannedBlocks['length'] extends 250
		// Give the rest of the same character scan a fresh compiler recursion budget.
		? ConsistsOnlyOfCharacters<Value, Pattern> & {}
		: Value extends `${infer First}${infer Second}${infer Third}${infer Fourth}${infer Fifth}${infer Rest}`
			? [First | Second | Third | Fourth | Fifth] extends [Pattern]
				? ConsistsOnlyOfCharacters<Rest, Pattern, [...ScannedBlocks, unknown]>
				: false
			: ConsistsOnlyOfLiteral<Value, Pattern>;

// Keep alternative remainders together so any complete segmentation succeeds, without branching the recursion.
type ConsistsOnlyOfLiteral<Value extends string, Pattern extends string, Remainder extends string = RemovePattern<Value, Pattern>> = [Value] extends [never]
	? false
	// Read two tokens per step, checking whether either remainder completes a segmentation.
	: '' extends Value | Remainder
		? true
		: ConsistsOnlyOfLiteral<RemovePattern<Remainder, Pattern>, Pattern>;

type RemovePattern<Value extends string, Pattern extends string> = Value extends `${Pattern}${infer Tail}` ? Tail : never;

export {};
