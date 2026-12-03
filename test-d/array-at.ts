import {expectTypeOf} from 'nz';
import type {ArrayAt, FixedLengthArray, Opaque, PositiveInfinity, NegativeInfinity, Tagged, TupleOf} from '../index.d.ts';

expectTypeOf<ArrayAt<[string], 0>>().toBe<string>();
expectTypeOf<ArrayAt<[string], -1>>().toBe<string>();

expectTypeOf<ArrayAt<[], 0>>().toBe<undefined>();
expectTypeOf<ArrayAt<[], -1>>().toBe<undefined>();

expectTypeOf<ArrayAt<[number, boolean], 0>>().toBe<number>();
expectTypeOf<ArrayAt<[number, boolean], 1>>().toBe<boolean>();
expectTypeOf<ArrayAt<[number, boolean], 2>>().toBe<undefined>();
expectTypeOf<ArrayAt<[number, boolean], 99>>().toBe<undefined>();
expectTypeOf<ArrayAt<[number, boolean], -1>>().toBe<boolean>();
expectTypeOf<ArrayAt<[number, boolean], -2>>().toBe<number>();
expectTypeOf<ArrayAt<[number, boolean], -3>>().toBe<undefined>();
expectTypeOf<ArrayAt<[number, boolean], -99>>().toBe<undefined>();

expectTypeOf<ArrayAt<[number, boolean?], 0>>().toBe<number>();
expectTypeOf<ArrayAt<[number, boolean?], 1>>().toBe<boolean | undefined>();
expectTypeOf<ArrayAt<[number, boolean?], 2>>().toBe<undefined>();
expectTypeOf<ArrayAt<[number, boolean?], 99>>().toBe<undefined>();
expectTypeOf<ArrayAt<[number, boolean?], -1>>().toBe<number | boolean>();
expectTypeOf<ArrayAt<[number, boolean?], -2>>().toBe<number | undefined>();
expectTypeOf<ArrayAt<[number, boolean?], -3>>().toBe<undefined>();
expectTypeOf<ArrayAt<[number, boolean?], -99>>().toBe<undefined>();

type StaticArray = [object, number, boolean?, string?];
expectTypeOf<ArrayAt<StaticArray, 0>>().toBe<object>();
expectTypeOf<ArrayAt<StaticArray, 1>>().toBe<number>();
expectTypeOf<ArrayAt<StaticArray, 2>>().toBe<boolean | undefined>();
expectTypeOf<ArrayAt<StaticArray, 3>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<StaticArray, -1>>().toBe<string | boolean | number>();
expectTypeOf<ArrayAt<StaticArray, -2>>().toBe<boolean | number | object>();
expectTypeOf<ArrayAt<StaticArray, -3>>().toBe<number | object | undefined>();
expectTypeOf<ArrayAt<StaticArray, -4>>().toBe<object | undefined>();
expectTypeOf<ArrayAt<StaticArray, -5>>().toBe<undefined>();
expectTypeOf<ArrayAt<StaticArray, -99>>().toBe<undefined>();

type LeadingSpreadArray = [...string[], number, boolean];
expectTypeOf<ArrayAt<LeadingSpreadArray, 0>>().toBe<string | number>();
expectTypeOf<ArrayAt<LeadingSpreadArray, 1>>().toBe<string | number | boolean>();
expectTypeOf<ArrayAt<LeadingSpreadArray, 2>>().toBe<string | number | boolean | undefined>();
expectTypeOf<ArrayAt<LeadingSpreadArray, 3>>().toBe<string | number | boolean | undefined>();
expectTypeOf<ArrayAt<LeadingSpreadArray, -1>>().toBe<boolean>();
expectTypeOf<ArrayAt<LeadingSpreadArray, -2>>().toBe<number>();
expectTypeOf<ArrayAt<LeadingSpreadArray, -3>>().toBe<string | undefined>();

type TrailingSpreadArray = [number, boolean, ...string[]];
expectTypeOf<ArrayAt<TrailingSpreadArray, 0>>().toBe<number>();
expectTypeOf<ArrayAt<TrailingSpreadArray, 1>>().toBe<boolean>();
expectTypeOf<ArrayAt<TrailingSpreadArray, 2>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<TrailingSpreadArray, 3>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<TrailingSpreadArray, -1>>().toBe<string | boolean>();
expectTypeOf<ArrayAt<TrailingSpreadArray, -2>>().toBe<boolean | string | number>();
expectTypeOf<ArrayAt<TrailingSpreadArray, -3>>().toBe<boolean | string | number | undefined>();

