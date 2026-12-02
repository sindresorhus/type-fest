import {expectTypeOf} from 'nz';
import type {GreaterThan, GreaterThanOrEqual, IsNumericLiteral, LessThan, LessThanOrEqual, Opaque, Tagged} from '../index.d.ts';
import type {NegativeInfinity, PositiveInfinity} from '../source/numeric.d.ts';

declare const never: never;

expectTypeOf<GreaterThan<1, 2>>().toBe<false>();
expectTypeOf<GreaterThan<2, 1>>().toBe<true>();
expectTypeOf<GreaterThan<10, 2>>().toBe<true>();
expectTypeOf<GreaterThan<10, -2>>().toBe<true>();
expectTypeOf<GreaterThan<2, 2>>().toBe<false>();
expectTypeOf<GreaterThan<-2, -2>>().toBe<false>();
expectTypeOf<GreaterThan<-2, -3>>().toBe<true>();

// === unions ===
expectTypeOf<GreaterThan<100 | 200, 50>>().toBe<true>();
expectTypeOf<GreaterThan<25, -100 | -15 | 2 | 21>>().toBe<true>();
expectTypeOf<GreaterThan<10 | 15, -5 | 5>>().toBe<true>();

expectTypeOf<GreaterThan<10, 50 | 100>>().toBe<false>();
expectTypeOf<GreaterThan<50 | 25 | 0 | -16, 100>>().toBe<false>();
expectTypeOf<GreaterThan<1 | 2 | 3, 3 | 4>>().toBe<false>();

expectTypeOf<boolean>().toBe<GreaterThan<-10, -90 | 90>>();
expectTypeOf<boolean>().toBe<GreaterThan<-16 | 16, 0>>();
expectTypeOf<boolean>().toBe<GreaterThan<-4 | 45, 20 | 30>>();
expectTypeOf<boolean>().toBe<GreaterThan<1 | -1 | 3, 0 | 2>>();

expectTypeOf<GreaterThan<PositiveInfinity, -999>>().toBe<true>();
expectTypeOf<GreaterThan<PositiveInfinity, 999>>().toBe<true>();
expectTypeOf<GreaterThan<999, PositiveInfinity>>().toBe<false>();
expectTypeOf<GreaterThan<999, NegativeInfinity>>().toBe<true>();
expectTypeOf<GreaterThan<-999, NegativeInfinity>>().toBe<true>();
expectTypeOf<GreaterThan<PositiveInfinity, PositiveInfinity>>().toBe<false>();
expectTypeOf<GreaterThan<NegativeInfinity, NegativeInfinity>>().toBe<false>();
expectTypeOf<GreaterThan<PositiveInfinity, NegativeInfinity>>().toBe<true>();

// Non-literal `number`
expectTypeOf<boolean>().toBe<GreaterThan<number, number>>();
expectTypeOf<boolean>().toBe<GreaterThan<number, 1>>();
expectTypeOf<boolean>().toBe<GreaterThan<1, number>>();

// Decimal fractions are compared by integer part, then fraction padded with zeros.
expectTypeOf<GreaterThan<1.1, 1.05>>().toBe<true>();
expectTypeOf<GreaterThan<1.05, 1.1>>().toBe<false>();
expectTypeOf<GreaterThan<1.5, 1.25>>().toBe<true>();
expectTypeOf<GreaterThan<1.25, 1.5>>().toBe<false>();
expectTypeOf<GreaterThan<10.5, 9.99>>().toBe<true>();
expectTypeOf<GreaterThan<100.5, 99.99>>().toBe<true>();
expectTypeOf<GreaterThan<-1.5, -1.05>>().toBe<false>();
expectTypeOf<GreaterThan<-1.05, -1.5>>().toBe<true>();
expectTypeOf<GreaterThan<0.5, 0.05>>().toBe<true>();

