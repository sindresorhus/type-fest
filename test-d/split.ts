import {expectTypeOf} from 'nz';
import type {Flavor, Opaque, Split, SplitOptions, StringRepeat, Tagged, TupleOf} from '../index.d.ts';

declare function split<
	S extends string,
	Delimiter extends string,
>(string: S, separator: Delimiter): Split<S, Delimiter>;

const items = 'foo,bar,baz,waldo';

// General use.
expectTypeOf(split(items, ',')).toBe<['foo', 'bar', 'baz', 'waldo']>();

// Missing replacement character in original string.
expectTypeOf(split(items, ' ')).toBe<['foo,bar,baz,waldo']>();

// Empty string split (every character).
expectTypeOf(split(items, '')).toBe<[
	'f', 'o', 'o', ',', 'b', 'a', 'r', ',',
	'b', 'a', 'z', ',', 'w', 'a', 'l', 'd', 'o',
]>();

// Split single same character.
expectTypeOf(split(' ', ' ')).toBe<['', '']>();

// Split empty string by empty string.
expectTypeOf(split('', '')).toBe<[]>();

// Split empty string by any string.
expectTypeOf(split('', ' ')).toBe<['']>();

// Unions
expectTypeOf<Split<'a,b,c' | 'x,y,z', ','>>().toBe<['a', 'b', 'c'] | ['x', 'y', 'z']>();
expectTypeOf<Split<'a,b,c', ',' | 'b'>>().toBe<['a', 'b', 'c'] | ['a,', ',c']>();
expectTypeOf<Split<'a,b,c' | 'x:y:z', ',' | ':'>>().toBe<['a', 'b', 'c'] | ['a,b,c'] | ['x', 'y', 'z'] | ['x:y:z']>();

// -- strict: false --
// NOTE: The behaviour covered in the test below is not accurate because the `a.b.${string}` type might hold a value like `a.b.c.d`,
// which, when split by `.`, would result in `['a', 'b', 'c', 'd']`, which wouldn't conform to the output type of `['a', 'b', string]`.
expectTypeOf<Split<`a.b.${string}`, '.', {strict: false}>>().toBe<['a', 'b', string]>();

// Ensure the last dynamic "string" is not dropped when split by `''`.
// https://github.com/sindresorhus/type-fest/issues/1203
expectTypeOf<Split<`ab${string}`, '', {strict: false}>>().toBe<['a', 'b', string]>();

// -- strict: true --
expectTypeOf<Split<string, ''>>().toBe<string[]>();
expectTypeOf<Split<Uppercase<string>, '-'>>().toBe<string[]>();
expectTypeOf<Split<`on${string}`, 'n'>>().toBe<string[]>();
expectTypeOf<Split<'a,b,c', string>>().toBe<string[]>();
expectTypeOf<Split<'a,b,c', Lowercase<string>>>().toBe<string[]>();
expectTypeOf<Split<'a,b,c', `,${string}`, {strict: true}>>().toBe<string[]>();
expectTypeOf<Split<`on${string}`, Lowercase<string>, {strict: true}>>().toBe<string[]>();

expectTypeOf<Split<'a,b,c' | `bye, ${string}`, ',', {strict: true}>>().toBe<['a', 'b', 'c'] | string[]>();
expectTypeOf<Split<'a,b,c', ',' | `b${string}`, {strict: true}>>().toBe<['a', 'b', 'c'] | string[]>();
expectTypeOf<Split<'a,b,c' | `bye, ${string}`, ',' | `b${string}`, {strict: true}>>().toBe<['a', 'b', 'c'] | string[]>();

// Recursion depth at which a non-tail recursive implementation starts to fail.
type FiftyZeroes = StringRepeat<'0', 50>;
expectTypeOf<Split<FiftyZeroes, ''>>().toBe<TupleOf<50, '0'>>();

// Character splitting stays precise at the former one-character recursion limit.
type NineHundredNinetyNineZeroes = StringRepeat<'0', 999>;
expectTypeOf<Split<NineHundredNinetyNineZeroes, ''>>().toBe<TupleOf<999, '0'>>();

// The non-strict option splits only the literal parts it can see, so a subject whose literal parts have no delimiter is one part, even when its non-literal parts could contain one. `Get` relies on this to read a non-literal path as a single key.
expectTypeOf<Split<string, ',', {strict: false}>>().toBe<[string]>();
declare const numberPatternSplit: [`v${number}`];
expectTypeOf<Split<`v${number}`, '.', {strict: false}>>().toBe<typeof numberPatternSplit>();

