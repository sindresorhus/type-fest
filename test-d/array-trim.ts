import {expectTypeOf} from 'nz';
import type {Tagged, ArrayTrim, ArrayTrimEnd, ArrayTrimOptions, ArrayTrimStart, FixedLengthArray, TupleOf, UnknownArray} from '../index.d.ts';

// Required elements
expectTypeOf<ArrayTrimStart<[0, 0, 1, 0, 2, 0], 0>>().toBe<[1, 0, 2, 0]>();
expectTypeOf<ArrayTrimEnd<[0, 1, 0, 2, 0, 0], 0>>().toBe<[0, 1, 0, 2]>();
expectTypeOf<ArrayTrim<[0, 0, 1, 0, 2, 0, 0], 0>>().toBe<[1, 0, 2]>();

// Nothing to trim
expectTypeOf<ArrayTrimStart<[1, 0], 0>>().toBe<[1, 0]>();
expectTypeOf<ArrayTrimEnd<[0, 1], 0>>().toBe<[0, 1]>();
expectTypeOf<ArrayTrim<[1, 0, 1], 0>>().toBe<[1, 0, 1]>();

// Every element trimmed
expectTypeOf<ArrayTrimStart<[0, 0], 0>>().toBe<[]>();
expectTypeOf<ArrayTrimEnd<[0, 0], 0>>().toBe<[]>();
expectTypeOf<ArrayTrim<[0, 0], 0>>().toBe<[]>();

// Empty array
expectTypeOf<ArrayTrimStart<[], 0>>().toBe<[]>();
expectTypeOf<ArrayTrimEnd<[], 0>>().toBe<[]>();
expectTypeOf<ArrayTrim<readonly [], 0>>().toBe<readonly []>();

// Readonly arrays
expectTypeOf<ArrayTrimStart<readonly [0, 1], 0>>().toBe<readonly [1]>();
expectTypeOf<ArrayTrimEnd<readonly [1, 0], 0>>().toBe<readonly [1]>();
expectTypeOf<ArrayTrim<readonly [0, 1, 0], 0>>().toBe<readonly [1]>();
expectTypeOf<ArrayTrim<readonly [1], 0>>().toBe<readonly [1]>();

// `undefined` elements
expectTypeOf<ArrayTrimStart<[undefined, string | undefined, undefined], undefined>>().toBe<[string | undefined, undefined]>();
expectTypeOf<ArrayTrimEnd<[undefined, string | undefined, undefined], undefined>>().toBe<[undefined, string | undefined]>();
expectTypeOf<ArrayTrimEnd<[1, undefined?], undefined>>().toBe<[1]>();

// Optional elements
expectTypeOf<ArrayTrimStart<[0?, 0?, 1?, 0?], 0>>().toBe<[1?, 0?]>();
expectTypeOf<ArrayTrimStart<[0, 0?, 1?], 0>>().toBe<[1?]>();
expectTypeOf<ArrayTrimEnd<[0, 1, 0?, 0?], 0>>().toBe<[0, 1]>();
expectTypeOf<ArrayTrimEnd<[0?, 1?, 0?], 0>>().toBe<[0?, 1?]>();
expectTypeOf<ArrayTrimEnd<[1, (0 | undefined)?], 0>>().toBe<[1, (0 | undefined)?]>();
expectTypeOf<ArrayTrimEnd<[1, (0 | undefined)?], 0 | undefined>>().toBe<[1]>();
// Trimming stops at an optional element that does not match, even though it can be absent.
expectTypeOf<ArrayTrimEnd<[0, 1?], 0>>().toBe<[0, 1?]>();

