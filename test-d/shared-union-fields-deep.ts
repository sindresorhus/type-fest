import {expectTypeOf} from 'nz';
import type {DigitCharacter} from '../source/characters.d.ts';
import type {SharedUnionFieldsDeep, TupleOf} from '../index.d.ts';

type TestingType = {
	function: (() => void);
	record: Record<string, {
		propertyA: string;
	}>;
	object: {
		subObject: {
			subSubObject: {
				propertyA: string;
			};
		};
	};
	string: string;
	union: 'test1' | 'test2';
	number: number;
	boolean: boolean;
	date: Date;
	regexp: RegExp;
	symbol: symbol;
	null: null;
	undefined: undefined;
	optional?: boolean | undefined;
	readonly propertyWithKeyword: boolean;
	map: Map<string, {propertyA: string; propertyB: string}>;
	set: Set<string>;
	objectSet: Set<{propertyA: string; propertyB: string}>;
	array: Array<{a: number; b: string}>;
	readonlyArray: ReadonlyArray<{a: number; b: string}>;
};

type SharedUnionFieldsDeepRecurseIntoArrays<T> = SharedUnionFieldsDeep<T, {recurseIntoArrays: true}>;

declare const normal: SharedUnionFieldsDeep<TestingType | {string: string; number: number; foo: any}>;
expectTypeOf(normal).toBe<{string: string; number: number}>();

declare const normal2: SharedUnionFieldsDeep<TestingType | {string: string; foo: any}>;
expectTypeOf(normal2).toBe<{string: string}>();

declare const unMatched: SharedUnionFieldsDeep<TestingType | {foo: any}>;
expectTypeOf(unMatched).toBe<{}>();

declare const number: SharedUnionFieldsDeep<TestingType | {number: number; foo: any}>;
expectTypeOf(number).toBe<{number: number}>();

declare const string: SharedUnionFieldsDeep<TestingType | {string: string; foo: any}>;
expectTypeOf(string).toBe<{string: string}>();

declare const boolean: SharedUnionFieldsDeep<TestingType | {boolean: boolean; foo: any}>;
expectTypeOf(boolean).toBe<{boolean: boolean}>();

declare const date: SharedUnionFieldsDeep<TestingType | {date: Date; foo: any}>;
expectTypeOf(date).toBe<{date: Date}>();

declare const regexp: SharedUnionFieldsDeep<TestingType | {regexp: RegExp; foo: any}>;
expectTypeOf(regexp).toBe<{regexp: RegExp}>();

declare const symbol: SharedUnionFieldsDeep<TestingType | {symbol: symbol; foo: any}>;
expectTypeOf(symbol).toBe<{symbol: symbol}>();

declare const null_: SharedUnionFieldsDeep<TestingType | {null: null; foo: any}>;
expectTypeOf(null_).toBe<{null: null}>();

declare const undefined_: SharedUnionFieldsDeep<TestingType | {undefined: undefined; foo: any}>;
expectTypeOf(undefined_).toBe<{undefined: undefined}>();

declare const optional: SharedUnionFieldsDeep<TestingType | {optional: string; foo: any}>;
expectTypeOf(optional).toBe<{optional?: boolean | string | undefined}>();

declare const propertyWithKeyword: SharedUnionFieldsDeep<TestingType | {readonly propertyWithKeyword: string; foo: any}>;
expectTypeOf(propertyWithKeyword).toBe<{readonly propertyWithKeyword: boolean | string}>();

declare const map: SharedUnionFieldsDeep<TestingType | {map: Map<string, {propertyA: string}>; foo: any}>;
expectTypeOf(map).toBe<{map: TestingType['map'] | Map<string, {propertyA: string}>}>();

declare const set: SharedUnionFieldsDeep<TestingType | {set: Set<number>; foo: any}>;
expectTypeOf(set).toBe<{set: TestingType['set'] | Set<number>}>();

declare const union: SharedUnionFieldsDeep<TestingType | {string: string; number: number; foo: any} | {string: string; bar: any}>;
expectTypeOf(union).toBe<{string: string}>();

declare const union2: SharedUnionFieldsDeep<TestingType | {union: {a: number}}>;
expectTypeOf(union2).toBe<{union: 'test1' | 'test2' | {a: number}}>();

/**
Test for array
*/
declare const array: SharedUnionFieldsDeepRecurseIntoArrays<TestingType | {array: Array<{a: number; bar: string}>; foo: any}>;
expectTypeOf(array).toBe<{array: Array<{a: number}>}>();

