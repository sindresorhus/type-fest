import {expectTypeOf} from 'nz';
import type {Opaque, Tagged} from '../index.d.ts';
import type {IntClosedRange} from '../source/int-closed-range.d.ts';

declare const test: IntClosedRange<0, 5>;
expectTypeOf(test).toBe<0 | 1 | 2 | 3 | 4 | 5>();

// An inclusive range cannot count an unknown branded starting point either.
expectTypeOf<IntClosedRange<Tagged<number, 'Start'>, 3>>().toBe<never>();
expectTypeOf<IntClosedRange<Opaque<number, 'Start'>, 3>>().toBe<never>();
expectTypeOf<IntClosedRange<0, 3, number>>().toBe<never>();
expectTypeOf<IntClosedRange<-2, 2, Tagged<number, 'Step'>>>().toBe<never>();
expectTypeOf<IntClosedRange<0, 3, any>>().toBe<never>();
expectTypeOf<IntClosedRange<0, 3, never>>().toBe<never>();

declare const startTest: IntClosedRange<5, 10>;
expectTypeOf(startTest).toBe<5 | 6 | 7 | 8 | 9 | 10>();

declare const stepTest1: IntClosedRange<10, 20, 2>;
expectTypeOf(stepTest1).toBe<10 | 12 | 14 | 16 | 18 | 20>();

// Test for step > end - start
declare const stepTest2: IntClosedRange<10, 20, 100>;
expectTypeOf(stepTest2).toBe<10>();

type Int0_998 = IntClosedRange<0, 998>;
declare const maxNumberTest: Int0_998;
expectTypeOf(maxNumberTest).toBeAssignableTo<number>();
expectTypeOf<998>().toBeAssignableTo<Int0_998>();

// The widest supported range stays within TypeScript's instantiation-depth limit.
type WideTest = IntClosedRange<-998, 998>;
expectTypeOf<-998>().toBeAssignableTo<WideTest>();
expectTypeOf<998>().toBeAssignableTo<WideTest>();
expectTypeOf<999>().not.toBeAssignableTo<WideTest>();

// Negative bound
declare const minNumberTest: IntClosedRange<-998, -996>;
expectTypeOf(minNumberTest).toBe<-998 | -997 | -996>();

// Single value
declare const singleTest: IntClosedRange<5, 5>;
expectTypeOf(singleTest).toBe<5>();

// Negative start
declare const negativeTest: IntClosedRange<-2, 2>;
expectTypeOf(negativeTest).toBe<-2 | -1 | 0 | 1 | 2>();

// Both negative
declare const bothNegativeTest: IntClosedRange<-5, -2>;
expectTypeOf(bothNegativeTest).toBe<-5 | -4 | -3 | -2>();

// Negative start with a step crossing zero
declare const negativeStepTest: IntClosedRange<-4, 4, 2>;
expectTypeOf(negativeStepTest).toBe<-4 | -2 | 0 | 2 | 4>();

// Negative start with step > end - start
declare const negativeStepTest2: IntClosedRange<-2, 2, 100>;
expectTypeOf(negativeStepTest2).toBe<-2>();

// Start greater than end
declare const reversedTest: IntClosedRange<2, -2>;
expectTypeOf(reversedTest).toBe<never>();

declare const reversedFromZeroTest: IntClosedRange<0, -1>;
expectTypeOf(reversedFromZeroTest).toBe<never>();

declare const anyTest: IntClosedRange<any, any>;
expectTypeOf(anyTest).toBe<never>();
expectTypeOf<IntClosedRange<-2, number>>().toBe<never>();
expectTypeOf<IntClosedRange<-2, any>>().toBe<never>();
expectTypeOf<IntClosedRange<-2 | 2, number, 2>>().toBe<never>();

declare const neverTest: IntClosedRange<never, never>;
expectTypeOf(neverTest).toBe<never>();

// @ts-expect-error
type UnknownTest = IntClosedRange<unknown, unknown>;

// A union bound silently keeps only its first member, so `IntClosedRange<0, 5 | 10>` gives `0..5` where the range `0..10` is what the numbers mean.
declare const unionEnd: IntClosedRange<0, 5 | 10>;
expectTypeOf(unionEnd).toBe<0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10>();