type TrailingSpreadArray2 = [object, number, boolean?, ...string[]];
expectTypeOf<ArrayAt<TrailingSpreadArray2, 0>>().toBe<object>();
expectTypeOf<ArrayAt<TrailingSpreadArray2, 1>>().toBe<number>();
expectTypeOf<ArrayAt<TrailingSpreadArray2, 2>>().toBe<boolean | undefined>();
expectTypeOf<ArrayAt<TrailingSpreadArray2, 3>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<TrailingSpreadArray2, -1>>().toBe<string | number | boolean>();
expectTypeOf<ArrayAt<TrailingSpreadArray2, -2>>().toBe<string | number | boolean | object>();
expectTypeOf<ArrayAt<TrailingSpreadArray2, -3>>().toBe<string | number | boolean | object | undefined>();

type MiddleSpreadArray = [number, ...string[], boolean];
expectTypeOf<ArrayAt<MiddleSpreadArray, 0>>().toBe<number>();
expectTypeOf<ArrayAt<MiddleSpreadArray, 1>>().toBe<string | boolean>();
expectTypeOf<ArrayAt<MiddleSpreadArray, 2>>().toBe<string | boolean | undefined>();
expectTypeOf<ArrayAt<MiddleSpreadArray, 3>>().toBe<string | boolean | undefined>();
expectTypeOf<ArrayAt<MiddleSpreadArray, -1>>().toBe<boolean>();
expectTypeOf<ArrayAt<MiddleSpreadArray, -2>>().toBe<string | number>();
expectTypeOf<ArrayAt<MiddleSpreadArray, -3>>().toBe<string | number | undefined>();

type UnionArray = [string, number] | [boolean, string?];
expectTypeOf<ArrayAt<UnionArray, 0>>().toBe<string | boolean>();
expectTypeOf<ArrayAt<UnionArray, 1>>().toBe<number | string | undefined>();
expectTypeOf<ArrayAt<UnionArray, -1>>().toBe<number | string | boolean>();
expectTypeOf<ArrayAt<UnionArray, -2>>().toBe<undefined | string | boolean>();

expectTypeOf<ArrayAt<string[], 0>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<string[], 1>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<string[], 2>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<string[], -1>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<string[], -2>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<string[], -3>>().toBe<string | undefined>();

expectTypeOf<ArrayAt<readonly string[], 0>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly string[], 1>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly string[], 2>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly string[], -1>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly string[], -2>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly string[], -3>>().toBe<string | undefined>();

expectTypeOf<ArrayAt<readonly [string, number], 0>>().toBe<string>();
expectTypeOf<ArrayAt<readonly [string, number], 1>>().toBe<number>();
expectTypeOf<ArrayAt<readonly [string, number], 2>>().toBe<undefined>();
expectTypeOf<ArrayAt<readonly [string, number], -1>>().toBe<number>();

// Test unknown index
expectTypeOf<ArrayAt<[1, 2, 3], number>>().toBe<1 | 2 | 3 | undefined>();
expectTypeOf<ArrayAt<string[], number>>().toBe<string | undefined>();

// Union of indices, including mixed signs
expectTypeOf<ArrayAt<[string, number], 0 | -1>>().toBe<string | number>();
expectTypeOf<ArrayAt<[1, 2, 3], 0 | 2>>().toBe<1 | 3>();

// An optional element only adds itself at its own position
expectTypeOf<ArrayAt<[boolean, number?, {symbolic: true}?, ...string[]], 1>>().toBe<number | undefined>();

// Leading rest element
expectTypeOf<ArrayAt<[...string[], 1, 2], 0>>().toBe<string | 1>();
expectTypeOf<ArrayAt<[...string[], 1, 2], -3>>().toBe<string | undefined>();

// Only optional elements
expectTypeOf<ArrayAt<[1?, 2?], 0>>().toBe<1 | undefined>();
expectTypeOf<ArrayAt<[1?, 2?], -1>>().toBe<1 | 2 | undefined>();

// Large indices
expectTypeOf<ArrayAt<[1, 2], 999>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, 2], -999>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, ...string[], 2], 500>>().toBe<string | 2 | undefined>();
expectTypeOf<ArrayAt<[1, ...string[], 2], -500>>().toBe<string | 1 | undefined>();