// Rest elements
expectTypeOf<ArrayTrimStart<[0, ...Array<0>, 1, 0], 0>>().toBe<[1, 0]>();
expectTypeOf<ArrayTrimStart<[0, ...Array<1>, 0], 0>>().toBe<[...Array<1>, 0]>();
expectTypeOf<ArrayTrimStart<[0?, ...Array<1>], 0>>().toBe<Array<1>>();
expectTypeOf<ArrayTrimEnd<[0, 1, 0?, ...Array<0>], 0>>().toBe<[0, 1]>();
expectTypeOf<ArrayTrimEnd<[0, ...Array<0>, 1, 0], 0>>().toBe<[0, ...Array<0>, 1]>();
expectTypeOf<ArrayTrimEnd<[0, ...Array<1>, 0], 0>>().toBe<[0, ...Array<1>]>();
expectTypeOf<ArrayTrimEnd<[...Array<0>, 0], 0>>().toBe<[]>();
expectTypeOf<ArrayTrimEnd<[...Array<1>, 0], 0>>().toBe<Array<1>>();
expectTypeOf<ArrayTrimStart<[0?, ...Array<0>], 0>>().toBe<[]>();
expectTypeOf<ArrayTrimEnd<[0, 1?, ...Array<0>], 0>>().toBe<[0, 1?]>();
expectTypeOf<ArrayTrimStart<[...Array<0>, 0, 1], 0>>().toBe<[1]>();
expectTypeOf<ArrayTrim<[0, 1, ...Array<0>, 1, 0], 0>>().toBe<[1, ...Array<0>, 1]>();
expectTypeOf<ArrayTrim<readonly [0, ...Array<0>, 0], 0>>().toBe<readonly []>();
// Trimming stops at a rest element that does not match, even though it can be empty.
expectTypeOf<ArrayTrimStart<[...Array<1>, 0], 0>>().toBe<[...Array<1>, 0]>();

// Arrays
expectTypeOf<ArrayTrimStart<Array<0>, 0>>().toBe<[]>();
expectTypeOf<ArrayTrimEnd<ReadonlyArray<0>, 0>>().toBe<readonly []>();
expectTypeOf<ArrayTrim<number[], 0>>().toBe<number[]>();

// Union of arrays
expectTypeOf<ArrayTrimStart<[0, 1] | readonly [0, 0, 2], 0>>().toBe<[1] | readonly [2]>();
expectTypeOf<ArrayTrimEnd<[1, 0] | [2], 0>>().toBe<[1] | [2]>();
expectTypeOf<ArrayTrim<[0, 1] | readonly [0?, ...string[]], 0>>().toBe<[1] | readonly string[]>();
expectTypeOf<ArrayTrim<readonly [0] | [0, 0], 0>>().toBe<readonly [] | []>();

// Union elements and items
expectTypeOf<ArrayTrimStart<[0 | 1, 0, 1], 0>>().toBe<[0 | 1, 0, 1]>();
expectTypeOf<ArrayTrimStart<[0 | 1, 0, 2], 0 | 1>>().toBe<[0, 2]>();
expectTypeOf<ArrayTrimStart<[0 | 1, 0, 2], 0 | 1, {condition: 'extends'}>>().toBe<[2]>();
expectTypeOf<ArrayTrimStart<[0 | 'a', 0, 2], number, {condition: 'extends'}>>().toBe<[0 | 'a', 0, 2]>();
expectTypeOf<ArrayTrim<[1 | 2, 0, 2 | 1], 1 | 2>>().toBe<[0]>();

// `condition` option
expectTypeOf<ArrayTrim<[1, 'a', number, 2], number>>().toBe<[1, 'a', number, 2]>();
expectTypeOf<ArrayTrim<[1, 'a', number, 2], number, {condition: 'equality'}>>().toBe<[1, 'a', number, 2]>();
expectTypeOf<ArrayTrim<[1, 'a', number, 2], number, {condition: 'extends'}>>().toBe<['a']>();
expectTypeOf<ArrayTrim<[number, 1, number], number>>().toBe<[1]>();
expectTypeOf<ArrayTrimEnd<[1, 0?, ...number[]], number, {condition: 'extends'}>>().toBe<[]>();
expectTypeOf<ArrayTrim<[boolean, 0, true], true>>().toBe<[boolean, 0]>();
expectTypeOf<ArrayTrim<[boolean, 0, true], true, {condition: 'extends'}>>().toBe<[boolean, 0]>();
expectTypeOf<ArrayTrim<[true, 0, boolean], boolean, {condition: 'extends'}>>().toBe<[0]>();
expectTypeOf<ArrayTrimStart<[{a: 1}, {a: 1; b: 2}, {a: 2}], {a: 1}>>().toBe<[{a: 1; b: 2}, {a: 2}]>();
expectTypeOf<ArrayTrimStart<[{a: 1}, {a: 1; b: 2}, {a: 2}], {a: 1}, {condition: 'extends'}>>().toBe<[{a: 2}]>();
expectTypeOf<ArrayTrimStart<[{readonly a: 1}, 0], {a: 1}>>().toBe<[{readonly a: 1}, 0]>();