// The end is inclusive, so a range whose start equals its end is that one value.
declare const singleValue: IntClosedRange<5, 5>;
expectTypeOf(singleValue).toBe<5>();

declare const emptyRange: IntClosedRange<5, 4>;
expectTypeOf(emptyRange).toBe<never>();

declare const threeValues: IntClosedRange<0, 2>;
expectTypeOf(threeValues).toBe<0 | 1 | 2>();

declare const negativeRange: IntClosedRange<-2, 2>;
expectTypeOf(negativeRange).toBe<-2 | -1 | 0 | 1 | 2>();

// The start is a bound the same way the end is, so it is distributed for the same reason.
declare const unionStart: IntClosedRange<-1 | 0, 1>;
expectTypeOf(unionStart).toBe<-1 | 0 | 1>();

declare const unionStartOnlyNegative: IntClosedRange<-2 | 0, 0>;
expectTypeOf(unionStartOnlyNegative).toBe<-2 | -1 | 0>();

// An oversized step still emits the inclusive start once, including across zero.
expectTypeOf<IntClosedRange<0, 10, 10_000>>().toBe<0>();
expectTypeOf<IntClosedRange<-2, 2, 10_000>>().toBe<-2>();

// An exact endpoint is included only when a step reaches it.
expectTypeOf<IntClosedRange<-5, 4, 9>>().toBe<-5 | 4>();
expectTypeOf<IntClosedRange<5, 5, 10_000>>().toBe<5>();
expectTypeOf<IntClosedRange<2, -2, 10_000>>().toBe<never>();
expectTypeOf<IntClosedRange<-998, 998, 1_000_000>>().toBe<-998>();
expectTypeOf<IntClosedRange<0, 3 | 5, 10_000>>().toBe<0>();

// Inclusive ranges also interpret numeric enum bounds as their numeric values.
enum RangeBoundary {
	Start = 1,
	End = 4,
	NegativeStart = -3,
}
expectTypeOf<IntClosedRange<RangeBoundary.Start, RangeBoundary.End>>().toBe<1 | 2 | 3 | 4>();
expectTypeOf<IntClosedRange<RangeBoundary.NegativeStart, RangeBoundary.Start>>().toBe<-3 | -2 | -1 | 0 | 1>();

expectTypeOf<IntClosedRange<RangeBoundary.End, RangeBoundary.Start>>().toBe<never>();
expectTypeOf<IntClosedRange<RangeBoundary.Start, RangeBoundary.Start>>().toBe<1>();
expectTypeOf<IntClosedRange<RangeBoundary.NegativeStart, RangeBoundary.End, 2>>().toBe<-3 | -1 | 1 | 3>();

declare function acceptsClosedEnumRange<Value extends IntClosedRange<RangeBoundary.Start, RangeBoundary.End>>(value: Value): Value;
expectTypeOf(acceptsClosedEnumRange(4)).toBe<4>();
// @ts-expect-error Values after the inclusive endpoint are outside the range.
acceptsClosedEnumRange(5);

// Inclusive unit-step ranges retain their last numeric key in consumer lookup tables.
type Status = IntClosedRange<200, 202>;
expectTypeOf<Status>().toBe<200 | 201 | 202>();
declare const statusLabels: Record<Status, string>;
expectTypeOf(statusLabels[202]).toBe<string>();
// @ts-expect-error The next value lies beyond the inclusive endpoint.
const _outsideStatusLabel: unknown = statusLabels[203];

// The indexed traversal includes the endpoint after the exclusive bound is adjusted.
expectTypeOf<Extract<IntClosedRange<2, 998, 3>, 2 | 3 | 5 | 996 | 997 | 998 | 999>>().toBe<2 | 5 | 998>();

// Landing on zero starts the positive portion at zero and keeps an aligned closed endpoint.
type ClosingStride = IntClosedRange<-996, 12, 3>;
expectTypeOf<-996 | -3 | 0 | 3 | 12>().toBeAssignableTo<ClosingStride>();
expectTypeOf<Extract<ClosingStride, -997 | -1 | 13>>().toBe<never>();