// Edge cases
expectTypeOf<ArrayAt<any, 0>>().toBe<any>();
expectTypeOf<ArrayAt<never, 0>>().toBe<never>();
expectTypeOf<ArrayAt<unknown[], 0>>().toBe<unknown>();
expectTypeOf<ArrayAt<[1, 2], never>>().toBe<never>();
expectTypeOf<ArrayAt<[1, 2], any>>().toBe<1 | 2 | undefined>();
expectTypeOf<ArrayAt<any[], 0>>().toBe<any>();
expectTypeOf<ArrayAt<never[], 0>>().toBe<undefined>();

// A large positive index does not build a large union of indices
expectTypeOf<ArrayAt<[1, 2], 5000>>().toBe<undefined>();
expectTypeOf<ArrayAt<string[], 5000>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<[...string[], 1], 5000>>().toBe<string | 1 | undefined>();

// An index past the elements after the rest element can land on any of them
type MiddleRest = ['a', ...number[], 'y', 'z'];
expectTypeOf<ArrayAt<MiddleRest, 1>>().toBe<number | 'y'>();
expectTypeOf<ArrayAt<MiddleRest, 2>>().toBe<number | 'y' | 'z'>();
expectTypeOf<ArrayAt<MiddleRest, 3>>().toBe<number | 'y' | 'z' | undefined>();

// A known position in a fixed tuple does not require walking all the other elements.
expectTypeOf<ArrayAt<[1, ...TupleOf<1100>], 0>>().toBe<1>();
expectTypeOf<ArrayAt<readonly [1, ...TupleOf<1100>], 0>>().toBe<1>();
expectTypeOf<ArrayAt<[...TupleOf<1100>, 2], 1100>>().toBe<2>();
expectTypeOf<ArrayAt<readonly [...TupleOf<1100>, 2?], 1100>>().toBe<2 | undefined>();
expectTypeOf<ArrayAt<[...TupleOf<1100>, 2, ...string[]], 1100>>().toBe<2>();

// Declared tuple positions preserve explicitly allowed `undefined` as well as required values.
expectTypeOf<ArrayAt<[string | undefined, ...number[]], 0>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly [undefined, 1], 0>>().toBe<undefined>();
expectTypeOf<ArrayAt<[never, ...TupleOf<1100>], 0>>().toBe<never>();
expectTypeOf<ArrayAt<[any, ...TupleOf<1100>], 0>>().toBe<any>();
expectTypeOf<ArrayAt<[unknown, ...TupleOf<1100>], 0>>().toBe<unknown>();

// A numeric length refinement does not declare any tuple positions.
expectTypeOf<ArrayAt<string[] & {length: 3}, 0>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly string[] & {readonly length: 3}, 0>>().toBe<string | undefined>();

// A constant numeric enum index identifies the same element as its numeric value.
enum AtPosition {
	BeforeEnd = -1,
	Start = 0,
	Middle = 1,
	End = 2,
	PastEnd = 4,
}
expectTypeOf<ArrayAt<[1, 2, 3], AtPosition.Middle>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], AtPosition.BeforeEnd>>().toBe<3>();

declare enum RuntimeAtPosition {
	Value,
}
expectTypeOf<ArrayAt<readonly [1, 2, 3], AtPosition.Middle>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], AtPosition.Start>>().toBe<1>();
expectTypeOf<ArrayAt<[1, 2, 3], AtPosition.Middle | AtPosition.End>>().toBe<2 | 3>();
expectTypeOf<ArrayAt<[1, 2, 3], AtPosition.BeforeEnd | AtPosition.Start>>().toBe<1 | 3>();
expectTypeOf<ArrayAt<[1, 2, 3], AtPosition>>().toBe<1 | 2 | 3 | undefined>();
expectTypeOf<ArrayAt<[1, 2?, 3?], AtPosition.Middle>>().toBe<2 | undefined>();
expectTypeOf<ArrayAt<[1, 2, 3], AtPosition.PastEnd>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, ...string[], 2], AtPosition.Middle>>().toBe<string | 2>();
expectTypeOf<ArrayAt<[...string[], 1, 2], AtPosition.BeforeEnd>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3] | readonly ['a', 'b'], AtPosition.Middle>>().toBe<2 | 'b'>();
expectTypeOf<ArrayAt<[1, 2, 3], RuntimeAtPosition.Value>>().toBe<1 | 2 | 3 | undefined>();
expectTypeOf<ArrayAt<readonly [1, 2, 3], number>>().toBe<1 | 2 | 3 | undefined>();
expectTypeOf<ArrayAt<[1, 2, 3], any>>().toBe<1 | 2 | 3 | undefined>();
expectTypeOf<ArrayAt<[1, 2, 3], never>>().toBe<never>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], AtPosition.Start>>().toBe<undefined>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], AtPosition.Middle>>().toBe<any>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], AtPosition.End>>().toBe<never>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], AtPosition.BeforeEnd>>().toBe<unknown>();
expectTypeOf<ArrayAt<never, AtPosition.Middle>>().toBe<never>();
// @ts-expect-error
expectTypeOf<ArrayAt<[1, 2, 3], unknown>>();

