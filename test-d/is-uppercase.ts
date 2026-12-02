import {expectTypeOf} from 'nz';
import type {IsUppercase, StringRepeat, Tagged} from '../index.d.ts';

// Literals
expectTypeOf<IsUppercase<'ABC'>>().toBe<true>();
expectTypeOf<IsUppercase<''>>().toBe<true>();
expectTypeOf<IsUppercase<'123'>>().toBe<true>();
expectTypeOf<IsUppercase<'!@#'>>().toBe<true>();

expectTypeOf<IsUppercase<'Abc'>>().toBe<false>();
expectTypeOf<IsUppercase<'abc'>>().toBe<false>();

// Unicode casing can expand into multiple code points, while emoji have no case.
expectTypeOf<IsUppercase<'ß'>>().toBe<false>();
expectTypeOf<IsUppercase<'İ'>>().toBe<true>();
expectTypeOf<IsUppercase<'🦄'>>().toBe<true>();

// Non-literals
expectTypeOf<IsUppercase<Uppercase<string>>>().toBe<true>();
expectTypeOf<IsUppercase<Uppercase<`on${string}`>>>().toBe<true>();

expectTypeOf<IsUppercase<Lowercase<string>>>().toBe<false>();
expectTypeOf<IsUppercase<Uncapitalize<`ON${string}`>>>().toBe<false>();
expectTypeOf<IsUppercase<`ON${Uncapitalize<string>}`>>().toBe<false>();
expectTypeOf<IsUppercase<Uncapitalize<`${string}END`>>>().toBe<false>();

expectTypeOf<boolean>().toBe<IsUppercase<string>>();
expectTypeOf<boolean>().toBe<IsUppercase<`ON${string}`>>();
expectTypeOf<boolean>().toBe<IsUppercase<Capitalize<string>>>();
expectTypeOf<boolean>().toBe<IsUppercase<Capitalize<`ON${string}`>>>();
expectTypeOf<boolean>().toBe<IsUppercase<`ON${Capitalize<string>}`>>();
expectTypeOf<boolean>().toBe<IsUppercase<`${number}`>>();

expectTypeOf<IsUppercase<`sTART${string}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${string}eND`>>().toBe<false>();
expectTypeOf<IsUppercase<`${string}mID${string}`>>().toBe<false>();

// Complex non-literals
expectTypeOf<IsUppercase<`${Uppercase<string>}${Uppercase<string>}`>>().toBe<true>();

expectTypeOf<IsUppercase<`${Lowercase<string>}${Uppercase<string>}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${Uppercase<string>}${Lowercase<string>}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${Uppercase<string>}${Lowercase<string>}${Uppercase<string>}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${Uncapitalize<string>}${Uppercase<string>}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${Uppercase<string>}${Uncapitalize<string>}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${string}${Uncapitalize<string>}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${number}${Uncapitalize<string>}`>>().toBe<false>();

expectTypeOf<boolean>().toBe<IsUppercase<`${string}${Uppercase<string>}`>>();
expectTypeOf<boolean>().toBe<IsUppercase<`${string}${string}`>>();
expectTypeOf<boolean>().toBe<IsUppercase<`${Uppercase<string>}${Uppercase<string>}${string}`>>();
expectTypeOf<boolean>().toBe<IsUppercase<`${string}${Capitalize<string>}`>>();
expectTypeOf<boolean>().toBe<IsUppercase<`${number}/${number}`>>();
expectTypeOf<boolean>().toBe<IsUppercase<`${string}${number}`>>();

// Unions
expectTypeOf<IsUppercase<'ABC' | 'XYZ'>>().toBe<true>(); // Both `true`
expectTypeOf<IsUppercase<'ABc' | 'XyZ'>>().toBe<false>(); // Both `false`
expectTypeOf<boolean>().toBe<IsUppercase<'ABC' | 'aBC'>>(); // One `true`, one `false`
expectTypeOf<boolean>().toBe<IsUppercase<'ABC' | `${Capitalize<string>}END`>>(); // One `true`, one `boolean`
expectTypeOf<boolean>().toBe<IsUppercase<'XyZ' | `ABC${string}`>>(); // One `false`, one `boolean`