// TypeScript prints numbers of `1e21` and above, and below `1e-6`, in exponential notation. Such a number is larger or smaller than any number in plain decimal notation, so the result is known when only one side is exponential.
declare const exponentGreaterThanPlain: GreaterThan<1e21, 1e20>;
expectTypeOf(exponentGreaterThanPlain).toBe<true>();
declare const plainGreaterThanExponent: GreaterThan<5, 1e21>;
expectTypeOf(plainGreaterThanExponent).toBe<false>();
declare const negativeExponentGreaterThanZero: GreaterThan<1e-7, 0>;
expectTypeOf(negativeExponentGreaterThanZero).toBe<true>();
declare const negativeExponentGreaterThanPlain: GreaterThan<1e-7, 0.000001>;
expectTypeOf(negativeExponentGreaterThanPlain).toBe<false>();
declare const plainGreaterThanNegativeExponent: GreaterThan<0.000001, 1e-7>;
expectTypeOf(plainGreaterThanNegativeExponent).toBe<true>();
declare const zeroGreaterThanNegativeExponent: GreaterThan<0, 1e-7>;
expectTypeOf(zeroGreaterThanNegativeExponent).toBe<false>();
declare const exponentGreaterThanNegativeExponent: GreaterThan<1e21, 1e-7>;
expectTypeOf(exponentGreaterThanNegativeExponent).toBe<true>();
declare const negativeExponentGreaterThanExponent: GreaterThan<1e-7, 1e21>;
expectTypeOf(negativeExponentGreaterThanExponent).toBe<false>();
declare const negatedExponentGreaterThanPlain: GreaterThan<-1e21, -5>;
expectTypeOf(negatedExponentGreaterThanPlain).toBe<false>();
declare const plainGreaterThanNegatedExponent: GreaterThan<-5, -1e21>;
expectTypeOf(plainGreaterThanNegatedExponent).toBe<true>();

// Two numbers that are both in exponential notation can't be compared digit by digit, so the result is `boolean`.
declare const bothExponent: GreaterThan<2e21, 1e21>;
expectTypeOf(bothExponent).toBe<boolean>();
declare const bothNegativeExponent: GreaterThan<2e-7, 1e-7>;
expectTypeOf(bothNegativeExponent).toBe<boolean>();
// Equality and opposing signs still decide comparisons within one exponential family.
expectTypeOf<GreaterThan<1e21, 1e21>>().toBe<false>();
expectTypeOf<GreaterThan<1e-7, -1e-7>>().toBe<true>();

// A branded literal is still a literal, so the comparison reads it correctly. The brand-aware siblings such as `IsNumericLiteral` unwrap it too.
declare const brandedSecond: GreaterThan<0, Opaque<-5, 'A'>>;
expectTypeOf(brandedSecond).toBe<true>();

declare const brandedFirst: GreaterThan<Opaque<-5, 'A'>, 0>;
expectTypeOf(brandedFirst).toBe<false>();

// Comparing magnitudes must read the underlying values, not just recognize the signs.
expectTypeOf<GreaterThan<Opaque<5, 'A'>, 3>>().toBe<true>();
expectTypeOf<GreaterThan<3, Opaque<5, 'A'>>>().toBe<false>();
expectTypeOf<GreaterThan<Opaque<5, 'A'>, Opaque<3, 'B'>>>().toBe<true>();
expectTypeOf<GreaterThan<Opaque<-3, 'A'>, Opaque<-5, 'B'>>>().toBe<true>();

// Equal underlying values compare equally even when their brands differ.
expectTypeOf<GreaterThanOrEqual<Opaque<5, 'A'>, Opaque<5, 'B'>>>().toBe<true>();
expectTypeOf<LessThan<Opaque<5, 'A'>, Opaque<5, 'B'>>>().toBe<false>();
expectTypeOf<LessThanOrEqual<Opaque<5, 'A'>, Opaque<5, 'B'>>>().toBe<true>();