declare const arrayWithoutRecursive: SharedUnionFieldsDeep<TestingType | {array: Array<{a: number; bar: string}>; foo: any}>;
expectTypeOf(arrayWithoutRecursive).toBe<{array: TestingType['array'] | Array<{a: number; bar: string}>}>();

declare const readonlyArray: SharedUnionFieldsDeepRecurseIntoArrays<TestingType | {readonlyArray: ReadonlyArray<{a: number; bar: string}>; foo: any}>;
expectTypeOf(readonlyArray).toBe<{readonlyArray: ReadonlyArray<{a: number}>}>();

/**
Test for tuple
*/
declare const tuple: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: [number]} | {tuple: [number, string]; foo: any}>;
expectTypeOf(tuple).toBe<{tuple: [number]}>();

declare const tupleWithoutRecursive: SharedUnionFieldsDeep<{tuple: [number]} | {tuple: [number, string]; foo: any}>;
expectTypeOf(tupleWithoutRecursive).toBe<{tuple: [number] | [number, string]}>();

declare const tupleOrArray: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: boolean[]} | {tuple: [number, string]}>;
expectTypeOf(tupleOrArray).toBe<{tuple: [number | boolean, string | boolean]}>();

/**
Test for fixed length tuple
*/
declare const fixedLengthTuple: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: [number, string]} | {tuple: [number, string, boolean]}>;
expectTypeOf(fixedLengthTuple).toBe<{tuple: [number, string]}>();

declare const fixedLengthTuple2: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: [number, string]} | {tuple: []}>;
expectTypeOf(fixedLengthTuple2).toBe<{tuple: []}>();

declare const fixedLengthTuple3: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: [number, string, number]} | {tuple: [number, boolean, ...string[]]}>;
expectTypeOf(fixedLengthTuple3).toBe<{tuple: [number, string | boolean, number | string]}>();

declare const threeLengthTuple: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: [number, string]} | {tuple: [number, string, boolean]} | {tuple: number[]}>;
expectTypeOf(threeLengthTuple).toBe<{tuple: [number, string | number]}>();

/**
Test for non-fixed length tuple
*/
declare const nonFixedLengthTuple: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: [number, ...string[]]} | {tuple: boolean[]}>;
expectTypeOf(nonFixedLengthTuple).toBe<{tuple: [number | boolean, ...Array<string | boolean>]}>();

declare const nonFixedLengthTuple2: SharedUnionFieldsDeepRecurseIntoArrays<{tuple: [number, ...string[]]} | {tuple: [number, string, ...boolean[]]}>;
expectTypeOf(nonFixedLengthTuple2).toBe<{tuple: [number, string, ...Array<string | boolean>]}>();

// Test for same type
type TestingType2 = TestingType & {foo: any};
declare const same: SharedUnionFieldsDeepRecurseIntoArrays<TestingType | TestingType2>;
expectTypeOf(same).toBe<TestingType>();

// Test for propagation with non union root object
declare const nonUnionRootType: SharedUnionFieldsDeep<{union: {number: number; boolean: boolean} | {number: number}}>;
expectTypeOf(nonUnionRootType).toBe<{union: {number: number}}>();

declare const unionWithUndefined: SharedUnionFieldsDeep<{
	a?: {a: string; foo: number} | {a: string; bar: string} | undefined;
	b?: {a: string; foo: number} | {a: string; bar: string};
	c: {a: string; foo: number} | {a: string; bar: string} | undefined;
}>;
expectTypeOf(unionWithUndefined).toBe<{
	a?: {a: string} | undefined;
	b?: {a: string};
	c: {a: string} | undefined;
}>();

// Recursive array types must remain lazy instead of being repeatedly expanded through tuple spreads.
type RecursiveArray = RecursiveArray[];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<RecursiveArray>>().toBeAssignableTo<RecursiveArray>();
expectTypeOf<RecursiveArray>().toBeAssignableTo<SharedUnionFieldsDeepRecurseIntoArrays<RecursiveArray>>();
type RecursiveReadonlyArray = readonly RecursiveReadonlyArray[];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<RecursiveReadonlyArray>>().toBeAssignableTo<RecursiveReadonlyArray>();
expectTypeOf<RecursiveReadonlyArray>().toBeAssignableTo<SharedUnionFieldsDeepRecurseIntoArrays<RecursiveReadonlyArray>>();

