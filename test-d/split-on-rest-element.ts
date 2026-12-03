import {expectTypeOf} from 'nz';
import type {FixedLengthArray, SplitOnRestElement, TupleOf, UnknownArray, Tagged} from '../index.d.ts';

// Fixed tuples (No rest element)
expectTypeOf<[[], [], []]>().toBe<SplitOnRestElement<[]>>();
expectTypeOf<[[1], [], []]>().toBe<SplitOnRestElement<[1]>>();
expectTypeOf<[[1, 2, 3], [], []]>().toBe<SplitOnRestElement<[1, 2, 3]>>();
expectTypeOf<readonly [['a', 'b', 'c'], [], []]>().toBe<SplitOnRestElement<readonly ['a', 'b', 'c']>>();

// Rest elements (true variadic)
expectTypeOf<[[1], number[], []]>().toBe<SplitOnRestElement<[1, ...number[]]>>();
expectTypeOf<[[], string[], []]>().toBe<SplitOnRestElement<[...string[]]>>();
expectTypeOf<[[], never[], []]>().toBe<SplitOnRestElement<[...never[]]>>();
expectTypeOf<[[1], number[], [2]]>().toBe<SplitOnRestElement<[1, ...number[], 2]>>();
expectTypeOf<[['a'], string[], ['b']]>().toBe<SplitOnRestElement<['a', ...string[], 'b']>>();
expectTypeOf<[[], boolean[], [string]]>().toBe<SplitOnRestElement<[...boolean[], string]>>();
expectTypeOf<[[], string[], ['x', 'y']]>().toBe<SplitOnRestElement<[...string[], 'x', 'y']>>();
expectTypeOf<[[], never[], [1]]>().toBe<SplitOnRestElement<[...never[], 1]>>();
expectTypeOf<[[undefined], boolean[], [null]]>().toBe<SplitOnRestElement<[undefined, ...boolean[], null]>>();
expectTypeOf<[[void], never[], [1]]>().toBe<SplitOnRestElement<[void, ...never[], 1]>>();
expectTypeOf<[[null], any[], [null]]>().toBe<SplitOnRestElement<[null, ...any[], null]>>();
expectTypeOf<[[], Array<{id: string}>, [number]]>().toBe<SplitOnRestElement<[...Array<{id: string}>, number]>>();
expectTypeOf<[[1], Array<readonly [string, number]>, [2]]>().toBe<SplitOnRestElement<[1, ...Array<readonly [string, number]>, 2]>>();

// Generic arrays
expectTypeOf<[[], string[], []]>().toBe<SplitOnRestElement<string[]>>();
expectTypeOf<[[], number[], []]>().toBe<SplitOnRestElement<number[]>>();
expectTypeOf<[[], unknown[], []]>().toBe<SplitOnRestElement<unknown[]>>();
expectTypeOf<[[], any[], []]>().toBe<SplitOnRestElement<any[]>>();

// Unions
expectTypeOf<[[], Array<string | number>, [boolean]]>().toBe<SplitOnRestElement<[...Array<string | number>, boolean]>>();
expectTypeOf<[[1, 2], [], []] | [[3, 4], [], []]>().toBe<SplitOnRestElement<[1, 2] | [3, 4]>>();
expectTypeOf<[[1], number[], []] | [['foo'], string[], []]>().toBe<SplitOnRestElement<[1, ...number[]] | ['foo', ...string[]]>>();

// Preserve optional
expectTypeOf<[[0, 1?, 2?], never[], []]>().toBe<SplitOnRestElement<[0, 1?, 2?, ...never[]]>>();
expectTypeOf<[[number?], string[], []]>().toBe<SplitOnRestElement<[number?, ...string[]]>>();
expectTypeOf<[[number, boolean?], string[], []]>().toBe<SplitOnRestElement<[number, boolean?, ...string[]]>>();

// Remove optional
expectTypeOf<[[0, 1, 2], never[], []]>().toBe<SplitOnRestElement<[0, 1?, 2?, ...never[]], {preserveOptionalModifier: false}>>();
expectTypeOf<[[number], string[], []]>().toBe<SplitOnRestElement<[number?, ...string[]], {preserveOptionalModifier: false}>>();
expectTypeOf<[[number, boolean], string[], []]>().toBe<SplitOnRestElement<[number, boolean?, ...string[]], {preserveOptionalModifier: false}>>();