// A character with no case is not changed by uppercasing either, so it counts as uppercase, the same as it counts as lowercase in the sibling type.
expectTypeOf<IsUppercase<'A1_B'>>().toBe<true>();
expectTypeOf<IsUppercase<'a1_b'>>().toBe<false>();
expectTypeOf<IsUppercase<'123'>>().toBe<true>();
expectTypeOf<IsUppercase<'_-.'>>().toBe<true>();

// A character that uppercasing changes is not uppercase, even though none of the lowercase-shaped patterns name it: a titlecase digraph such as `ǅ` uppercases to `Ǆ`, so it answers `false` rather than the undecided `boolean`.
expectTypeOf<IsUppercase<'ǅ'>>().toBe<false>();
expectTypeOf<IsUppercase<'ǈ'>>().toBe<false>();
expectTypeOf<IsUppercase<'ǋ'>>().toBe<false>();
expectTypeOf<IsUppercase<'ǲ'>>().toBe<false>();
expectTypeOf<IsUppercase<'ᾈ'>>().toBe<false>();

// Whole string literals do not need a character-by-character traversal.
expectTypeOf<IsUppercase<StringRepeat<'A', 1500>>>().toBe<true>();
expectTypeOf<IsUppercase<`${StringRepeat<'A', 1500>}a`>>().toBe<false>();
expectTypeOf<IsUppercase<StringRepeat<'a', 1500>>>().toBe<false>();
expectTypeOf<IsUppercase<StringRepeat<'A', 1500> | 'a'>>().toBe<boolean>();
expectTypeOf<IsUppercase<Tagged<'AA', 'Text'>>>().toBe<true>();
expectTypeOf<IsUppercase<Tagged<'Aa', 'Text'>>>().toBe<false>();
expectTypeOf<IsUppercase<Tagged<Tagged<'AA', 'Text'>, 'Validated'>>>().toBe<true>();
expectTypeOf<IsUppercase<any>>().toBe<boolean>();
expectTypeOf<IsUppercase<never>>().toBe<false>();
// @ts-expect-error - Only strings have letter casing.
type UnknownCase = IsUppercase<unknown>;

// String enum members are checked by their values.
enum UppercaseText {
	Upper = 'ABC',
	Mixed = 'AbC',
	Empty = '',
}

expectTypeOf<IsUppercase<UppercaseText.Upper>>().toBe<true>();
expectTypeOf<IsUppercase<UppercaseText.Mixed>>().toBe<false>();
expectTypeOf<IsUppercase<UppercaseText.Empty>>().toBe<true>();
expectTypeOf<IsUppercase<UppercaseText>>().toBe<boolean>();
expectTypeOf<IsUppercase<Tagged<UppercaseText.Upper, 'Text'>>>().toBe<true>();

// A known mismatch decides a partially known string without walking its unknown suffix.
expectTypeOf<IsUppercase<`a${StringRepeat<'A', 1200>}${string}`>>().toBe<false>();
expectTypeOf<IsUppercase<`ab${string}` | `OK${string}`>>().toBe<boolean>();
expectTypeOf<IsUppercase<`\u{1C5}${string}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${number}a${string}`>>().toBe<false>();
expectTypeOf<IsUppercase<`9${Uppercase<string>}`>>().toBe<true>();

function _readUppercaseFlag<Value extends string>(value: IsUppercase<Value>): boolean {
	return value;
}

// The literal prefix can exceed the compiler's recursion limit for single-character steps.
type LongCasePrefix = StringRepeat<'GOOD_VALUE', 160>;
expectTypeOf<IsUppercase<`${LongCasePrefix}${string}`>>().toBe<boolean>();
expectTypeOf<IsUppercase<`${LongCasePrefix}${Uppercase<string>}`>>().toBe<true>();
expectTypeOf<IsUppercase<`${LongCasePrefix}bad${string}`>>().toBe<false>();
expectTypeOf<IsUppercase<`${LongCasePrefix}${Lowercase<string>}`>>().toBe<false>();

// Case-constrained placeholders remain definite across many fragments.
type UppercaseFields = StringRepeat<`${Uppercase<string>}-COLUMN`, 105>;
expectTypeOf<IsUppercase<UppercaseFields>>().toBe<true>();
expectTypeOf<IsUppercase<`${UppercaseFields}-last`>>().toBe<false>();