// Boundary types
expectTypeOf<ArrayTrimStart<any, 0>>().toBe<any>();
expectTypeOf<ArrayTrimEnd<never, 0>>().toBe<never>();
expectTypeOf<ArrayTrim<any[], 0>>().toBe<any[]>();
expectTypeOf<ArrayTrim<[any, 0, any], any>>().toBe<[0]>();
expectTypeOf<ArrayTrim<[any, 0, any], 0>>().toBe<[any, 0, any]>();
expectTypeOf<ArrayTrim<[any, 0, any], 0, {condition: 'extends'}>>().toBe<[]>();
expectTypeOf<ArrayTrim<[0, 1], any, {condition: 'extends'}>>().toBe<[]>();
expectTypeOf<ArrayTrim<[never, 0, never], never>>().toBe<[0]>();
expectTypeOf<ArrayTrim<[0, 1], never>>().toBe<[0, 1]>();
expectTypeOf<ArrayTrim<[0, 1], never, {condition: 'extends'}>>().toBe<[0, 1]>();
expectTypeOf<ArrayTrim<[unknown, 0, unknown], unknown>>().toBe<[0]>();
expectTypeOf<ArrayTrim<[0, 1], unknown, {condition: 'extends'}>>().toBe<[]>();
expectTypeOf<ArrayTrim<[unknown, 0], 0, {condition: 'extends'}>>().toBe<[unknown]>();

// Generic arrays
type TrimmedLength<Array_ extends UnknownArray> = ArrayTrim<Array_, 0>['length'];
expectTypeOf<TrimmedLength<[0, 1, 0]>>().toBe<1>();

// Long tuples
expectTypeOf<ArrayTrimStart<[...TupleOf<998, 0>, 1], 0>>().toBe<[1]>();
expectTypeOf<ArrayTrimEnd<[1, ...TupleOf<998, 0>], 0>>().toBe<[1]>();
expectTypeOf<ArrayTrim<[...TupleOf<499, 0>, 1, ...TupleOf<499, 0>], 0>>().toBe<[1]>();

// @ts-expect-error
type InvalidArray = ArrayTrim<string, 0>;

// @ts-expect-error
type InvalidCondition = ArrayTrim<[0], 0, {condition: 'loose'}>;

// A union of conditions, an optional condition, or sentinel options resolve like the default.
expectTypeOf<ArrayTrim<[1, 'a', 2], number, {condition: 'equality' | 'extends'}>>().toBe<[1, 'a', 2]>();
expectTypeOf<ArrayTrim<[1, 'a', 2], number, {condition?: 'equality' | 'extends'}>>().toBe<[1, 'a', 2]>();
expectTypeOf<ArrayTrim<[1, 'a', 2], number, any>>().toBe<[1, 'a', 2]>();
expectTypeOf<ArrayTrim<[1, 'a', 2], number, never>>().toBe<[1, 'a', 2]>();