// Increasing the length creates a sparse slot that reads as `undefined` and still occupies an index.
const sparseOptionalTail: [1, never?] = [1];
sparseOptionalTail.length = 2;
const sparseLast: ArrayAt<typeof sparseOptionalTail, -1> = sparseOptionalTail.at(-1);
const sparsePrevious: ArrayAt<typeof sparseOptionalTail, -2> = sparseOptionalTail.at(-2);
expectTypeOf(sparseLast).toBe<1 | undefined>();
expectTypeOf(sparsePrevious).toBe<1 | undefined>();
expectTypeOf<ArrayAt<readonly [1, never?, never?], -2>>().toBe<1 | undefined>();

const sparseInterior: [1, never?, 2?] = [1];
sparseInterior.length = 3;
sparseInterior[2] = 2;
expectTypeOf<ArrayAt<typeof sparseInterior, -1>>().toBe<1 | 2 | undefined>();
expectTypeOf<ArrayAt<typeof sparseInterior, -2>>().toBe<1 | undefined>();
expectTypeOf<ArrayAt<typeof sparseInterior, -3>>().toBe<1 | undefined>();

// A numeric brand does not widen a known array index or narrow an unknown one.
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<1, 'Index'>>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<number, 'Index'>>>().toBe<1 | 2 | 3 | undefined>();

expectTypeOf<ArrayAt<readonly [1, 2, 3], Tagged<1, 'Index'>>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<0, 'Index'>>>().toBe<1>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<-1, 'Index'>>>().toBe<3>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<-2, 'Index'>>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<3, 'Index'>>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<-4, 'Index'>>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<PositiveInfinity, 'Index'>>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<NegativeInfinity, 'Index'>>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, 2?, 3?], Tagged<1, 'Index'>>>().toBe<2 | undefined>();
expectTypeOf<ArrayAt<readonly [1, 2?, 3?], Tagged<-2, 'Index'>>>().toBe<1 | 2 | undefined>();
expectTypeOf<ArrayAt<[1, never?], Tagged<1, 'Index'>>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, never?], Tagged<-1, 'Index'>>>().toBe<1 | undefined>();
expectTypeOf<ArrayAt<[Tagged<'value', 'Element'>], Tagged<0, 'Index'>>>().toBe<Tagged<'value', 'Element'>>();

expectTypeOf<ArrayAt<[1, 2, 3], Opaque<1, 'Index'>>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<Tagged<1, 'Index'>, 'Validated'>>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], 1 & {readonly __brand: unique symbol}>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<AtPosition.Middle, 'Index'>>>().toBe<2>();
expectTypeOf<ArrayAt<[1, 2, 3], Tagged<1 | -1, 'Index'>>>().toBe<2 | 3>();
expectTypeOf<ArrayAt<[1, 2, 3] | readonly ['a', 'b'], Tagged<1, 'Index'>>>().toBe<2 | 'b'>();

// Static positions and the broad-array fallback remain available without scanning a long prefix.
expectTypeOf<ArrayAt<readonly [...TupleOf<1100>, 'last'], Tagged<1100, 'Index'>>>().toBe<'last'>();
expectTypeOf<ArrayAt<[1, ...string[], 2], Tagged<1, 'Index'>>>().toBe<string | 2>();
expectTypeOf<ArrayAt<[...string[], 1, 2], Tagged<-1, 'Index'>>>().toBe<2>();
expectTypeOf<ArrayAt<readonly string[], Tagged<1, 'Index'>>>().toBe<string | undefined>();
expectTypeOf<ArrayAt<readonly [1, 2, 3], Tagged<number, 'Index'>>>().toBe<1 | 2 | 3 | undefined>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], Tagged<0, 'Index'>>>().toBe<undefined>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], Tagged<1, 'Index'>>>().toBe<any>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], Tagged<2, 'Index'>>>().toBe<never>();
expectTypeOf<ArrayAt<[undefined, any, never, unknown], Tagged<3, 'Index'>>>().toBe<unknown>();
expectTypeOf<ArrayAt<any, Tagged<1, 'Index'>>>().toBe<any>();
expectTypeOf<ArrayAt<never, Tagged<1, 'Index'>>>().toBe<never>();
expectTypeOf<ArrayAt<unknown[], Tagged<1, 'Index'>>>().toBe<unknown>();