// Brands on a string or its delimiter do not change how the underlying characters split.
expectTypeOf<Split<Tagged<'foo,bar', 'Text'>, ','>>().toBe<['foo', 'bar']>();
expectTypeOf<Split<'foo,bar', Tagged<',', 'Delimiter'>>>().toBe<['foo', 'bar']>();
expectTypeOf<Split<Tagged<'ab', 'Text'>, Tagged<'', 'Delimiter'>>>().toBe<['a', 'b']>();

expectTypeOf<Split<Opaque<'foo::bar::', 'Text'>, Opaque<'::', 'Delimiter'>>>().toBe<['foo', 'bar', '']>();
expectTypeOf<Split<Tagged<Tagged<'foo,bar', 'First'>, 'Second'>, ','>>().toBe<['foo', 'bar']>();
expectTypeOf<Split<'foo,bar' & {readonly __brand: unique symbol}, ','>>().toBe<['foo', 'bar']>();
expectTypeOf<Split<Tagged<'a,b' | 'c,d', 'Text'>, Tagged<',' | ';', 'Delimiter'>>>().toBe<['a', 'b'] | ['a,b'] | ['c', 'd'] | ['c,d']>();
expectTypeOf<Split<Tagged<'', 'Text'>, Tagged<'', 'Delimiter'>>>().toBe<[]>();
expectTypeOf<Split<Tagged<'', 'Text'>, ','>>().toBe<['']>();
expectTypeOf<Split<Tagged<'a,,b', 'Text'>, ','>>().toBe<['a', '', 'b']>();
expectTypeOf<Split<Tagged<'foo', 'Text'>, ','>>().toBe<['foo']>();
expectTypeOf<Split<Tagged<string, 'Text'>, ','>>().toBe<string[]>();
expectTypeOf<Split<'foo,bar', Tagged<string, 'Delimiter'>>>().toBe<string[]>();
expectTypeOf<Split<Tagged<`foo,${string}`, 'Text'>, ','>>().toBe<string[]>();
expectTypeOf<Split<Tagged<`foo,${string}`, 'Text'>, ',', {strict: false}>>().toBe<['foo', string]>();
expectTypeOf<Split<any, ','>>().toBe<string[]>();
expectTypeOf<Split<'foo', any>>().toBe<string[]>();
expectTypeOf<Split<never, ','>>().toBe<never>();
expectTypeOf<Split<'foo', never>>().toBe<never>();
// @ts-expect-error
expectTypeOf<Split<unknown, ','>>();
// @ts-expect-error
expectTypeOf<Split<'foo', unknown>>();

// A generic split result stays assignable to `string[]`.
function _readSplitPath<Input extends string>(parts: Split<Input, '.'>): string[] {
	return parts;
}

// Multi-character delimiters consume each match once, even when candidate matches overlap.
expectTypeOf<Split<'aaaaa', 'aa'>>().toBe<['', '', 'a']>();
expectTypeOf<Split<'aaaa', 'aa'>>().toBe<['', '', '']>();

// Delimited records preserve empty fields and leave unmatched line endings within a field.
expectTypeOf<Split<',a,,b,', ','>>().toBe<['', 'a', '', 'b', '']>();
expectTypeOf<Split<'a\r\nb\nc\r\n', '\r\n'>>().toBe<['a', 'b\nc', '']>();

// Normalized literal inputs retain independent union members and generic option reductions.
expectTypeOf<Split<Flavor<'api.v1' | 'api.v2', 'Text'>, '.'>>().toBe<['api', 'v1'] | ['api', 'v2']>();
expectTypeOf<Split<any, any>>().toBe<string[]>();
expectTypeOf<Split<any, ',', {strict: false}>>().toBe<[any] | [string, string]>();
expectTypeOf<Split<never, never>>().toBe<never>();

function _readSplitWithOptions<Input extends string, Options extends SplitOptions>(parts: Split<Input, '.', Options>): string[] {
	return parts;
}

// Disabling literal checks still splits each normalized delimiter alternative independently.
expectTypeOf<Split<Tagged<'api.name' | 'api/name', 'Text'>, Tagged<'.' | '/', 'Delimiter'>, {strict: false}>>()
	.toBe<['api', 'name'] | ['api.name'] | ['api/name']>();
expectTypeOf<Split<never, any, {strict: false}>>().toBe<never>();
expectTypeOf<Split<'api.name', never, {strict: false}>>().toBe<never>();