// Recursive object unions still share their element fields at every array depth.
type LeftNode = {value: string; children: LeftNode[]; leftOnly: true};
type RightNode = {value: number; children: RightNode[]; rightOnly: true};
type CommonNode = {value: string | number; children: CommonNode[]};
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<LeftNode | RightNode>>().toBeAssignableTo<CommonNode>();
expectTypeOf<CommonNode>().toBeAssignableTo<SharedUnionFieldsDeepRecurseIntoArrays<LeftNode | RightNode>>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<{nested: RecursiveArray; readonly other?: RecursiveReadonlyArray}>>().toBe<{nested: RecursiveArray; readonly other?: RecursiveReadonlyArray}>();
expectTypeOf<SharedUnionFieldsDeep<RecursiveArray>>().toBe<RecursiveArray>();

// Ordinary array unions merge their element shapes rather than distributing into separate arrays.
type LeftArrayEntry = {shared: string; left: true};
type RightArrayEntry = {shared: number; right: true};
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<LeftArrayEntry[] | RightArrayEntry[]>>().toBe<Array<{shared: string | number}>>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly LeftArrayEntry[] | readonly RightArrayEntry[]>>().toBe<ReadonlyArray<{shared: string | number}>>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<LeftArrayEntry[] | readonly RightArrayEntry[]>>().toBe<Array<{shared: string | number}> | ReadonlyArray<{shared: string | number}>>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<Array<string | number>>>().toBe<Array<string | number>>();

// A fixed tuple in any member keeps the existing tuple-length selection.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<string[] | []>>().toBe<[]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly string[] | readonly []>>().toBe<readonly []>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<boolean[] | [number, ...string[]]>>().toBe<[number | boolean, ...Array<string | boolean>]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly boolean[] | readonly [number, ...string[]]>>().toBe<readonly [number | boolean, ...Array<string | boolean>]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[number?, string?]>>().toBe<[]>();

// Primitive and special element types retain their established meanings.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<any>>().toBe<any>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<never>>().toBe<never>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<unknown>>().toBe<unknown>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<any[]>>().toBe<any[]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<never[]>>().toBe<never[]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly unknown[]>>().toBe<readonly unknown[]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<Array<{value: unknown} | {value: any}>>>().toBe<Array<{value: any}>>();

// Tuple reconstruction restores readonly once while recursively sharing each position.
type ReadonlyTupleAlternatives = readonly [{shared: string; left: true}, {value: 1}] | readonly [{shared: number; right: true}, {value: 2}];
type ReadonlySharedTuple = readonly [{shared: string | number}, {value: 1 | 2}];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<ReadonlyTupleAlternatives>>().toBe<ReadonlySharedTuple>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[{shared: string; left: true}] | [{shared: number; right: true}]>>().toBe<[{shared: string | number}]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [number, string?] | readonly [number, boolean?]>>().toBe<readonly [number]>();

// Mixed readonly alternatives continue to allow both forms of the shared tuple.
type MixedReadonlyTupleAlternatives = readonly [{shared: string; left: true}] | [{shared: number; right: true}];
type MixedReadonlySharedTuple = SharedUnionFieldsDeepRecurseIntoArrays<MixedReadonlyTupleAlternatives>;
expectTypeOf<readonly [{shared: string | number}]>().toBeAssignableTo<MixedReadonlySharedTuple>();
expectTypeOf<[{shared: string | number}]>().toBeAssignableTo<MixedReadonlySharedTuple>();
expectTypeOf<MixedReadonlySharedTuple>().toBeAssignableTo<readonly [{shared: string | number}]>();
// A result that may be readonly is not assignable to a mutable array.
expectTypeOf<MixedReadonlySharedTuple>().not.toBeAssignableTo<Array<{shared: string | number}>>();

// Readonly on the owning property and on nested tuples is independent.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<{
	readonly rows?: readonly [readonly [{value: string; left: true}]];
} | {
	readonly rows?: readonly [readonly [{value: number; right: true}]];
}>>().toBe<{readonly rows?: readonly [readonly [{value: string | number}]]}>();

// Fixed prefixes with a rest still keep their tuple shape and access mode.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [number, ...string[]] | readonly [boolean, ...Date[]]>>()
	.toBe<readonly [number | boolean, ...Array<string | Date>]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[number, ...string[]] | [boolean, ...Date[]]>>()
	.toBe<[number | boolean, ...Array<string | Date>]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [any, unknown, never]>>().toBe<readonly [any, unknown, never]>();

// Turning recursion off returns the original alternatives without rebuilding tuples.
expectTypeOf<SharedUnionFieldsDeep<ReadonlyTupleAlternatives, {recurseIntoArrays: false}>>().toBe<ReadonlyTupleAlternatives>();