// Readonly
expectTypeOf<readonly [[], [], []]>().toBe<SplitOnRestElement<readonly []>>();
expectTypeOf<readonly [[number], [], []] | [[string], [], []]>().toBe<SplitOnRestElement<readonly [number] | [string]>>();
expectTypeOf<readonly [[], number[], [2]]>().toBe<SplitOnRestElement<readonly [...number[], 2]>>();
expectTypeOf<readonly [[1], string[], [2]] | readonly [['foo'?], string[], []]>().toBe<SplitOnRestElement<readonly [1, ...string[], 2] | readonly ['foo'?, ...string[]]>>();
expectTypeOf<readonly [[1, 2, 3], [], []]>().toBe<SplitOnRestElement<readonly [1, 2, 3]>>();

// Edge: `never` / `any`
expectTypeOf<any>().toBe<SplitOnRestElement<any>>();
expectTypeOf<never>().toBe<SplitOnRestElement<never>>();

// Long tuples
type FiftyZeroes = TupleOf<50, '0'>;
expectTypeOf<[FiftyZeroes, number[], FiftyZeroes]>().toBe<SplitOnRestElement<[...FiftyZeroes, ...number[], ...FiftyZeroes]>>();

type FourHundredNinetyNineZeroes = TupleOf<499, '0'>;
expectTypeOf<[FourHundredNinetyNineZeroes, number[], FourHundredNinetyNineZeroes]>().toBe<SplitOnRestElement<[...FourHundredNinetyNineZeroes, ...number[], ...FourHundredNinetyNineZeroes]>>();

// Generic instantiations
type Assignability<_T extends UnknownArray> = unknown;
type TestAssignability<T extends UnknownArray> = Assignability<SplitOnRestElement<T>>;

// The rest part is the input verbatim, so a readonly-only rest array must not bake `readonly` in, the way the neighbouring case does not.
declare const readonlyRestOnly: SplitOnRestElement<readonly [...string[]]>;
expectTypeOf(readonlyRestOnly).toBe<readonly [[], string[], []]>();

// A required prefix stays readable while options controlling later optional elements are generic.
function _readRequiredPrefix<Value, Options extends {preserveOptionalModifier?: boolean}>(value: SplitOnRestElement<[Value, string?], Options>): Value {
	return value[0][0];
}

function _readReadonlyPrefix<Value, Options extends {preserveOptionalModifier?: boolean}>(value: SplitOnRestElement<readonly [Value, string?], Options>): Value {
	return value[0][0];
}

// Required tuples can be copied without changing explicit values or the mutability of their parts.
expectTypeOf<SplitOnRestElement<readonly [never, any, unknown, undefined]>>().toBe<readonly [[never, any, unknown, undefined], [], []]>();
expectTypeOf<SplitOnRestElement<[1, 2], {preserveOptionalModifier: false}>>().toBe<[[1, 2], [], []]>();
expectTypeOf<SplitOnRestElement<string[] & {length: 3}>>().toBe<[[], string[], []]>();
expectTypeOf<SplitOnRestElement<TupleOf<500, 'value'>>>().toBe<[TupleOf<500, 'value'>, [], []]>();

// A wide fixed tuple can preserve or remove optional modifiers without a position-by-position split.
type WideOptionalFields = readonly [key: 'start', onError?: () => void, value?: 1 | undefined, ...fields: Partial<TupleOf<1200, 0>>];
expectTypeOf<SplitOnRestElement<WideOptionalFields>>().toBe<readonly [[...WideOptionalFields], [], []]>();
expectTypeOf<SplitOnRestElement<WideOptionalFields, {preserveOptionalModifier: false}>>()
	.toBe<readonly [['start', () => void, 1 | undefined, ...TupleOf<1200, 0>], [], []]>();
expectTypeOf<SplitOnRestElement<[never, never?], {preserveOptionalModifier: false}>>().toBe<[[never, undefined], [], []]>();

// A wide optional prefix is also split when the tuple ends with a rest element.
type WideOptionalFieldsWithRest = readonly [...WideOptionalFields, ...RegExp[]];
expectTypeOf<SplitOnRestElement<WideOptionalFieldsWithRest>>().toBe<readonly [[...WideOptionalFields], RegExp[], []]>();
expectTypeOf<SplitOnRestElement<WideOptionalFieldsWithRest, {preserveOptionalModifier: false}>>()
	.toBe<readonly [['start', () => void, 1 | undefined, ...TupleOf<1200, 0>], RegExp[], []]>();
// @ts-expect-error The input must be an array.
type UnknownSplitInput = SplitOnRestElement<unknown>;

