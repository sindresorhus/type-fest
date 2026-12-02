import {expectTypeOf} from 'nz';
import type {Or} from '../source/or.d.ts';

declare const boolean: boolean;

expectTypeOf<Or<true, true>>().toBe<true>();
expectTypeOf<Or<true, false>>().toBe<true>();
expectTypeOf<Or<false, true>>().toBe<true>();
expectTypeOf<Or<false, false>>().toBe<false>();

expectTypeOf<Or<true, boolean>>().toBe<true>();
expectTypeOf<Or<boolean, true>>().toBe<true>();
expectTypeOf(boolean).toBe<Or<false, boolean>>();
expectTypeOf(boolean).toBe<Or<boolean, false>>();
expectTypeOf(boolean).toBe<Or<boolean, boolean>>();

// Boundary cases
expectTypeOf<Or<true, any>>().toBe<true>();
expectTypeOf<Or<any, true>>().toBe<true>();
expectTypeOf(boolean).toBe<Or<false, any>>();
expectTypeOf(boolean).toBe<Or<any, false>>();
expectTypeOf(boolean).toBe<Or<boolean, any>>();
expectTypeOf(boolean).toBe<Or<any, boolean>>();
expectTypeOf(boolean).toBe<Or<any, any>>();

expectTypeOf<Or<true, never>>().toBe<true>();
expectTypeOf<Or<never, true>>().toBe<true>();
expectTypeOf<Or<false, never>>().toBe<false>();
expectTypeOf<Or<never, false>>().toBe<false>();
expectTypeOf(boolean).toBe<Or<boolean, never>>();
expectTypeOf(boolean).toBe<Or<never, boolean>>();
expectTypeOf<Or<never, never>>().toBe<false>();

// @ts-expect-error Unknown is not a boolean operand.
type UnknownLeft = Or<unknown, true>;
// @ts-expect-error Unknown is not a boolean operand.
type UnknownRight = Or<true, unknown>;

type BrandedTrue = true & {readonly flag: unique symbol};
expectTypeOf<Or<false, BrandedTrue>>().toBe<true>();

// A generic consumer can infer a boxed result and check whether it can be true.
type InferOr<Left extends boolean, Right extends boolean> = [Or<Left, Right>] extends infer Result extends [boolean] ? ([true] extends Result ? 'yes' : 'no') : never;
expectTypeOf<InferOr<true, false>>().toBe<'yes'>();
expectTypeOf<InferOr<false, true>>().toBe<'yes'>();
expectTypeOf<InferOr<false, false>>().toBe<'no'>();
expectTypeOf<InferOr<any, never>>().toBe<'yes'>();
expectTypeOf<InferOr<never, never>>().toBe<'no'>();