// Large integer offsets remain out of bounds even when their printed form uses an exponent.
expectTypeOf<ArrayAt<[], 1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, 2], 1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<string[], 1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, ...string[], 2], 1e21>>().toBe<undefined>();
const absentAtLargeOffset: ArrayAt<string[], 1e21> = undefined;

// Large negative offsets can miss the whole array, including a tuple with a rest element.
expectTypeOf<ArrayAt<[1, 2], -1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, ...string[]], -1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<[1, ...string[], 2], -1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<[...string[], 2], -1e21>>().toBe<undefined>();

// `at()` clamps array-like lengths to `Number.MAX_SAFE_INTEGER`, regardless of their element types.
expectTypeOf<ArrayAt<readonly string[], 9_007_199_254_740_992>>().toBe<undefined>();
expectTypeOf<ArrayAt<readonly string[], -9_007_199_254_740_992>>().toBe<undefined>();
expectTypeOf<ArrayAt<readonly [1, ...string[], 2], PositiveInfinity>>().toBe<undefined>();
expectTypeOf<ArrayAt<readonly [1, ...string[], 2], NegativeInfinity>>().toBe<undefined>();
expectTypeOf<ArrayAt<any[], 1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<unknown[], -1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<never[], 1e21>>().toBe<undefined>();
expectTypeOf<ArrayAt<any, 1e21>>().toBe<any>();

// A distant bound does not require scanning a long tuple for a nearby negative position.
expectTypeOf<ArrayAt<readonly [...TupleOf<1100>, 'last'], -1>>().toBe<'last'>();
expectTypeOf<ArrayAt<readonly [...TupleOf<1100>, ...number[], 'first', 'last'], -2>>().toBe<'first'>();

declare function elementAt<const Values extends readonly unknown[], const Index extends number>(values: Values, index: Index): ArrayAt<Values, Index>;
expectTypeOf(elementAt(['first', 2], -1)).toBe<2>();
const missingElement = elementAt(['first', 2], -1e21);
expectTypeOf(missingElement).toBe<undefined>();
// @ts-expect-error An out-of-bounds result cannot be one of the array's elements.
const missingString: string = missingElement;

// Negative reads crossing a rest element include the optional prefix positions they can reach.
type RestFrontier = readonly [kind: 'request', retries: number, enabled?: boolean, ...headers: Array<{name: string}>];
expectTypeOf<ArrayAt<RestFrontier, -1>>().toBe<number | boolean | {name: string}>();
expectTypeOf<ArrayAt<RestFrontier, -2>>().toBe<'request' | number | boolean | {name: string}>();
expectTypeOf<ArrayAt<RestFrontier, -3>>().toBe<'request' | number | boolean | {name: string} | undefined>();

function _readRestFrontier<Value>(value: ArrayAt<readonly [0, Value, ...string[]], -1>): Value | string {
	return value;
}

function _constructRestFrontier<Value>(value: Value): ArrayAt<readonly [0, Value, ...string[]], -1> {
	return value;
}

// Rest decomposition preserves explicitly allowed undefined and an empty rest domain.
expectTypeOf<ArrayAt<readonly [undefined, 1, ...Array<2>], -2>>().toBe<undefined | 1 | 2>();
expectTypeOf<ArrayAt<readonly [1, ...never[]], -1>>().toBe<1>();
expectTypeOf<ArrayAt<readonly [1, 2, ...never[], 3], -3>>().toBe<1>();
expectTypeOf<ArrayAt<readonly [1, 2, ...never[]], -3>>().toBe<undefined>();
expectTypeOf<ArrayAt<readonly [1, 2?, ...never[]], -2>>().toBe<1 | undefined>();