// Rest trimming reaches fixed neighbors without dropping their optionality or explicit undefined.
expectTypeOf<ArrayTrimStart<readonly [...Array<0>, 'first', 'last'], 0>>().toBe<readonly ['first', 'last']>();
expectTypeOf<ArrayTrimEnd<readonly ['first', 'last', ...Array<0>], 0>>().toBe<readonly ['first', 'last']>();
expectTypeOf<ArrayTrimEnd<readonly [{id: 'row'}, (0 | undefined)?, ...Array<0>], 0>>().toBe<readonly [{id: 'row'}, (0 | undefined)?]>();
expectTypeOf<ArrayTrimStart<[0, undefined?, ...Array<0>], 0>>().toBe<[undefined?, ...Array<0>]>();
expectTypeOf<ArrayTrimEnd<readonly ['first', ...string[]], 0>>().toBe<readonly ['first', ...string[]]>();
expectTypeOf<ArrayTrimStart<readonly [...string[], 'last'], 0>>().toBe<readonly [...string[], 'last']>();
expectTypeOf<ArrayTrim<readonly [...Array<0>, {id: 'first'}, 0] | [0, {id: 'second'}, ...Array<0>], 0>>().toBe<readonly [{id: 'first'}] | [{id: 'second'}]>();

// The comparison condition controls both the rest and the fixed neighbors.
expectTypeOf<ArrayTrimStart<[...Array<0>, 'middle'], number, {condition: 'extends'}>>().toBe<['middle']>();
expectTypeOf<ArrayTrimEnd<['middle', ...Array<0>], number, {condition: 'extends'}>>().toBe<['middle']>();
expectTypeOf<ArrayTrim<[1, ...Array<0>, 'middle', 2], number, {condition: 'extends'}>>().toBe<['middle']>();
expectTypeOf<ArrayTrim<[1, ...Array<0>, 'middle', 2], number>>().toBe<[1, ...Array<0>, 'middle', 2]>();

function _readTrimmedStart<Value>(value: ArrayTrimStart<[...Array<0>, {value: Value}], 0>): Value {
	return value[0].value;
}

function _readTrimmedEnd<Value>(value: ArrayTrimEnd<[{value: Value}, ...Array<0>], 0>): Value {
	return value[0].value;
}

function _readTrimmedBoth<Value>(value: ArrayTrim<[0, ...Array<0>, {value: Value}, 0], 0>): Value {
	return value[0].value;
}

declare function trimPadding<const Value extends readonly unknown[]>(value: Value): ArrayTrim<Value, 0>;
const inferredTrimmed = trimPadding([0, {id: 'row'}, 0]);
expectTypeOf(inferredTrimmed).toBe<readonly [{readonly id: 'row'}]>();
// @ts-expect-error The inferred output remains readonly even when the new value has the correct type.
inferredTrimmed[0] = {id: 'row'};
// @ts-expect-error The input must be an array.
trimPadding('row');

// Matching a rest does not change the surviving fixed values.
expectTypeOf<ArrayTrimEnd<[unknown, ...Array<0>], 0>>().toBe<[unknown]>();
expectTypeOf<ArrayTrimEnd<[any, ...Array<0>], 0>>().toBe<[any]>();
expectTypeOf<ArrayTrimStart<[...Array<0>, never], 0>>().toBe<[never]>();
expectTypeOf<ArrayTrimStart<[...Array<0>, ...TupleOf<120, 'keep'>], 0>>().toBe<TupleOf<120, 'keep'>>();
expectTypeOf<ArrayTrimEnd<readonly [...TupleOf<120, 'keep'>, ...Array<0>], 0>>().toBe<Readonly<TupleOf<120, 'keep'>>>();

// Cleaning both ends retains the command arguments and their original readonly modifier.
type PaddedArguments = readonly [undefined, '--verbose', 'input.txt', undefined?];
expectTypeOf<ArrayTrim<PaddedArguments, undefined>>().toBe<readonly ['--verbose', 'input.txt']>();
expectTypeOf<ArrayTrim<[null, {enabled: true}, undefined?], null | undefined, {condition: 'extends'}>>().toBe<[{enabled: true}]>();
expectTypeOf<ArrayTrim<[0, 'left', 0] | readonly [0, 'right', 0], 0>>().toBe<['left'] | readonly ['right']>();

