import type {DigitCharacter} from './characters.d.ts';
import type {NegativeInfinity, PositiveInfinity} from './numeric.d.ts';
import type {IsAnyOrNever} from './internal/type.d.ts';
import type {UnwrapBrandedPrimitive} from './unwrap-branded-primitive.d.ts';
import type {IsUnion} from './is-union.d.ts';
import type {StringLength} from './string-length.d.ts';
import type {StringToNumber} from './string-to-number.d.ts';
import type {UnionMin} from './union-min.d.ts'; // For `@link`

/**
Returns the maximum number in a union of numbers.

Use this to find the largest of a fixed set of supported values, such as retry counts or concurrency limits.

Supports non-negative integer literals and both infinities. For a union without `PositiveInfinity`, a finite negative number, a fraction, or a number that TypeScript prints in exponential notation gives `never`. A single known value is returned even if it is in one of these forms.

Brands are removed from the result. Numeric enum members produce plain numeric literals; enum members with unknown values produce `number`. Returns `number`, `any`, or `never` when given those types.

@example
```
import type {UnionMax} from 'type-fest';

const retryCounts = [0, 2, 5] as const;
type MaximumRetries = UnionMax<typeof retryCounts[number]>;
//=> 5

const maximumRetries: MaximumRetries = 5;
```

@example
```
import type {PositiveInfinity, UnionMax} from 'type-fest';

type Unlimited = UnionMax<1 | 5 | PositiveInfinity>;
//=> Infinity
```

The implementation compares the number of decimal digits first, then compares digits from left to right. Infinities are handled before comparing the finite values.

@see {@link UnionMin} - For the minimum value.
@see https://github.com/sindresorhus/type-fest/issues/676
@category Numeric
*/
export type UnionMax<NumberUnion extends number> =
	UnionMaxImplementation<NumberUnion extends object ? UnwrapBrandedPrimitive<NumberUnion> : NumberUnion>;

// Normalize the candidates once before comparing their decimal spellings.
type UnionMaxImplementation<NumberUnion extends number> =
	IsAnyOrNever<NumberUnion> extends true ? NumberUnion
		: `${number}` extends `${NumberUnion}` ? number
			: PositiveInfinity extends NumberUnion ? PositiveInfinity
				// A single candidate is already the maximum. Read its printed value so enum members still produce plain numbers.
				: IsUnion<NumberUnion> extends false
					? StringToNumber<`${NumberUnion}`>
					// Broad inputs and the winning infinity are already handled; only the losing infinity needs removal.
					: MaximumInteger<`${Exclude<NumberUnion, NegativeInfinity>}`>;

/**
Select the maximum by comparing the number of decimal digits first, then comparing digits from left to right.
*/
type MaximumInteger<Values extends string> =
	// Numeric literals already print in base ten. This excludes fractions, negatives, and exponential notation.
	[Values] extends [Extract<Exclude<Values, `-${string}`>, `${bigint}`>]
		? CompareIntegerDigits<Values>
		: never;

// Group by width before comparing digits, so 9 sorts before 10.
type CompareIntegerDigits<Values extends string, ByLength = {[Value in Values as StringLength<Value>]: Value}> =
	StringToNumber<GreatestDigits<ByLength[GreatestLength<keyof ByLength & number>] & string>>;

// TypeScript uses exponential notation at 1e21, so there are at most 21 decimal digits.
type GreatestLength<Lengths extends number, Counter extends unknown[] = []> =
	[Lengths] extends [Counter['length']]
		? Lengths
		: Counter['length'] extends 21
			? never
			: GreatestLength<Exclude<Lengths, Counter['length']>, [...Counter, unknown]>;

// Keep only candidates with the greatest next digit. All candidates have the same width.
type GreatestDigits<
	Candidates extends string,
	Prefix extends string = '',
	Digits extends DigitCharacter[] = ['9', '8', '7', '6', '5', '4', '3', '2', '1', '0'],
> = '' extends Candidates ? Prefix
	: Digits extends [infer Digit extends DigitCharacter, ...infer Rest extends DigitCharacter[]]
		? [SuffixesWithDigit<Candidates, Digit>] extends [never]
			? GreatestDigits<Candidates, Prefix, Rest>
			: GreatestDigits<SuffixesWithDigit<Candidates, Digit>, `${Prefix}${Digit}`>
		: never;

type SuffixesWithDigit<Candidate extends string, Digit extends DigitCharacter> =
	Candidate extends `${Digit}${infer Suffix}` ? Suffix : never;

export {};