// Comparison uses the primitive values under every tag layer.
expectTypeOf<GreaterThan<Tagged<Tagged<5, 'Value'>, 'Validated'>, 3>>().toBe<true>();
expectTypeOf<GreaterThan<3, Tagged<Tagged<5, 'Value'>, 'Validated'>>>().toBe<false>();
expectTypeOf<GreaterThanOrEqual<Tagged<Tagged<5, 'Value'>, 'Validated'>, 5>>().toBe<true>();

// Works with `bigint`, and with a `bigint` compared to a `number`.
expectTypeOf<GreaterThan<2n, 1n>>().toBe<true>();
expectTypeOf<GreaterThan<2n, 1>>().toBe<true>();
expectTypeOf<GreaterThan<2, 1n>>().toBe<true>();
expectTypeOf<GreaterThan<-1n, -2>>().toBe<true>();
expectTypeOf<GreaterThan<1n, 2n>>().toBe<false>();
expectTypeOf<GreaterThan<1n, 2>>().toBe<false>();
expectTypeOf<GreaterThan<1, 2n>>().toBe<false>();
expectTypeOf<GreaterThan<1n, 1>>().toBe<false>();

expectTypeOf<GreaterThan<100n | 200, 50n>>().toBe<true>();
expectTypeOf<GreaterThan<10n, 50 | 100n>>().toBe<false>();
expectTypeOf<GreaterThan<1n | 3, 0 | 2n>>().toBe<boolean>();
expectTypeOf<GreaterThan<PositiveInfinity, -999n>>().toBe<true>();
expectTypeOf<GreaterThan<PositiveInfinity, 999n>>().toBe<true>();
expectTypeOf<GreaterThan<999n, PositiveInfinity>>().toBe<false>();
expectTypeOf<GreaterThan<999n, NegativeInfinity>>().toBe<true>();
expectTypeOf<GreaterThan<-999n, NegativeInfinity>>().toBe<true>();
expectTypeOf<GreaterThan<number, bigint>>().toBe<boolean>();

// Non-literal `bigint`
expectTypeOf<GreaterThan<bigint, bigint>>().toBe<boolean>();
expectTypeOf<GreaterThan<bigint, number>>().toBe<boolean>();
expectTypeOf<GreaterThan<bigint, 1>>().toBe<boolean>();
expectTypeOf<GreaterThan<1, bigint>>().toBe<boolean>();

// An infinity compared to the non-literal `bigint` is `boolean` too, like the non-literal `number`, to keep the rule simple.
expectTypeOf<GreaterThan<PositiveInfinity, bigint>>().toBe<boolean>();
expectTypeOf<GreaterThan<bigint, PositiveInfinity>>().toBe<boolean>();
expectTypeOf<GreaterThan<NegativeInfinity, bigint>>().toBe<boolean>();
expectTypeOf<GreaterThan<bigint, NegativeInfinity>>().toBe<boolean>();

// A `bigint` compares with a decimal `number` by value.
expectTypeOf<GreaterThan<2n, 1.5>>().toBe<true>();
expectTypeOf<GreaterThan<1.5, 2n>>().toBe<false>();
expectTypeOf<GreaterThan<-1n, -1.5>>().toBe<true>();
expectTypeOf<GreaterThanOrEqual<5n, 5>>().toBe<true>();
expectTypeOf<GreaterThanOrEqual<5, 5n>>().toBe<true>();
expectTypeOf<GreaterThanOrEqual<1n, 1.5>>().toBe<false>();
expectTypeOf<LessThan<1n, 1.5>>().toBe<true>();
expectTypeOf<LessThanOrEqual<2n, 1.5>>().toBe<false>();
expectTypeOf<GreaterThan<0n, -0>>().toBe<false>();
expectTypeOf<GreaterThanOrEqual<0n, -0>>().toBe<true>();

// Large `bigint` values beyond `Number.MAX_SAFE_INTEGER` are compared digit by digit.
expectTypeOf<GreaterThan<123_456_789_012_345_678_901_234_567_890n, 123_456_789_012_345_678_901_234_567_889n>>().toBe<true>();
expectTypeOf<LessThan<-123_456_789_012_345_678_901_234_567_890n, -123_456_789_012_345_678_901_234_567_889n>>().toBe<true>();