function _makeRequiredParts<Value, Options extends {preserveOptionalModifier?: boolean}>(value: Value): SplitOnRestElement<readonly [Value, Value], Options> {
	return [[value, value], [], []];
}

function _constructRequiredPosition<Value>(value: Value): SplitOnRestElement<readonly [0, Value?], {preserveOptionalModifier: false}>[0][1] {
	return value;
}

declare const requiredParts: SplitOnRestElement<readonly [1, 2]>;
requiredParts[0][1] = 2;
// @ts-expect-error The outer tuple retains the input's readonly modifier.
requiredParts[0] = [1, 2];

// Required positions retain their order across complete groups and the remaining positions at either end.
expectTypeOf<SplitOnRestElement<readonly [1, 2, 3, 4, 5, 6, ...boolean[], 7, 8, 9, 10, 11, 12]>>()
	.toBe<readonly [[1, 2, 3, 4, 5, 6], boolean[], [7, 8, 9, 10, 11, 12]]>();

// The required prefix cannot absorb an optional position or change its explicitly declared undefined.
type SentinelPrefix = [never, any, unknown, undefined, null];
expectTypeOf<SplitOnRestElement<readonly [...SentinelPrefix, (Date | undefined)?, ...RegExp[]]>>()
	.toBe<readonly [[...SentinelPrefix, (Date | undefined)?], RegExp[], []]>();
expectTypeOf<SplitOnRestElement<readonly [...SentinelPrefix, (Date | undefined)?, ...RegExp[]], {preserveOptionalModifier: false}>>()
	.toBe<readonly [[...SentinelPrefix, Date | undefined], RegExp[], []]>();
expectTypeOf<SplitOnRestElement<[...unknown[], ...SentinelPrefix]>>().toBe<[[], unknown[], SentinelPrefix]>();

// Distribution keeps separate prefixes, suffixes, rest types, and outer readonly modifiers.
expectTypeOf<SplitOnRestElement<readonly [1, 2, 3, 4, 5, ...string[]] | [...number[], 6, 7, 8, 9, 10]>>()
	.toBe<readonly [[1, 2, 3, 4, 5], string[], []] | [[], number[], [6, 7, 8, 9, 10]]>();

// A variable argument list can have more fixed positions than a one-position traversal can visit.
type LongPrefix = TupleOf<550, 'before'>;
type LongSuffix = TupleOf<550, 'after'>;
type LongArgumentList = readonly [...LongPrefix, ...number[], ...LongSuffix];
expectTypeOf<SplitOnRestElement<LongArgumentList>>().toBe<readonly [LongPrefix, number[], LongSuffix]>();

// Required suffix chunks follow the rest element and retain the order of every position.
type ChunkedSuffix = [
	0, 1, 2, 3, 4, 5, 6, 7, 8, 9,
	10, 11, 12, 13, 14, 15, 16, 17, 18, 19,
	20, 21, 22, 23, 24, 25, 26, 27, 28, 29,
	30, 31, 32, 33, 34, 35, 36, 37, 38, 39,
	40, 41, 42, 43, 44, 45, 46, 47, never, any, unknown,
];
expectTypeOf<SplitOnRestElement<readonly ['start', ...string[], ...ChunkedSuffix]>>()
	.toBe<readonly [['start'], string[], ChunkedSuffix]>();

// Required chunks retain their order and hand off to optional inference at the end of the prefix.
type ChunkedPrefix = [...TupleOf<49, 'first'>, 'boundary', 'next', ...TupleOf<50, 'last'>];
type OptionalArgumentList = readonly [...ChunkedPrefix, (Date | undefined)?, ...RegExp[]];
expectTypeOf<SplitOnRestElement<OptionalArgumentList>>().toBe<readonly [[...ChunkedPrefix, (Date | undefined)?], RegExp[], []]>();
expectTypeOf<SplitOnRestElement<OptionalArgumentList, {preserveOptionalModifier: false}>>().toBe<readonly [[...ChunkedPrefix, Date | undefined], RegExp[], []]>();

function _readChunkedPrefix<Value>(parts: SplitOnRestElement<readonly [...TupleOf<49, 1>, Value, ...number[], 'end']>): Value {
	return parts[0][49];
}

function _readGroupedPrefix<Value, Options extends {preserveOptionalModifier?: boolean}>(parts: SplitOnRestElement<readonly [1, 2, 3, 4, Value, string?, ...unknown[]], Options>): Value {
	return parts[0][4];
}