// Normalize options at the boundary while keeping the same strategy throughout nested containers.
type NormalizationLeftRow = {value: string; leftOnly: true};
type NormalizationRightRow = {value: number; rightOnly: true};
type NormalizationGraph = {
	readonly group?: {label: 'left'; nested: {rows: readonly NormalizationLeftRow[]; tuple: readonly [NormalizationLeftRow]}; sentinels: {any: any; unknown: unknown; impossible: never}};
} | {
	readonly group?: {label: 'right'; nested: {rows: readonly NormalizationRightRow[]; tuple: readonly [NormalizationRightRow]}; sentinels: {any: any; unknown: unknown; impossible: never}};
};
type RecursiveNormalizationGraph = {
	readonly group?: {
		label: 'left' | 'right';
		nested: {rows: ReadonlyArray<{value: string | number}>; tuple: readonly [{value: string | number}]};
		sentinels: {any: any; unknown: unknown; impossible: never};
	};
};
type DefaultNormalizationGraph = {
	readonly group?: {
		label: 'left' | 'right';
		nested: {
			rows: readonly NormalizationLeftRow[] | readonly NormalizationRightRow[];
			tuple: readonly [NormalizationLeftRow] | readonly [NormalizationRightRow];
		};
		sentinels: {any: any; unknown: unknown; impossible: never};
	};
};
expectTypeOf<SharedUnionFieldsDeep<NormalizationGraph, {recurseIntoArrays: true}>>().toBe<RecursiveNormalizationGraph>();
expectTypeOf<SharedUnionFieldsDeep<NormalizationGraph, Readonly<{recurseIntoArrays: true}>>>().toBe<RecursiveNormalizationGraph>();
expectTypeOf<SharedUnionFieldsDeep<NormalizationGraph>>().toBe<DefaultNormalizationGraph>();
expectTypeOf<SharedUnionFieldsDeep<NormalizationGraph, {recurseIntoArrays: false}>>().toBe<DefaultNormalizationGraph>();
expectTypeOf<SharedUnionFieldsDeep<NormalizationGraph, any>>().toBe<DefaultNormalizationGraph>();
expectTypeOf<SharedUnionFieldsDeep<NormalizationGraph, never>>().toBe<DefaultNormalizationGraph>();

// Generic options do not prevent using a result through its known leaf or tuple type.
function _sharedLeaf<Options extends {recurseIntoArrays?: boolean}>(value: SharedUnionFieldsDeep<string, Options>): string {
	return value;
}

function _sharedTuple<Options extends {recurseIntoArrays?: boolean}>(value: SharedUnionFieldsDeep<readonly [string, number], Options>): readonly [string, number] {
	return value;
}

// An index signature must not hide fields declared in every union member.
type DeclaredIndexedFields =
	| {[key: string]: unknown; readonly kind: 'text'; id: string}
	| {[key: string]: unknown; readonly kind: 'number'; id: number};
declare const declaredIndexedFields: SharedUnionFieldsDeep<{data: DeclaredIndexedFields}>;
expectTypeOf(declaredIndexedFields.data.id).toBe<string | number>();
expectTypeOf<{data: {}}>().not.toBeAssignableTo<SharedUnionFieldsDeep<{data: DeclaredIndexedFields}>>();

// Transform declared nested fields while retaining independent owning modifiers.
type IndexedNestedFields =
	| {[key: string]: unknown; readonly details?: {value: string; left: true} | undefined; rows: ReadonlyArray<{value: string; left: true}>}
	| {[key: string]: unknown; details?: {value: number; right: true}; rows: ReadonlyArray<{value: number; right: true}>};
declare const indexedNestedFields: SharedUnionFieldsDeep<IndexedNestedFields, {recurseIntoArrays: true}>;
expectTypeOf(indexedNestedFields.details).toBe<{value: string | number} | undefined>();
expectTypeOf(indexedNestedFields.rows).toBe<ReadonlyArray<{value: string | number}>>();
// @ts-expect-error The owning field retains the readonly contributor.
indexedNestedFields.details = {value: 'updated'};
// @ts-expect-error Recursion retains readonly array access.
indexedNestedFields.rows[0] = {value: 'updated'};
const explicitlyUndefinedDetails: SharedUnionFieldsDeep<IndexedNestedFields> = {details: undefined, rows: []};
expectTypeOf(explicitlyUndefinedDetails.details).toBe<{value: string | number} | undefined>();