// Branded `bigint` values are unwrapped.
expectTypeOf<GreaterThan<Tagged<5n, 'A'>, 3n>>().toBe<true>();
expectTypeOf<GreaterThanOrEqual<3n, Tagged<3n, 'A'>>>().toBe<true>();

// `never` is not a value, so the comparison is `false`.
expectTypeOf<GreaterThan<never, 1n>>().toBe<false>();

// `any` could be any value, so the result is `boolean`, as with a `number`.
expectTypeOf<GreaterThan<any, 1n>>().toBe<boolean>();
expectTypeOf<GreaterThan<1n, any>>().toBe<boolean>();
expectTypeOf<GreaterThan<any, any>>().toBe<boolean>();
expectTypeOf<GreaterThan<never, number>>().toBe<false>();
expectTypeOf<GreaterThan<number, never>>().toBe<false>();
expectTypeOf<GreaterThan<never, any>>().toBe<false>();
expectTypeOf<GreaterThan<any, never>>().toBe<false>();

// A `bigint` against a `number` of `1e+21` and above is `boolean`, because the `number` is printed in exponential notation and cannot be compared digit by digit. A smaller exponent is still decided.
expectTypeOf<GreaterThan<1_000_000_000_000_000_000_001n, 1e21>>().toBe<boolean>();
expectTypeOf<GreaterThan<1e21, 1_000_000_000_000_000_000_000n>>().toBe<boolean>();
expectTypeOf<GreaterThan<-1_000_000_000_000_000_000_000n, -1e21>>().toBe<boolean>();
expectTypeOf<GreaterThanOrEqual<1_000_000_000_000_000_000_000n, 1e21>>().toBe<boolean>();
expectTypeOf<LessThan<1e21, 1_000_000_000_000_000_000_001n>>().toBe<boolean>();
expectTypeOf<LessThanOrEqual<1e21, 1_000_000_000_000_000_000_000n>>().toBe<boolean>();
expectTypeOf<GreaterThan<1e-7, 0n>>().toBe<true>();
expectTypeOf<GreaterThan<1e-7, 1n>>().toBe<false>();

// Numeric enum members have a known value even though `number` is assignable to them.
enum ComparisonLimit {
	Low = 1,
	High = 5,
	Negative = -2,
	Fraction = 1.5,
}

expectTypeOf<GreaterThan<ComparisonLimit.High, 3>>().toBe<true>();
expectTypeOf<GreaterThan<3, ComparisonLimit.High>>().toBe<false>();
expectTypeOf<GreaterThan<ComparisonLimit.Low, ComparisonLimit.High>>().toBe<false>();
expectTypeOf<GreaterThan<ComparisonLimit.Negative, -3>>().toBe<true>();
expectTypeOf<GreaterThan<ComparisonLimit.Fraction, 1>>().toBe<true>();
expectTypeOf<GreaterThanOrEqual<ComparisonLimit.High, 5>>().toBe<true>();
expectTypeOf<LessThan<ComparisonLimit.Low, 3>>().toBe<true>();
expectTypeOf<LessThanOrEqual<ComparisonLimit.High, 5>>().toBe<true>();

expectTypeOf<GreaterThan<ComparisonLimit.Low | ComparisonLimit.High, 3>>().toBe<boolean>();
expectTypeOf<GreaterThan<ComparisonLimit.High, ComparisonLimit.Low | ComparisonLimit.Negative>>().toBe<true>();
expectTypeOf<GreaterThanOrEqual<ComparisonLimit.Low | ComparisonLimit.High, 1>>().toBe<true>();
expectTypeOf<GreaterThanOrEqual<ComparisonLimit.Low, ComparisonLimit.Low>>().toBe<true>();
expectTypeOf<GreaterThan<ComparisonLimit.High, 5n>>().toBe<false>();
expectTypeOf<GreaterThanOrEqual<5n, ComparisonLimit.High>>().toBe<true>();
expectTypeOf<GreaterThan<ComparisonLimit.High, number>>().toBe<boolean>();
expectTypeOf<GreaterThan<ComparisonLimit.High, any>>().toBe<boolean>();
expectTypeOf<GreaterThan<ComparisonLimit.High, never>>().toBe<false>();
// @ts-expect-error - Only numeric values can be compared.
type UnknownComparison = GreaterThan<unknown, ComparisonLimit.High>;
// @ts-expect-error An unknown value is not a numeric operand.
type UnknownRightComparison = GreaterThan<ComparisonLimit.High, unknown>;

