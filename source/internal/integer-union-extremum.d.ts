import type {IsUnion} from '../is-union.d.ts';
import type {NegativeInfinity, PositiveInfinity} from '../numeric.d.ts';
import type {_UnwrapIfBranded} from '../unwrap-branded-primitive.d.ts';
import type {DigitCharacter} from '../characters.d.ts';
import type {StringLength} from '../string-length.d.ts';
import type {StringToNumber} from '../string-to-number.d.ts';
import type {IsAnyOrNever} from './type.d.ts';

type Extremum = 'minimum' | 'maximum';

/**
Resolve broad inputs, infinities, and single known candidates before comparing finite integer unions.
*/
export type NumericUnionExtremum<
	Values extends number,
	Direction extends Extremum,
	Candidates extends number = _UnwrapIfBranded<Values>,
> = IsAnyOrNever<Candidates> extends true ? Candidates
	: `${number}` extends `${Candidates}` ? number
		: WinningInfinity[Direction] extends Candidates ? WinningInfinity[Direction]
			// A single candidate already wins. Read its printed value so enum members still produce plain numbers.
			: IsUnion<Candidates> extends false
				? StringToNumber<`${Candidates}`>
				: Direction extends 'minimum'
					? MinimumInteger<Candidates>
					// The winning infinity is handled above, so only the losing infinity needs removal.
					: MaximumInteger<`${Exclude<Candidates, NegativeInfinity>}`>;

type WinningInfinity = {minimum: NegativeInfinity; maximum: PositiveInfinity};

/**
Count through small values so finding the minimum of a dense union does not require classifying every candidate's digits. The counter ignores positive infinity because it only matches non-negative integer tuple lengths.
*/
type MinimumInteger<Values extends number, Counter extends unknown[] = []> = Counter['length'] extends Values
	? Counter['length']
	: Counter['length'] extends 32
		? IntegerUnionExtremum<UnsignedIntegerStrings<`${Values}`>, 'minimum'>
		: MinimumInteger<Values, [...Counter, unknown]>;

/**
Select the maximum by comparing the number of decimal digits first, then comparing digits from left to right.
*/
type MaximumInteger<Values extends string> = [Values] extends [UnsignedIntegerStrings<Values>]
	? IntegerUnionExtremum<Values, 'maximum'>
	: never;

// Numeric literals already print in base ten. This excludes fractions, negatives, and exponential notation.
type UnsignedIntegerStrings<Values extends string> = Extract<Exclude<Values, `-${string}`>, `${bigint}`>;

/**
Selects the least or greatest non-negative integer from canonical decimal strings. Compare widths first, so `9` sorts before `10`, then compare digits from left to right.
*/
export type IntegerUnionExtremum<Values extends string, Direction extends Extremum, ByLength = {[Value in Values as StringLength<Value>]: Value}> =
	SelectDigits<ByLength[SelectLength<keyof ByLength & number, Direction>] & string, DigitOrder[Direction]> extends infer Result extends string
		? StringToNumber<Result>
		: never;

// TypeScript uses exponential notation at 1e21, so there are at most 21 decimal digits.
type SelectLength<Lengths extends number, Direction extends Extremum, Counter extends unknown[] = []> =
	(Direction extends 'minimum' ? Counter['length'] extends Lengths ? true : false : [Lengths] extends [Counter['length']] ? true : false) extends true
		? Extract<Lengths, Counter['length']>
		: Counter['length'] extends 21
			? never
			: SelectLength<Exclude<Lengths, Counter['length']>, Direction, [...Counter, unknown]>;

type DigitOrder = {
	minimum: ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
	maximum: ['9', '8', '7', '6', '5', '4', '3', '2', '1', '0'];
};

// Keep only candidates with the selected next digit. All candidates have the same width.
type SelectDigits<
	Candidates extends string,
	Order extends DigitCharacter[],
	Prefix extends string = '',
	Digits extends DigitCharacter[] = Order,
> = '' extends Candidates ? Prefix
	: Digits extends [infer Digit extends DigitCharacter, ...infer Rest extends DigitCharacter[]]
		? [SuffixesWithDigit<Candidates, Digit>] extends [never]
			? SelectDigits<Candidates, Order, Prefix, Rest>
			: SelectDigits<SuffixesWithDigit<Candidates, Digit>, Order, `${Prefix}${Digit}`>
		: never;

type SuffixesWithDigit<Candidate extends string, Digit extends DigitCharacter> =
	Candidate extends `${Digit}${infer Suffix}` ? Suffix : never;

export {};