// The documented composition stays interchangeable even before generic inputs are resolved.
function _fromTrimComposition<Array_ extends UnknownArray, Item, Options extends ArrayTrimOptions>(input: ArrayTrimEnd<ArrayTrimStart<Array_, Item, Options>, Item, Options>): ArrayTrim<Array_, Item, Options> {
	return input;
}

function _toTrimComposition<Array_ extends UnknownArray, Item, Options extends ArrayTrimOptions>(input: ArrayTrim<Array_, Item, Options>): ArrayTrimEnd<ArrayTrimStart<Array_, Item, Options>, Item, Options> {
	return input;
}

function _fromDefaultTrimComposition<Array_ extends UnknownArray, Item>(input: ArrayTrimEnd<ArrayTrimStart<Array_, Item>, Item>): ArrayTrim<Array_, Item> {
	return input;
}

function _toDefaultTrimComposition<Array_ extends UnknownArray, Item>(input: ArrayTrim<Array_, Item>): ArrayTrimEnd<ArrayTrimStart<Array_, Item>, Item> {
	return input;
}

// Reading and dropping the same prefix keeps optional values and sentinel elements exact.
expectTypeOf<ArrayTrimStart<[undefined, undefined?, ...string[]], undefined>>().toBe<string[]>();
expectTypeOf<ArrayTrimStart<readonly [never, unknown, any], never>>().toBe<readonly [unknown, any]>();
expectTypeOf<ArrayTrimStart<readonly [undefined, (undefined | 0)?], undefined>>().toBe<readonly [(undefined | 0)?]>();

function _readTrimmedPayload<Value>(value: ArrayTrimStart<readonly [0, {value: Value}, 0], 0>): Value {
	return value[0].value;
}

// An assignable element type removes every position, including a rest, while equality still compares each position exactly.
expectTypeOf<ArrayTrimStart<readonly [1, ...Array<2 | 3>, 4], number, {condition: 'extends'}>>().toBe<readonly []>();
expectTypeOf<ArrayTrimEnd<[never, any, unknown], unknown, {condition: 'extends'}>>().toBe<[]>();
expectTypeOf<ArrayTrim<readonly [1, 2] | [3, 'kept'], number, {condition: 'extends'}>>().toBe<readonly [] | ['kept']>();
expectTypeOf<ArrayTrimStart<[1, 2], 1 | 2>>().toBe<[1, 2]>();

// Stop at the first mismatch, retaining matching values on its other side.
expectTypeOf<ArrayTrimStart<[1, 0, 0, 0, 0, 0], 0>>().toBe<[1, 0, 0, 0, 0, 0]>();
expectTypeOf<ArrayTrimStart<[0, 1, 0, 0, 0, 0], 0>>().toBe<[1, 0, 0, 0, 0]>();
expectTypeOf<ArrayTrimStart<[0, 0, 1, 0, 0, 0], 0>>().toBe<[1, 0, 0, 0]>();
expectTypeOf<ArrayTrimStart<[0, 0, 0, 1, 0, 0], 0>>().toBe<[1, 0, 0]>();
expectTypeOf<ArrayTrimStart<[0, 0, 0, 0, 1, 0], 0>>().toBe<[1, 0]>();
expectTypeOf<ArrayTrimEnd<[0, 1, 0, 0, 0, 0], 0>>().toBe<[0, 1]>();
expectTypeOf<ArrayTrimEnd<[0, 0, 1, 0, 0, 0], 0>>().toBe<[0, 0, 1]>();
expectTypeOf<ArrayTrimEnd<[0, 0, 0, 1, 0, 0], 0>>().toBe<[0, 0, 0, 1]>();
expectTypeOf<ArrayTrimEnd<[0, 0, 0, 0, 1, 0], 0>>().toBe<[0, 0, 0, 0, 1]>();
expectTypeOf<ArrayTrimEnd<[0, 0, 0, 0, 0, 1], 0>>().toBe<[0, 0, 0, 0, 0, 1]>();