expectTypeOf<GreaterThan<never, never>>().toBe<false>();
expectTypeOf<GreaterThanOrEqual<never, never>>().toBe<false>();
expectTypeOf<LessThan<never, never>>().toBe<false>();
expectTypeOf<LessThanOrEqual<never, never>>().toBe<false>();

// Infinity comparisons distribute complete pairs before deciding the result.
expectTypeOf<GreaterThan<0 | PositiveInfinity, -1>>().toBe<true>();
expectTypeOf<GreaterThan<NegativeInfinity | 0, 1>>().toBe<false>();
expectTypeOf<GreaterThan<NegativeInfinity | PositiveInfinity, 0>>().toBe<boolean>();
expectTypeOf<GreaterThan<PositiveInfinity, NegativeInfinity | PositiveInfinity>>().toBe<boolean>();
expectTypeOf<GreaterThan<NegativeInfinity, NegativeInfinity | PositiveInfinity>>().toBe<false>();
expectTypeOf<GreaterThan<123n, NegativeInfinity | PositiveInfinity>>().toBe<boolean>();
expectTypeOf<GreaterThan<ComparisonLimit.High, PositiveInfinity>>().toBe<false>();
expectTypeOf<GreaterThan<ComparisonLimit.Negative, NegativeInfinity>>().toBe<true>();

// A computed enum member has no known value, so even an infinity comparison remains uncertain.
declare enum RuntimeComparisonLimit {
	Value,
}
expectTypeOf<IsNumericLiteral<RuntimeComparisonLimit.Value>>().toBe<false>();
expectTypeOf<GreaterThan<RuntimeComparisonLimit.Value, 0>>().toBe<boolean>();
expectTypeOf<GreaterThanOrEqual<RuntimeComparisonLimit.Value, 0>>().toBe<boolean>();
expectTypeOf<LessThan<RuntimeComparisonLimit.Value, 0>>().toBe<boolean>();
expectTypeOf<LessThanOrEqual<RuntimeComparisonLimit.Value, 0>>().toBe<boolean>();
expectTypeOf<GreaterThan<PositiveInfinity, RuntimeComparisonLimit.Value>>().toBe<boolean>();

// Generic comparison results remain booleans, while actual calls retain their literal answers.
function _comparisonResult<Left extends number | bigint, Right extends number | bigint>(result: GreaterThan<Left, Right>): boolean {
	return result;
}

declare function compareValues<const Left extends number | bigint, const Right extends number | bigint>(left: Left, right: Right): GreaterThan<Left, Right>;
expectTypeOf(compareValues(100, 99)).toBe<true>();
expectTypeOf(compareValues(1, 2)).toBe<false>();
expectTypeOf(compareValues(2n, 1.5)).toBe<true>();
expectTypeOf(compareValues(RuntimeComparisonLimit.Value, 0)).toBe<boolean>();

// Comparison-based input constraints still infer their numeric argument.
declare function requirePositive<Value extends number>(value: GreaterThan<Value, 0> extends true ? Value : never): Value;
expectTypeOf(requirePositive(1)).toBe<1>();
expectTypeOf(requirePositive(ComparisonLimit.High)).toBe<ComparisonLimit.High>();
// @ts-expect-error Zero is not positive.
requirePositive(0);
// @ts-expect-error Negative values are not positive.
requirePositive(-1);