function _readIndexedNested<Extra>(value: SharedUnionFieldsDeep<{[key: string]: unknown; details: {value: string; extra: Extra}}>): string {
	return value.details.value;
}

// A known disabled array-recursion flag preserves generic element values.
function _readUnchangedArray<Value, Options extends {recurseIntoArrays: false}>(value: SharedUnionFieldsDeep<Value[], Options>): Value[] {
	return value;
}

// Both recursion strategies preserve an object value, but only a concrete disabled flag keeps the complete nested union.
type GenericRecursionInput = Array<{data: {text: string} | {count: number}}>;
function _readGenericRecursionData<Recurse extends boolean>(value: SharedUnionFieldsDeep<GenericRecursionInput, {recurseIntoArrays: Recurse}>): object {
	return value[0]!.data;
}

expectTypeOf<SharedUnionFieldsDeep<GenericRecursionInput, {recurseIntoArrays: true}>>().toBe<Array<{data: {}}>>();
expectTypeOf<SharedUnionFieldsDeep<GenericRecursionInput, {recurseIntoArrays: false}>>().toBe<GenericRecursionInput>();
expectTypeOf<SharedUnionFieldsDeep<GenericRecursionInput, {recurseIntoArrays: true}>>().not.toBeAssignableTo<GenericRecursionInput>();

// The public UnionMin integration selects the shortest fixed length across all alternatives.
type DifferentTupleLengths = [string, number, boolean] | [number] | [boolean, Date];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<DifferentTupleLengths>>().toBe<[string | number | boolean]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [string, number] | readonly [] | readonly [boolean]>>().toBe<readonly []>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[string, number?] | [boolean, Date, symbol]>>().toBe<[string | boolean]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [string, number?, boolean?]>>().toBe<readonly [string]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[] | [number, ...string[]]>>().toBe<[]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [] | readonly [number, ...string[]]>>().toBe<readonly []>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[string, number] | [boolean, ...Date[]]>>().toBe<[string | boolean, number | Date]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [string] | readonly [boolean, ...Date[]]>>().toBe<readonly [string | boolean]>();

// Length selection is independent at each nested tuple and preserves leaf types.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[[string, number], boolean] | [[Date], number, symbol]>>().toBe<[[string | Date], boolean | number]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[any, unknown, never, string] | [number, string, never]>>().toBe<[any, unknown, never]>();
type ShortestObjectTuple = [{shared: string; left: true}] | [{shared: number; right: true}, Date];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<ShortestObjectTuple>>().toBe<[{shared: string | number}]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<{readonly rows?: ShortestObjectTuple}>>().toBe<{readonly rows?: [{shared: string | number}]}>();
expectTypeOf<SharedUnionFieldsDeep<DifferentTupleLengths>>().toBe<DifferentTupleLengths>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<DifferentTupleLengths>>().not.toBeAssignableTo<[]>();
expectTypeOf<[string, number]>().not.toBeAssignableTo<SharedUnionFieldsDeepRecurseIntoArrays<DifferentTupleLengths>>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [string?, number?] | readonly [boolean, Date]>>().toBe<readonly []>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[string, ...number[]] | [boolean]>>().toBe<[string | boolean]>();

// Readonly access is restored independently at each recursively shared array depth.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [string[]] | readonly [readonly number[]]>>().toBe<readonly [Array<string | number> | ReadonlyArray<string | number>]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [] | [number]>>().toBe<readonly [] | []>();
type MixedAccessRest = readonly [1, ...string[]] | [2, ...number[]];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<MixedAccessRest>>().toBe<readonly [1 | 2, ...Array<string | number>] | [1 | 2, ...Array<string | number>]>();

// The public TupleLength helper must filter unbounded alternatives before choosing the minimum finite length.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[string, number?] | Date[]>>().toBe<[string | Date]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [string?, number?] | readonly Date[]>>().toBe<readonly []>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[string, ...([] | [number, boolean])] | Date[]>>().toBe<[string | Date]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[string, ...number[]] | [boolean, Date?] | symbol[]>>().toBe<[string | boolean | symbol]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<readonly [LeftArrayEntry, LeftArrayEntry?] | readonly RightArrayEntry[]>>().toBe<readonly [{shared: string | number}]>();

// Nested optional tuples select their own minimum lengths after outer tuple reconstruction.
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<[[string, number?], boolean] | [Date[], number, symbol]>>().toBe<[[string | Date], boolean | number]>();
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<{rows: readonly [readonly [string?, number?]]} | {rows: readonly [readonly Date[], boolean?]}>>().toBe<{rows: readonly [readonly []]}>();