// Each element must match independently, even when their combined union equals the item.
expectTypeOf<ArrayTrimStart<[1, 2, 1, 2, 1, 'keep'], 1 | 2>>().toBe<[1, 2, 1, 2, 1, 'keep']>();
expectTypeOf<ArrayTrimEnd<['keep', 1, 2, 1, 2, 1], 1 | 2>>().toBe<['keep', 1, 2, 1, 2, 1]>();
expectTypeOf<ArrayTrim<readonly [1, 2, 1, 2, 1, 'keep', 2, 1, 2, 1, 2], 1 | 2, {condition: 'extends'}>>().toBe<readonly ['keep']>();

// Matching positions around a special type must not hide its mismatch.
expectTypeOf<ArrayTrimStart<[0, 0, any, 0, 0, 'keep'], 0>>().toBe<[any, 0, 0, 'keep']>();
expectTypeOf<ArrayTrimEnd<['keep', 0, 0, any, 0, 0], 0>>().toBe<['keep', 0, 0, any]>();
expectTypeOf<ArrayTrimStart<[0, 0, never, 0, 0, 'keep'], 0>>().toBe<[never, 0, 0, 'keep']>();
expectTypeOf<ArrayTrimEnd<['keep', 0, 0, never, 0, 0], 0>>().toBe<['keep', 0, 0, never]>();
expectTypeOf<ArrayTrimStart<[0, 0, unknown, 0, 0, 'keep'], 0>>().toBe<[unknown, 0, 0, 'keep']>();
expectTypeOf<ArrayTrimEnd<['keep', 0, 0, unknown, 0, 0], 0>>().toBe<['keep', 0, 0, unknown]>();
expectTypeOf<ArrayTrim<[0, 0, any, 0, never, 'keep', 0, any, 0, 0, 0], number, {condition: 'extends'}>>().toBe<['keep']>();

// Required padding can lead into optional positions and rest elements without making them required.
expectTypeOf<ArrayTrimStart<readonly [0, 0, 0, 0, 0, 'keep'?, ...string[]], 0>>().toBe<readonly ['keep'?, ...string[]]>();
expectTypeOf<ArrayTrimEnd<readonly [...string[], 'keep', 0, 0, 0, 0, 0], 0>>().toBe<readonly [...string[], 'keep']>();
expectTypeOf<ArrayTrimStart<[0, 0, 0, 0, 0, unknown, any, never], 0>>().toBe<[unknown, any, never]>();
expectTypeOf<ArrayTrimEnd<[never, any, unknown, 0, 0, 0, 0, 0], 0>>().toBe<[never, any, unknown]>();

function _readAfterPadding<Value>(value: ArrayTrimStart<readonly [0, 0, 0, 0, 0, {value: Value}, 0], 0>): Value {
	return value[0].value;
}

function _readBeforePadding<Value>(value: ArrayTrimEnd<readonly [0, {value: Value}, 0, 0, 0, 0, 0], 0>): Value {
	return value[1].value;
}

// A known mismatch stops trimming without waiting for unrelated generic elements.
function _retainKnownStart<Value>(value: readonly ['keep', Value, Value, Value, Value]): ArrayTrimStart<typeof value, 0> {
	return value;
}

function _retainKnownEnd<Value>(value: readonly [Value, Value, Value, Value, 'keep']): ArrayTrimEnd<typeof value, 0> {
	return value;
}

function _retainAfterOnePadding<Value>(value: readonly ['keep', Value, Value, Value, Value]): ArrayTrimStart<readonly [0, ...typeof value], 0> {
	return value;
}

function _retainBeforeOnePadding<Value>(value: readonly [Value, Value, Value, Value, 'keep']): ArrayTrimEnd<readonly [...typeof value, 0], 0> {
	return value;
}

// Long optional padding can be removed from either end without making it required.
type OptionalPadding = Partial<TupleOf<600, 0>>;
expectTypeOf<ArrayTrimStart<OptionalPadding, 0>>().toBe<[]>();
expectTypeOf<ArrayTrimEnd<OptionalPadding, 0>>().toBe<[]>();

