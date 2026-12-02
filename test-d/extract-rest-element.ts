import {expectTypeOf} from 'nz';
import type {FixedLengthArray, ExtractRestElement, Tagged, TupleOf} from '../index.d.ts';

// Leading rest element
expectTypeOf<string>().toBe<ExtractRestElement<[...string[], 1]>>();
expectTypeOf<number>().toBe<ExtractRestElement<[...number[], 'a', 'b']>>();
expectTypeOf<any>().toBe<ExtractRestElement<[...any[], true]>>();
expectTypeOf<never>().toBe<ExtractRestElement<[...never[], 'end']>>();
expectTypeOf<unknown>().toBe<ExtractRestElement<[...unknown[], 2, 3]>>();

// Middle rest element
expectTypeOf<string>().toBe<ExtractRestElement<['a', ...string[], 'z']>>();
expectTypeOf<boolean>().toBe<ExtractRestElement<['x', ...boolean[], true]>>();
expectTypeOf<any>().toBe<ExtractRestElement<['x', ...any[], 'y']>>();

// Trailing rest element
expectTypeOf<string>().toBe<ExtractRestElement<[1, 2, ...string[]]>>();
expectTypeOf<'bar'>().toBe<ExtractRestElement<['foo', ...Array<'bar'>]>>();
expectTypeOf<number>().toBe<ExtractRestElement<[number, ...number[]]>>();

// Rest element only
expectTypeOf<string>().toBe<ExtractRestElement<string[]>>();
expectTypeOf<number>().toBe<ExtractRestElement<readonly number[]>>();
expectTypeOf<boolean>().toBe<ExtractRestElement<readonly [...boolean[]]>>();
expectTypeOf<string>().toBe<ExtractRestElement<[...string[]]>>();

// Optional
expectTypeOf<number>().toBe<ExtractRestElement<[string?, boolean?, ...number[]]>>();
expectTypeOf<number>().toBe<ExtractRestElement<[number, boolean?, ...number[]]>>();
expectTypeOf<string>().toBe<ExtractRestElement<[1?, ...string[]]>>();

// No rest element
expectTypeOf<never>().toBe<ExtractRestElement<[1, 2, 3]>>();
expectTypeOf<never>().toBe<ExtractRestElement<readonly ['a', 'b']>>();
expectTypeOf<never>().toBe<ExtractRestElement<[]>>();

// Union
expectTypeOf<string | number>().toBe<ExtractRestElement<[1, ...string[]] | [2, ...number[]]>>();
expectTypeOf<boolean | string>().toBe<ExtractRestElement<[...boolean[], 'end'] | ['start', ...string[]]>>();

// Readonly
expectTypeOf<number>().toBe<ExtractRestElement<readonly [...number[], 'done']>>();
expectTypeOf<string>().toBe<ExtractRestElement<readonly [1, ...string[], 2]>>();

// Nested arrays
expectTypeOf<string>().toBe<ExtractRestElement<[[1, 2], ...string[], [3, 4]]>>();
expectTypeOf<boolean>().toBe<ExtractRestElement<[['a'], ...boolean[], ['z']]>>();

// Edge: `never` / `any`
expectTypeOf<any>().toBe<ExtractRestElement<any>>();
expectTypeOf<never>().toBe<ExtractRestElement<never>>();

// Long tuples
type FiftyZeroes = TupleOf<50, '0'>;
expectTypeOf<number>().toBe<ExtractRestElement<[...FiftyZeroes, ...number[]]>>();

type NineHundredNinetyNineZeroes = TupleOf<999, '0'>;
expectTypeOf<number>().toBe<ExtractRestElement<[...NineHundredNinetyNineZeroes, ...number[]]>>();

// Fixed optional positions are excluded without changing the rest element's value type.
expectTypeOf<ExtractRestElement<readonly [string?, boolean?, ...number[]]>>().toBe<number>();
expectTypeOf<ExtractRestElement<[never?, ...string[]]>>().toBe<string>();
expectTypeOf<ExtractRestElement<[(string | undefined)?, ...Array<number | undefined>]>>().toBe<number | undefined>();
expectTypeOf<ExtractRestElement<[unknown?, ...never[]]>>().toBe<never>();
expectTypeOf<ExtractRestElement<[any?, ...unknown[]]>>().toBe<unknown>();
expectTypeOf<ExtractRestElement<[string?, number?]>>().toBe<never>();
expectTypeOf<ExtractRestElement<readonly [never?]>>().toBe<never>();