// Equal-infinity branches and unknown runtime arguments keep their distinct answers.
expectTypeOf<GreaterThan<NegativeInfinity, PositiveInfinity>>().toBe<false>();
expectTypeOf<GreaterThan<NegativeInfinity | 1, NegativeInfinity>>().toBe<boolean>();
expectTypeOf<GreaterThan<PositiveInfinity | 1, PositiveInfinity>>().toBe<false>();
declare const checkedInfiniteLimit: Tagged<PositiveInfinity, 'Limit'>;
expectTypeOf(compareValues(checkedInfiniteLimit, checkedInfiniteLimit)).toBe<false>();
// @ts-expect-error A computed value is not proven positive.
requirePositive(RuntimeComparisonLimit.Value);

// An enum member whose value is an infinity compares like that infinity.
enum InfiniteLimit {
	Positive = 1e999, // eslint-disable-line no-loss-of-precision
	Negative = -1e999, // eslint-disable-line no-loss-of-precision
}

expectTypeOf<GreaterThan<InfiniteLimit.Positive, 123_456_789>>().toBe<true>();
expectTypeOf<GreaterThan<123_456_789, InfiniteLimit.Positive>>().toBe<false>();
expectTypeOf<GreaterThan<InfiniteLimit.Positive, 123_456_789_012n>>().toBe<true>();
expectTypeOf<GreaterThan<InfiniteLimit.Negative, -123_456_789>>().toBe<false>();
expectTypeOf<GreaterThan<-123_456_789, InfiniteLimit.Negative>>().toBe<true>();
expectTypeOf<GreaterThan<InfiniteLimit.Positive, InfiniteLimit.Positive>>().toBe<false>();
expectTypeOf<GreaterThanOrEqual<InfiniteLimit.Positive, 99_999_999>>().toBe<true>();
expectTypeOf<LessThan<123_456_789, InfiniteLimit.Positive>>().toBe<true>();

// Generic comparison results can be consumed without resolving their operands first.
function withComparison<Left extends number | bigint, Right extends number | bigint, Result>(
	comparison: GreaterThan<Left, Right>,
	consume: (comparison: GreaterThan<Left, Right>) => Result,
): Result {
	return consume(comparison);
}

function _readLessThan<Left extends number | bigint, Right extends number | bigint>(comparison: LessThan<Left, Right>): boolean {
	return comparison;
}

const callbackComparison = withComparison<12_345, 12_344, true>(true, comparison => comparison);
expectTypeOf(callbackComparison).toBe<true>();

const comparisonFlags = {
	above: compareValues(12_345, 12_344),
	below: compareValues(9n, 12.5),
	equal: compareValues(0, 0n),
} as const;
expectTypeOf(comparisonFlags).toBe<{readonly above: true; readonly below: false; readonly equal: false}>();

// Generic code that wraps the result and infers it back still resolves after instantiation, for either operand.
type WrappedGreaterThanLeft<Left extends number> = [GreaterThan<Left, 1>] extends infer Result extends [boolean] ? ([true] extends Result ? 'yes' : 'no') : never;
type WrappedGreaterThanRight<Right extends number> = [GreaterThan<2, Right>] extends infer Result extends [boolean] ? ([true] extends Result ? 'yes' : 'no') : never;
expectTypeOf<WrappedGreaterThanLeft<2>>().toBe<'yes'>();
expectTypeOf<WrappedGreaterThanLeft<1>>().toBe<'no'>();
expectTypeOf<WrappedGreaterThanRight<1>>().toBe<'yes'>();

// A shared fractional prefix still leaves the last digit or the shorter spelling decisive.
expectTypeOf<GreaterThan<12.123456789012, 12.123456789011>>().toBe<true>();
expectTypeOf<GreaterThan<12.123456789, 12.123456789001>>().toBe<false>();
expectTypeOf<GreaterThan<-12.123456789, -12.123456789001>>().toBe<true>();