function _readNonStrictSplit<Input extends string, Delimiter extends string>(parts: Split<Input, Delimiter, {strict: false}>): string[] {
	return parts;
}

function _readKnownSplitWithOptions<Options extends SplitOptions>(parts: Split<'api.name', '.', Options>): ['api', 'name'] {
	return parts;
}

// Known inputs have the same result for every literal-check option.
function _readSplitAlternatives<Options extends SplitOptions>(parts: Split<'api.name' | 'api/version', '.' | '/', Options>): ['api', 'name'] | ['api.name'] | ['api', 'version'] | ['api/version'] {
	return parts;
}

function _readEmptySplitWithOptions<Options extends SplitOptions>(parts: Split<'', '', Options>): [] {
	return parts;
}

function _readTaggedSplitWithOptions<Options extends SplitOptions>(parts: Split<Tagged<'api.name', 'Text'>, Tagged<'.', 'Delimiter'>, Options>): ['api', 'name'] {
	return parts;
}

function _constructKnownSplitWithOptions<Options extends SplitOptions>(parts: ['api', 'name']): Split<'api.name', '.', Options> {
	return parts;
}

// Character splitting preserves combining marks and both characters of a line ending.
expectTypeOf<Split<'e\u{301}\r\n本', ''>>().toBe<['e', '\u{301}', '\r', '\n', '本']>();
expectTypeOf<Split<'a_b', '' | '_'>>().toBe<['a', '_', 'b'] | ['a', 'b']>();

// Non-literal fragments retain the established non-strict behavior.
expectTypeOf<Split<`${string}ab`, '', {strict: false}>>().toBe<[string, 'a', 'b']>();
expectTypeOf<Split<`v${number}`, '', {strict: false}>>().toBe<['v', `${number}`]>();
expectTypeOf<Split<`head::first::second::${number}::last::${string}`, '::', {strict: false}>>().toBe<['head', 'first', 'second', `${number}`, 'last', string]>();
expectTypeOf<Split<any, ''>>().toBe<string[]>();
expectTypeOf<Split<never, ''>>().toBe<never>();

// A character list can cross a marker in a long generated literal without hitting the recursion limit.
type LongText = `${StringRepeat<'a', 600>}X${StringRepeat<'b', 600>}`;
type LongCharacters = Split<LongText, ''>;
expectTypeOf<LongCharacters['length']>().toBe<1201>();
expectTypeOf<LongCharacters[599]>().toBe<'a'>();
expectTypeOf<LongCharacters[600]>().toBe<'X'>();
expectTypeOf<LongCharacters[601]>().toBe<'b'>();
expectTypeOf<LongCharacters[1200]>().toBe<'b'>();

// Whole batches preserve both end fields beyond the one-match recursion limit.
type WideRecord = `header::${StringRepeat<'field::', 1200>}checksum`;
expectTypeOf<Split<WideRecord, '::'>>().toBe<['header', ...TupleOf<1200, 'field'>, 'checksum']>();

function _constructKnownCharacters<Options extends SplitOptions>(characters: ['a', 'b']): Split<'ab', '', Options> {
	return characters;
}

function _readCharactersWithOptions<Input extends string, Options extends SplitOptions>(characters: Split<Input, '', Options>): string[] {
	return characters;
}

// Long batches keep entries in order, including the empty field after the final delimiter.
type BatchedRows = Split<`${StringRepeat<'line,', 99>}checkpoint,${StringRepeat<'line,', 1500>}footer,`, ','>;
expectTypeOf<BatchedRows['length']>().toBe<1602>();
expectTypeOf<[BatchedRows[98], BatchedRows[99], BatchedRows[100], BatchedRows[1600], BatchedRows[1601]]>().toBe<['line', 'checkpoint', 'line', 'footer', '']>();

// Empty-delimiter splitting keeps the same template parts as character conversion.
type WideTemplateText = `${StringRepeat<'x', 2100>}${number}:z`;
expectTypeOf<Split<WideTemplateText, '', {strict: false}>>().toBe<[...TupleOf<2100, 'x'>, `${number}`, ':', 'z']>();

// A wide literal list retains both empty fields and the final segment.
type WideSeparatedFields = Split<`${StringRepeat<'id,,', 1150>}tail`, ','>;
expectTypeOf<WideSeparatedFields['length']>().toBe<2301>();
expectTypeOf<[WideSeparatedFields[0], WideSeparatedFields[1], WideSeparatedFields[99], WideSeparatedFields[100], WideSeparatedFields[2300]]>()
	.toBe<['id', '', '', 'id', 'tail']>();