// Prefix and suffix values cannot leak into the extracted element.
expectTypeOf<ExtractRestElement<readonly [unknown, ...string[], any]>>().toBe<string>();
expectTypeOf<ExtractRestElement<[any, ...never[], unknown]>>().toBe<never>();
expectTypeOf<ExtractRestElement<[...number[], void]>>().toBe<number>();
expectTypeOf<ExtractRestElement<readonly [Date, ...Array<readonly [1, 2]>, RegExp]>>().toBe<readonly [1, 2]>();
expectTypeOf<ExtractRestElement<[1, ...Array<Tagged<string, 'Element'>>, 2]>>().toBe<Tagged<string, 'Element'>>();

// Each member contributes only its own rest, regardless of readonly or optional prefixes.
expectTypeOf<ExtractRestElement<readonly [1?, ...string[]] | [2, ...number[], 3] | [4, 5]>>().toBe<string | number>();
expectTypeOf<ExtractRestElement<[] | readonly [1, 2?]>>().toBe<never>();
expectTypeOf<ExtractRestElement<readonly [...Array<{id: 1}>, true] | [false, ...Array<{name: 2}>]>>().toBe<{id: 1} | {name: 2}>();
expectTypeOf<ExtractRestElement<[never, ...Array<1 | 2>] | [...never[], 3]>>().toBe<1 | 2>();

// A fixed suffix of the same supported size is removed without contributing its values.
expectTypeOf<ExtractRestElement<readonly [...number[], ...NineHundredNinetyNineZeroes]>>().toBe<number>();

// Generic result constraints remain usable without resolving the concrete array shape.
function _extractString<Array_ extends string[]>(value: ExtractRestElement<Array_>): string {
	return value;
}

function _extractReadonlyNumber<Array_ extends readonly number[]>(value: ExtractRestElement<Array_>): number {
	return value;
}

function _extractElement<Element, Array_ extends readonly Element[]>(value: ExtractRestElement<Array_>): Element {
	return value;
}

function _extractAfterFixedPositions<Element>(value: ExtractRestElement<readonly [true, ...Element[], false]>): Element {
	return value;
}

// An unconstrained rest element stays unknown.
expectTypeOf<ExtractRestElement<unknown[]>>().toBe<unknown>();

// A fixed tuple has no rest even when all positions are optional, and an array length refinement still has one.
expectTypeOf<ExtractRestElement<readonly [unknown?, any?, never?, undefined?]>>().toBe<never>();
expectTypeOf<ExtractRestElement<readonly [...TupleOf<500, 1>, 2?]>>().toBe<never>();
expectTypeOf<ExtractRestElement<readonly string[] & {length: 3}>>().toBe<string>();
expectTypeOf<ExtractRestElement<readonly [1, 2?] | [3, ...Array<number | undefined>]>>().toBe<number | undefined>();
// @ts-expect-error The input must be an array.
type UnknownRestInput = ExtractRestElement<unknown>;

function _extractNullishRest<Value>(value: ExtractRestElement<readonly [true, ...Array<Value | null | undefined>, false]>): Value | null | undefined {
	return value;
}

// Several required positions on both sides cannot contribute their sentinel types to the rest.
expectTypeOf<ExtractRestElement<readonly [never, any, unknown, undefined, null, ...string[], null, undefined, unknown, any, never]>>().toBe<string>();
expectTypeOf<ExtractRestElement<readonly [1, 2, 3, 4, 5, (Date | undefined)?, ...RegExp[]]>>().toBe<RegExp>();

// A long callback signature still exposes only its variable arguments.
type LongCallbackArguments = readonly [...TupleOf<750, 'before'>, ...Array<{id: string}>, ...TupleOf<753, 'after'>];
expectTypeOf<ExtractRestElement<LongCallbackArguments>>().toBe<{id: string}>();

// Optional prefixes can be skipped in blocks without taking values from the rest.
type OptionalCallbackArguments = readonly [enabled: boolean, filter?: string | undefined, ...flags: Partial<TupleOf<1100, number>>, ...patterns: RegExp[]];
expectTypeOf<ExtractRestElement<OptionalCallbackArguments>>().toBe<RegExp>();

// A long suffix cannot count as part of a short fixed prefix.
expectTypeOf<ExtractRestElement<readonly [...TupleOf<5, 'before'>, ...number[], ...TupleOf<52, 'after'>]>>().toBe<number>();

function _readRestBetweenGroups<Value>(value: ExtractRestElement<readonly [1, 2, 3, 4, 5, ...Value[], 6, 7, 8, 9, 10]>): Value {
	return value;
}

// A tuple brand does not widen its declared rest element.
expectTypeOf<ExtractRestElement<Tagged<readonly [...flags: boolean[], name: 'name', assertion: 2], 'Row'>>>().toBe<boolean>();

// Declared positions on a fixed array contain no rest element.
expectTypeOf<ExtractRestElement<FixedLengthArray<'field', 3>>>().toBe<never>();
expectTypeOf<ExtractRestElement<FixedLengthArray<'field', 2> | readonly [...number[], string]>>().toBe<number>();
