import {expectTypeOf} from 'nz';
import type {IsBooleanLiteral} from '../source/is-boolean-literal.d.ts';
import type {Opaque, Tagged} from '../source/tagged.d.ts';
import type {LiteralUnion} from '../source/literal-union.d.ts';

// Literals
expectTypeOf<IsBooleanLiteral<true>>().toBe<true>();
expectTypeOf<IsBooleanLiteral<false>>().toBe<true>();

// Non-literals
expectTypeOf<IsBooleanLiteral<boolean>>().toBe<false>();

// Non-booleans
expectTypeOf<IsBooleanLiteral<string>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<number>>().toBe<false>();

// Unions
// All boolean literals
expectTypeOf<IsBooleanLiteral<true | false>>().toBe<false>();

// All non-booleans
expectTypeOf<IsBooleanLiteral<string | 1 | 2 | null>>().toBe<false>();

// Boolean literals and non-booleans
expectTypeOf<boolean>().toBe<IsBooleanLiteral<false | string | 1n>>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<null | undefined | true>>();

// Boolean non-literals and non-booleans
expectTypeOf<IsBooleanLiteral<boolean | string | bigint>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<boolean | 100n | 'foo' | 'bar' | null>>().toBe<false>();

// Boundary types
expectTypeOf<IsBooleanLiteral<any>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<unknown>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<never>>().toBe<false>();

// Tagged types
// Literals
expectTypeOf<IsBooleanLiteral<Tagged<true, 'Tag'>>>().toBe<true>();
expectTypeOf<IsBooleanLiteral<Tagged<false, 'Tag'>>>().toBe<true>();
// Non-literals
expectTypeOf<IsBooleanLiteral<Tagged<boolean, 'Tag'>>>().toBe<false>();
// Non-booleans
expectTypeOf<IsBooleanLiteral<Tagged<string, 'Tag'>>>().toBe<false>();
// Literals and non-booleans
expectTypeOf<boolean>().toBe<IsBooleanLiteral<Tagged<true | string, 'Tag'>>>();
// Non-literals and non-booleans
expectTypeOf<false>().toBe<IsBooleanLiteral<Tagged<boolean | string, 'Tag'>>>();
// Unions
expectTypeOf<IsBooleanLiteral<Tagged<boolean, 'Tag'> | Tagged<string, 'Tag'>>>().toBe<false>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<Tagged<true, 'Tag'> | Tagged<string, 'Tag'>>>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<Tagged<true, 'Tag'> | string>>(); // Tagged and untagged

// Opaque types
// Literals
expectTypeOf<IsBooleanLiteral<Opaque<true, 'Tag'>>>().toBe<true>();
expectTypeOf<IsBooleanLiteral<Opaque<false, 'Tag'>>>().toBe<true>();
// Non-literals
expectTypeOf<IsBooleanLiteral<Opaque<boolean, 'Tag'>>>().toBe<false>();
// Non-booleans
expectTypeOf<IsBooleanLiteral<Opaque<string, 'Tag'>>>().toBe<false>();
// Literals and non-booleans
expectTypeOf<boolean>().toBe<IsBooleanLiteral<Opaque<true | string, 'Tag'>>>();
// Non-literals and non-booleans
expectTypeOf<false>().toBe<IsBooleanLiteral<Opaque<boolean | string, 'Tag'>>>();
// Unions
expectTypeOf<IsBooleanLiteral<Opaque<boolean, 'Tag'> | Opaque<string, 'Tag'>>>().toBe<false>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<Opaque<true, 'Tag'> | Opaque<string, 'Tag'>>>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<Opaque<true, 'Tag'> | string>>(); // Tagged and untagged

// Branded types
type Brand = {readonly __brand: unique symbol};