declare const requestArguments: RestFrontier;
const inferredRequestTail = elementAt(requestArguments, -1);
expectTypeOf(inferredRequestTail).toBe<number | boolean | {name: string}>();
// @ts-expect-error The first required prefix element cannot be last after the required retry count.
const unreachableRequestKind: 'request' = inferredRequestTail;

// Positive reads after the fixed prefix can reach a rest value or the required suffix.
expectTypeOf<ArrayAt<readonly [0, ...never[], 1], 1>>().toBe<1>();
expectTypeOf<ArrayAt<readonly [...never[], 1, 2], 1>>().toBe<2>();
expectTypeOf<ArrayAt<readonly [0, ...never[], 1, 2], 3>>().toBe<undefined>();
expectTypeOf<ArrayAt<readonly [0, ...unknown[], 1], 1>>().toBe<unknown>();
expectTypeOf<ArrayAt<readonly [0, ...any[], 1], 1>>().toBe<any>();
expectTypeOf<ArrayAt<readonly [0, ...Array<string | undefined>, 1], 2>>().toBe<string | 1 | undefined>();

function _readPositiveRest<Value>(value: ArrayAt<readonly [0, ...Value[], 'end'], 1>): Value | 'end' {
	return value;
}

function _constructPositiveRest<Value>(value: Value): ArrayAt<readonly [0, ...Value[], 'end'], 1> {
	return value;
}

// Negative offsets retain generic fixed-position values without treating them as absent.
function _readFixedNegative<Value>(value: ArrayAt<readonly [Value, number], -2>): Value {
	return value;
}

function _rejectAbsentFixedNegative<Value>(value: ArrayAt<readonly [Value, number], -2>): undefined {
	// @ts-expect-error The first required value need not be undefined.
	return value;
}

// An offset before a constrained tuple stays compatible with a missing whole-array result.
function _readPastGenericTuple<Values extends readonly [1, 2]>(value: ArrayAt<Values, -3>): Values | undefined {
	return value;
}

type LongRequiredTuple = readonly ['first', ...TupleOf<1100, 'middle'>, 'last'];
expectTypeOf<ArrayAt<LongRequiredTuple, -1102>>().toBe<'first'>();
expectTypeOf<ArrayAt<LongRequiredTuple, -1103>>().toBe<undefined>();

// Deep offsets can reach the start of a wide suffix, cross the rest element, or miss the whole array.
type LongVariadicTuple = readonly ['header', 'revision', ...number[], 'first', ...TupleOf<1098, 'field'>, 'last'];
expectTypeOf<ArrayAt<LongVariadicTuple, -1100>>().toBe<'first'>();
expectTypeOf<ArrayAt<LongVariadicTuple, -1099>>().toBe<'field'>();
expectTypeOf<ArrayAt<LongVariadicTuple, -1102>>().toBe<'header' | 'revision' | number>();
expectTypeOf<ArrayAt<LongVariadicTuple, -1103>>().toBe<'header' | 'revision' | number | undefined>();

// Crossing a trailing rest can reach a wide required prefix without walking every position.
type LongPrefixWithRest = readonly ['first', ...TupleOf<1200, 'column'>, 'boundary', ...number[]];
expectTypeOf<ArrayAt<LongPrefixWithRest, -1201>>().toBe<'column' | 'boundary' | number>();
expectTypeOf<ArrayAt<LongPrefixWithRest, -1202>>().toBe<'first' | 'column' | 'boundary' | number>();
expectTypeOf<ArrayAt<LongPrefixWithRest, -1203>>().toBe<'first' | 'column' | 'boundary' | number | undefined>();

// An offset before the last element can reach many optional positions, but it cannot reach the last declared position.
type OptionalColumns = readonly [header: 'header', data: 'data', first?: 1 | undefined, ...columns: Partial<TupleOf<1100, 'column'>>, final?: 'final'];
expectTypeOf<ArrayAt<OptionalColumns, -2>>().toBe<'header' | 'data' | 'column' | 1 | undefined>();
expectTypeOf<ArrayAt<OptionalColumns, -1105>>().toBe<undefined>();

// A short suffix leaves the full recursion budget available for a long prefix.
expectTypeOf<ArrayAt<readonly ['first', ...TupleOf<996, 'column'>, ...number[], 'end'], -998>>().toBe<'first' | 'column' | number>();

function _readGenericSuffix<Prefix extends readonly unknown[], Value>(value: ArrayAt<readonly [...Prefix, Value], -1>): Value {
	return value;
}