function _readGroupedSuffix<Value, Options extends {preserveOptionalModifier?: boolean}>(parts: SplitOnRestElement<readonly [...unknown[], string, number, boolean, Date, Value], Options>): Value {
	return parts[2][4];
}

function _readChunkedSuffix<Value>(parts: SplitOnRestElement<readonly [...unknown[], ...TupleOf<24, number>, Value]>): Value {
	return parts[2][24];
}

function _constructGroupedParts<Value>(value: Value): SplitOnRestElement<readonly [1, 2, 3, 4, Value, ...string[]]> {
	return [[1, 2, 3, 4, value], [], []];
}

// Empty, optional, and rest-only branches decide the outer access independently.
expectTypeOf<SplitOnRestElement<readonly string[] | []>>().toBe<readonly [[], string[], []] | [[], [], []]>();
expectTypeOf<SplitOnRestElement<string[] | readonly []>>().toBe<[[], string[], []] | readonly [[], [], []]>();
expectTypeOf<SplitOnRestElement<[never?]>>().toBe<[[never?], [], []]>();
expectTypeOf<SplitOnRestElement<readonly [1?, ...string[]] | [2?, ...Date[]]>>().toBe<readonly [[1?], string[], []] | [[2?], Date[], []]>();
expectTypeOf<SplitOnRestElement<readonly [(1 | undefined)?, ...string[]] | [2?, ...Date[]], {preserveOptionalModifier: false}>>().toBe<readonly [[1 | undefined], string[], []] | [[2], Date[], []]>();

// All three parts are mutable even when the result's outer tuple is readonly.
declare const shallowReadonlyParts: SplitOnRestElement<readonly [{id: string}, ...number[], string[]]>;
expectTypeOf(shallowReadonlyParts).toBe<readonly [[{id: string}], number[], [string[]]]>();
shallowReadonlyParts[0][0] = {id: 'replacement'};
shallowReadonlyParts[1].push(1);
shallowReadonlyParts[2][0] = ['replacement'];
// @ts-expect-error The readonly outer tuple cannot replace a complete part.
shallowReadonlyParts[1] = [1];

// Nested readonly values stay readonly inside the mutable parts.
expectTypeOf<SplitOnRestElement<[readonly string[], ...Array<readonly number[]>, {readonly id: string}]>>().toBe<[[readonly string[]], Array<readonly number[]>, [{readonly id: string}]]>();
expectTypeOf<SplitOnRestElement<[readonly string[], ...Array<readonly number[]>, {readonly id: string}]>>().not.toBeAssignableTo<[[string[]], number[][], [{readonly id: string}]]>();

// A tuple's metadata does not change the order of its fixed and rest positions.
expectTypeOf<SplitOnRestElement<Tagged<readonly [...flags: boolean[], name: 'name', assertion: 2], 'Row'>>>()
	.toBe<readonly [[], boolean[], ['name', 2]]>();
expectTypeOf<SplitOnRestElement<readonly [name: 'name', ...flags: boolean[], assertion: 2] & {label: string}>>()
	.toBe<readonly [['name'], boolean[], [2]]>();

// The fixed array's declared positions do not become an unknown-length rest element.
expectTypeOf<SplitOnRestElement<FixedLengthArray<'field', 3>>>().toBe<readonly [['field', 'field', 'field'], [], []]>();
expectTypeOf<SplitOnRestElement<FixedLengthArray<'field', 0 | 2>>>().toBe<readonly [[], [], []] | readonly [['field', 'field'], [], []]>();
expectTypeOf<SplitOnRestElement<FixedLengthArray<string, 2> & {0: 'first'}>>().toBe<readonly [['first', string], [], []]>();

function _readFixedPrefix<Value>(value: SplitOnRestElement<FixedLengthArray<Value, 2>>[0]): [Value, Value] {
	return value;
}

function _readGenericOptionalPosition<Value extends string>(result: SplitOnRestElement<[number, (Value | 'end')?], {preserveOptionalModifier: false}>[0][1]): Value | 'end' {
	return result;
}

function _readGenericOptionalBlock<Value extends string>(result: SplitOnRestElement<[...Partial<TupleOf<24, number>>, (Value | 'end')?], {preserveOptionalModifier: false}>[0][24]): Value | 'end' {
	return result;
}

expectTypeOf<SplitOnRestElement<[...Partial<TupleOf<24, 1>>, never?], {preserveOptionalModifier: false}>>()
	.toBe<[[...TupleOf<24, 1>, undefined], [], []]>();