// Explicit undefined and implicit absence stay distinct inside a block of optional padding.
type OptionalBlock = Partial<TupleOf<32, 0>>;
type UndefinedBlock = Partial<TupleOf<32, 0 | undefined>>;
type ExplicitUndefined = [value?: 0 | undefined];
expectTypeOf<ArrayTrimStart<readonly [...leading: UndefinedBlock, value?: 0, ...trailing: UndefinedBlock], 0 | undefined>>()
	.toBe<readonly [value?: 0, ...trailing: UndefinedBlock]>();
expectTypeOf<ArrayTrimEnd<readonly [...OptionalBlock, ...ExplicitUndefined, ...OptionalBlock], 0, {condition: 'extends'}>>()
	.toBe<readonly [...OptionalBlock, ...ExplicitUndefined]>();

// Trimming zeros stops at an optional never, even inside a block of padding.
expectTypeOf<ArrayTrimStart<readonly [...leading: OptionalBlock, absent?: never, ...trailing: OptionalBlock], 0, {condition: 'extends'}>>()
	.toBe<readonly [absent?: never, ...trailing: OptionalBlock]>();

// Rest trimming and optional positions preserve each union member's access.
expectTypeOf<ArrayTrimStart<readonly [0, ...Array<0>] | [0, 1?], 0>>().toBe<readonly [] | [1?]>();
expectTypeOf<ArrayTrimEnd<readonly [1, 0?, ...Array<0>] | [2, 0], 0>>().toBe<readonly [1] | [2]>();
expectTypeOf<ArrayTrim<readonly [0, string[], 0] | [0, readonly string[], 0], 0>>().toBe<readonly [string[]] | [readonly string[]]>();

// Wide blocks of padding can be removed from a variadic tuple.
type OptionalRestPadding = Partial<TupleOf<1100, 0>>;
expectTypeOf<ArrayTrimStart<readonly [0, ...OptionalRestPadding, ...string[]], 0>>().toBe<readonly string[]>();
expectTypeOf<ArrayTrimStart<readonly [...OptionalRestPadding, (0 | undefined)?, ...string[]], 0>>()
	.toBe<readonly [(0 | undefined)?, ...string[]]>();
expectTypeOf<ArrayTrimEnd<readonly [...number[], 'last', ...TupleOf<1200, 0>], 0>>()
	.toBe<readonly [...number[], 'last']>();

// Metadata does not hide matching fixed positions or a variadic boundary.
type TaggedPadding = Tagged<readonly [0, 'keep', 0], 'Row'>;
expectTypeOf<ArrayTrimStart<TaggedPadding, 0>>().toBe<readonly ['keep', 0]>();
expectTypeOf<ArrayTrimEnd<TaggedPadding, 0>>().toBe<readonly [0, 'keep']>();
expectTypeOf<ArrayTrim<TaggedPadding, 0>>().toBe<readonly ['keep']>();
expectTypeOf<ArrayTrimStart<Tagged<readonly [0, 'keep', ...string[]], 'Row'>, 0>>().toBe<readonly ['keep', ...string[]]>();
expectTypeOf<ArrayTrimEnd<Tagged<readonly [...string[], 'keep', 0], 'Row'>, 0>>().toBe<readonly [...string[], 'keep']>();
expectTypeOf<ArrayTrimStart<TaggedPadding, 'stop'>>().toBe<Readonly<TaggedPadding>>();
expectTypeOf<ArrayTrimEnd<TaggedPadding, 'stop'>>().toBe<Readonly<TaggedPadding>>();

// The declared positions of a fixed-length array can be trimmed from either side.
expectTypeOf<ArrayTrimStart<FixedLengthArray<0, 3>, 0>>().toBe<readonly []>();
expectTypeOf<ArrayTrimEnd<FixedLengthArray<0, 3>, 0>>().toBe<readonly []>();
expectTypeOf<ArrayTrim<FixedLengthArray<0, 3>, 1>>().toBe<readonly [0, 0, 0]>();