function _readSecondToLastGenericSuffix<Prefix extends readonly unknown[], Value>(value: ArrayAt<readonly [...Prefix, Value, 1], -2>): Value {
	return value;
}

function _readWideGenericSuffix<Prefix extends readonly unknown[], Value>(value: ArrayAt<readonly [...Prefix, Value, ...TupleOf<49, 1>], -50>): Value {
	return value;
}

// Tuple metadata does not change the positions that an index can reach.
type TaggedRow = Tagged<readonly [name: 'ready', retries: 2], 'Row'>;
expectTypeOf<ArrayAt<TaggedRow, -1>>().toBe<2>();
expectTypeOf<ArrayAt<TaggedRow, -2>>().toBe<'ready'>();
expectTypeOf<ArrayAt<TaggedRow, -3>>().toBe<undefined>();
expectTypeOf<ArrayAt<readonly [name: 'ready', retries?: 2 | undefined] & {label: string}, -1>>().toBe<'ready' | 2 | undefined>();
expectTypeOf<ArrayAt<Tagged<readonly [...boolean[], 'suffix'], 'Row'>, 0>>().toBe<boolean | 'suffix'>();
expectTypeOf<ArrayAt<Tagged<readonly ['prefix', ...boolean[], 'suffix'], 'Row'>, -2>>().toBe<'prefix' | boolean>();
expectTypeOf<ArrayAt<readonly ['prefix', ...boolean[]] & {label: string}, 2>>().toBe<boolean | undefined>();

function _readLastGenericValue<Value>(value: ArrayAt<Tagged<readonly [name: string, value: Value], 'Row'>, -1>): Value {
	return value;
}

// A wide positive index sees only the reachable prefix of the suffix until the index can be out of bounds.
type ExtendedSuffix = readonly [0, ...number[], 'begin', ...TupleOf<1200, 'column'>, 'end'];
expectTypeOf<ArrayAt<ExtendedSuffix, 1>>().toBe<number | 'begin'>();
expectTypeOf<ArrayAt<ExtendedSuffix, 1001>>().toBe<number | 'begin' | 'column'>();
expectTypeOf<ArrayAt<ExtendedSuffix, 1203>>().toBe<number | 'begin' | 'column' | 'end' | undefined>();

// FixedLengthArray declares its positions even though TypeScript cannot spread it as a tuple.
expectTypeOf<ArrayAt<FixedLengthArray<string, 3>, -1>>().toBe<string>();
expectTypeOf<ArrayAt<Readonly<FixedLengthArray<'item', 3>>, -2 | -4>>().toBe<'item' | undefined>();
expectTypeOf<ArrayAt<FixedLengthArray<string, 3>, 3>>().toBe<undefined>();
expectTypeOf<ArrayAt<FixedLengthArray<never, 3>, -2>>().toBe<never>();
expectTypeOf<ArrayAt<FixedLengthArray<unknown, 3>, 0>>().toBe<unknown>();
expectTypeOf<ArrayAt<FixedLengthArray<any, 3>, 0>>().toBe<any>();
expectTypeOf<ArrayAt<FixedLengthArray<'item', 3>, number>>().toBe<'item' | undefined>();
type RefinedPositions = FixedLengthArray<'first' | 'second', 2> & {0: 'first'};
expectTypeOf<ArrayAt<RefinedPositions, 2>>().toBe<undefined>();
expectTypeOf<ArrayAt<RefinedPositions, -2>>().toBe<'first'>();
expectTypeOf<ArrayAt<RefinedPositions, number>>().toBe<'first' | 'second' | undefined>();

type NumericPosition = Omit<readonly [2, 1], number | '0'> & {readonly 0: 2};
expectTypeOf<ArrayAt<NumericPosition, 0 | -2>>().toBe<2>();
expectTypeOf<ArrayAt<NumericPosition, 2 | -3>>().toBe<undefined>();
expectTypeOf<ArrayAt<NumericPosition & {readonly [-1]: 'before'; readonly 2: 'after'}, -3 | 2>>().toBe<undefined>();

function _readSecondToLastFixedArrayValue<Value>(value: ArrayAt<FixedLengthArray<Value, 3>, -2>): Value {
	return value;
}

function _readGenericOptionalTail<Value extends string>(result: ArrayAt<[...TupleOf<24, number>, (Value | 'end')?], -1>): number | Value | 'end' {
	return result;
}