// Literals
expectTypeOf<IsBooleanLiteral<true & Brand>>().toBe<true>();
expectTypeOf<IsBooleanLiteral<false & Brand>>().toBe<true>();
// Non-literals
expectTypeOf<IsBooleanLiteral<boolean & Brand>>().toBe<false>();
// Non-booleans
expectTypeOf<IsBooleanLiteral<string & Brand>>().toBe<false>();
// Literals and non-booleans
expectTypeOf<boolean>().toBe<IsBooleanLiteral<(true | string) & Brand>>();
// Non-literals and non-booleans
expectTypeOf<false>().toBe<IsBooleanLiteral<(boolean | string) & Brand>>();
// Unions
expectTypeOf<IsBooleanLiteral<(boolean & Brand) | (string & Brand)>>().toBe<false>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<(true & Brand) | (string & Brand)>>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<(true & Brand) | string>>(); // Branded and untagged

// Uncollapsed unions
expectTypeOf<boolean>().toBe<IsBooleanLiteral<true | 1 | 2 | (number & {})>>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<LiteralUnion<1 | 2 | false, number>>>();
expectTypeOf<IsBooleanLiteral<LiteralUnion<'foo' | 'bar', string>>>().toBe<false>();
expectTypeOf<boolean>().toBe<IsBooleanLiteral<Tagged<LiteralUnion<false | 'a' | 'b', string>, 'Tag'>>>();

// Repeated tags preserve the distinction between literal and widened booleans.
expectTypeOf<IsBooleanLiteral<Tagged<Tagged<true, 'Flag'>, 'Validated'>>>().toBe<true>();
expectTypeOf<IsBooleanLiteral<Tagged<Tagged<boolean, 'Flag'>, 'Validated'>>>().toBe<false>();

// A field validator preserves the inferred model while distinguishing a fixed flag from boolean.
declare function booleanLiteralFields<const Model extends object>(model: Model): {[Key in keyof Model]: IsBooleanLiteral<Model[Key]>};
expectTypeOf(booleanLiteralFields({fixed: true, varying: true as boolean, nested: {value: true}}))
	.toBe<{readonly fixed: true; readonly varying: false; readonly nested: false}>();

function _readBooleanLiteralFlag<Value>(flag: IsBooleanLiteral<Value>): boolean {
	return flag;
}

// Primitive and branded members are normalized before classifying the complete boolean union.
expectTypeOf<IsBooleanLiteral<true | Tagged<false, 'Flag'>>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<false | Tagged<true, 'Flag'>>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<true | Tagged<true, 'Flag'>>>().toBe<true>();

// Boolean normalization must consider the complete boolean part of an open union.
expectTypeOf<IsBooleanLiteral<LiteralUnion<true, boolean> | object>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<LiteralUnion<false, true> | {enabled?: boolean}>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<LiteralUnion<true, false> | null | undefined>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<LiteralUnion<true, never>>>().toBe<true>();
expectTypeOf<IsBooleanLiteral<LiteralUnion<true, boolean> | {}>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<LiteralUnion<true | 'auto', string> | Record<string, unknown>>>().toBe<boolean>();
expectTypeOf<IsBooleanLiteral<LiteralUnion<'auto', string> | {enabled?: boolean}>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<Tagged<LiteralUnion<true, boolean>, 'Flag'> | {enabled?: boolean}>>().toBe<false>();
expectTypeOf<IsBooleanLiteral<Tagged<true, 'Flag'> | LiteralUnion<'auto', string> | {enabled?: boolean}>>().toBe<boolean>();
expectTypeOf<IsBooleanLiteral<Tagged<true, 'Flag'> | Tagged<false, 'Flag'> | {enabled?: boolean}>>().toBe<false>();

// A generic consumer can infer a boxed result and check whether it can be true.
type InferResult<Value> = [IsBooleanLiteral<Value>] extends infer Result extends [boolean] ? ([true] extends Result ? 'match' : 'other') : never;
expectTypeOf<InferResult<true>>().toBe<'match'>();
expectTypeOf<InferResult<false>>().toBe<'match'>();
expectTypeOf<InferResult<boolean>>().toBe<'other'>();
expectTypeOf<InferResult<any>>().toBe<'other'>();
expectTypeOf<InferResult<never>>().toBe<'other'>();
expectTypeOf<InferResult<unknown>>().toBe<'other'>();