// A branded broad length does not guarantee any fixed positions.
type ArrayWithBrandedLength = string[] & {length: number & {readonly countBrand: unique symbol}};
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<ArrayWithBrandedLength>>().toBe<[]>();

// A wide fixed tuple can retain every shared position without a recursive step per index.
type WideExport =
	| readonly [...TupleOf<1024, {value: string; encoding: 'text'}>, {version: 'current'}]
	| readonly [...TupleOf<1024, {value: number; locale: string}>, {version: 'legacy'}];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<WideExport>>()
	.toBe<readonly [...TupleOf<1024, {value: string | number}>, {version: 'current' | 'legacy'}]>();

// Wide variadic rows retain the final fixed column and share the checksum fields in the rest array.
type WideVariadicExport =
	| readonly [...TupleOf<1100, {value: string; encoding: 'text'}>, {version: 'current'}, ...Array<{checksum: string; writer: string}>]
	| readonly [...TupleOf<1100, {value: number; locale: string}>, {version: 'legacy'}, ...Array<{checksum: number; reader: string}>];
expectTypeOf<SharedUnionFieldsDeepRecurseIntoArrays<WideVariadicExport>>()
	.toBe<readonly [...TupleOf<1100, {value: string | number}>, {version: 'current' | 'legacy'}, ...Array<{checksum: string | number}>]>();

// Selecting shared fields in one nested shape keeps readonly and drops variant-specific properties.
type SharedRoute = `${DigitCharacter}${DigitCharacter}`;
type RouteRecords<Variant extends string> = {readonly [Name in SharedRoute]: {id: Name} & Record<Variant, true>};
expectTypeOf<SharedUnionFieldsDeep<RouteRecords<'private'> | RouteRecords<'public'>>>()
	.toBe<{readonly [Name in SharedRoute]: {id: Name}}>();

// Weak collections remain whole, so their methods cannot mix between alternatives.
type LeftCache = WeakMap<{kind: 'left'}, number>;
type RightCache = WeakMap<{kind: 'right'}, string>;
expectTypeOf<SharedUnionFieldsDeep<LeftCache | RightCache>>().toBe<LeftCache | RightCache>();
expectTypeOf<SharedUnionFieldsDeep<{cache: LeftCache} | {cache: RightCache}>>().toBe<{cache: LeftCache | RightCache}>();
type WeakItems = WeakSet<{id: number}> | WeakSet<{id: string}>;
expectTypeOf<SharedUnionFieldsDeep<{readonly cache?: WeakItems}>>().toBe<{readonly cache?: WeakItems}>();

// Each nested level recognizes both spellings of a canonical numeric key.
expectTypeOf<SharedUnionFieldsDeep<
	{nested: {0: {left: 1; common: 'left'}}} | {nested: {'0': {right: 2; common: 'right'}}}
>>().toBe<{nested: {0: {common: 'left' | 'right'}}}>();

// The named property is transformed with its narrower value beside a shared index signature.
type IndexedNestedMode = SharedUnionFieldsDeep<
	{[key: string]: {common: string}; mode: {common: 'left'; local: 1}} | {[key: string]: {common: 'right'; remote: 2}}
>;
expectTypeOf<{}>().toBeAssignableTo<IndexedNestedMode>();
expectTypeOf<IndexedNestedMode['mode']>().toBe<{common: 'left' | 'right'} | undefined>();
expectTypeOf<{mode: undefined}>().not.toBeAssignableTo<IndexedNestedMode>();

// A collection member remains a leaf even beside multiple record-shaped alternatives.
type IndexedCacheLeaf = ReadonlyMap<string, number> & {readonly source: 'cache'};
type CachedUnionFields = {payload: IndexedCacheLeaf} | {payload: {id: string; left: true}} | {payload: {id: number; right: true}};
expectTypeOf<SharedUnionFieldsDeep<CachedUnionFields>>().toBe<{payload: IndexedCacheLeaf | {id: string | number}}>();
expectTypeOf<SharedUnionFieldsDeep<WeakMap<object, boolean> | {id: string}>>().toBe<WeakMap<object, boolean> | {id: string}>();
expectTypeOf<SharedUnionFieldsDeep<{payload: Date | {id: string; keep: true}}>>().toBe<{payload: Date | {id: string; keep: true}}>();

expectTypeOf<Record<string, number>>().toBeAssignableTo<SharedUnionFieldsDeep<Record<string, number> | {mode: 1}>>();
