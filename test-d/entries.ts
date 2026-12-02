import {expectTypeOf} from 'nz';
import type {Entry, Entries, FixedLengthArray, MapKey, MapValue, ObjectEntries, ObjectEntry} from '../index.d.ts';

// Objects
const objectExample = {a: 1};

const objectEntry: Entry<typeof objectExample> = ['a', 1];
expectTypeOf(objectEntry).toBeAssignableTo<[string, number]>();

const objectEntries: Entries<typeof objectExample> = [objectEntry];
expectTypeOf(objectEntries).toBeAssignableTo<Array<[string, number]>>();

// Maps
const mapExample = new Map([['a', 1]]);

const mapEntry: Entry<typeof mapExample> = ['a', 1];
expectTypeOf(mapEntry).toBeAssignableTo<[string, number]>();

const mapEntries: Entries<typeof mapExample> = [mapEntry];
expectTypeOf(mapEntries).toBeAssignableTo<Array<[string, number]>>();

// Arrays
const arrayExample = ['a', 1];

const arrayEntryString: Entry<typeof arrayExample> = [0, 'a'];
expectTypeOf(arrayEntryString).toBeAssignableTo<[number, (string | number)]>();

const arrayEntryNumber: Entry<typeof arrayExample> = [1, 1];
expectTypeOf(arrayEntryNumber).toBeAssignableTo<[number, (string | number)]>();

const arrayEntries: Entries<typeof arrayExample> = [
	arrayEntryString,
	arrayEntryNumber,
];
expectTypeOf(arrayEntries).toBeAssignableTo<Array<[number, (string | number)]>>();

// Sets
const exampleSet = new Set(['a', 1]);

const stringSetEntry: Entry<typeof exampleSet> = ['a', 'a'];
expectTypeOf(stringSetEntry).toBeAssignableTo<[(string | number), (string | number)]>();

const numberSetEntry: Entry<typeof exampleSet> = [1, 1];
expectTypeOf(numberSetEntry).toBeAssignableTo<[(string | number), (string | number)]>();

const exampleSetEntries: Entries<typeof exampleSet> = [
	stringSetEntry,
	numberSetEntry,
];
expectTypeOf(exampleSetEntries).toBeAssignableTo<Array<[(string | number), (string | number)]>>();

// A readonly map and a readonly set have an `entries` method, just like their mutable counterparts.
declare const readonlyMapEntries: Entries<ReadonlyMap<string, number>>;
expectTypeOf(readonlyMapEntries).toBe<Array<[string, number]>>();

declare const readonlySetEntries: Entries<ReadonlySet<number>>;
expectTypeOf(readonlySetEntries).toBe<Array<[number, number]>>();

declare const readonlyMapEntry: Entry<ReadonlyMap<string, number>>;
expectTypeOf(readonlyMapEntry).toBe<[string, number]>();

declare const readonlySetEntry: Entry<ReadonlySet<number>>;
expectTypeOf(readonlySetEntry).toBe<[number, number]>();

// A `WeakMap` and a `WeakSet` have no `entries` method, so there is no entry to describe. See the docs.
declare const weakMapEntry: Entry<WeakMap<object, string>>;
expectTypeOf(weakMapEntry).toBe<never>();

declare const weakSetEntry: Entry<WeakSet<object>>;
expectTypeOf(weakSetEntry).toBe<never>();

declare const weakMapEntries: Entries<WeakMap<object, string>>;
expectTypeOf(weakMapEntries).toBe<never>();

declare const weakSetEntries: Entries<WeakSet<object>>;
expectTypeOf(weakSetEntries).toBe<never>();

// A `Map` with object, `unknown`, or `any` keys is assignable to `WeakMap<WeakKey, unknown>`, because the methods of `WeakMap` are compared bivariantly, and the same holds for a `Set` and `WeakSet`. They are still a `Map` and a `Set`, so they have entries.
type ObjectItem = {id: number};

declare const objectKeyMapEntry: Entry<Map<ObjectItem, string>>;
expectTypeOf(objectKeyMapEntry).toBe<[ObjectItem, string]>();

declare const objectKeyMapEntries: Entries<Map<ObjectItem, string>>;
expectTypeOf(objectKeyMapEntries).toBe<Array<[ObjectItem, string]>>();

declare const objectItemSetEntry: Entry<Set<ObjectItem>>;
expectTypeOf(objectItemSetEntry).toBe<[ObjectItem, ObjectItem]>();

declare const objectItemSetEntries: Entries<Set<ObjectItem>>;
expectTypeOf(objectItemSetEntries).toBe<Array<[ObjectItem, ObjectItem]>>();

declare const readonlyObjectKeyMapEntries: Entries<ReadonlyMap<object, number>>;
expectTypeOf(readonlyObjectKeyMapEntries).toBe<Array<[object, number]>>();

declare const anyMapEntry: Entry<Map<any, any>>;
expectTypeOf(anyMapEntry).toBe<[any, any]>();

// `any` could be any collection. The key of its map entry is `any` rather than `unknown`, so the key of the whole entry is `any`.
expectTypeOf<Entry<any>[0]>().toBe<any>();

declare const unknownMapEntry: Entry<Map<unknown, unknown>>;
expectTypeOf(unknownMapEntry).toBe<[unknown, unknown]>();

declare const unknownMapEntries: Entries<Map<unknown, unknown>>;
expectTypeOf(unknownMapEntries).toBe<Array<[unknown, unknown]>>();

declare const unknownSetEntry: Entry<Set<unknown>>;
expectTypeOf(unknownSetEntry).toBe<[unknown, unknown]>();

declare const anySetEntries: Entries<Set<any>>;
expectTypeOf(anySetEntries).toBe<Array<[any, any]>>();

declare const symbolKeyMapEntry: Entry<Map<symbol, number>>;
expectTypeOf(symbolKeyMapEntry).toBe<[symbol, number]>();

// `Object.entries` yields every key as a string, so a numeric key arrives as its string form, and it never yields a symbol key at all, so a type with only symbol keys has no entries. The key was typed as `keyof`, so `Entry<{1: number}>` claimed the key was the number `1`, and `example[0].toUpperCase()` in the type's own example only type-checked because the example's key happened to be a string already.
declare const numericKey: Entry<{1: number}>;
expectTypeOf(numericKey).toBe<['1', number]>();

declare const numberRecord: Entry<Record<number, string>>;
expectTypeOf(numberRecord).toBe<[`${number}`, string]>();

declare const symbolOnly: Entry<{[key: symbol]: number}>;
expectTypeOf(symbolOnly).toBe<never>();

declare const stringRecord: Entry<Record<string, number>>;
expectTypeOf(stringRecord).toBe<[string, number]>();

// A string key is already a string, so the shape of the common case is unchanged.
declare const stringKey: Entry<{someKey: number}>;
expectTypeOf(stringKey).toBe<['someKey', number]>();

declare const mixedKeys: Entry<{a: string; 1: number}>;
expectTypeOf(mixedKeys).toBe<['a', string] | ['1', number]>();

// `Object.entries` pairs each key with its own value, so the pairs have to stay correlated. The type used to be `['a' | '1', string | number]`, which also admits `['a', 1]` and `['1', 'x']`, neither of which `Object.entries` can produce, and which made the type's own example fail to type-check on a second member, since `example[1]` would no longer be known to be a number.
declare const correlatedEntry: Entry<{a: string; b: number}>;
expectTypeOf(correlatedEntry).toBe<['a', string] | ['b', number]>();

declare const correlatedEntries: Entries<{a: string; b: number}>;
expectTypeOf(correlatedEntries).toBe<Array<['a', string] | ['b', number]>>();

// Optional class fields can be own properties holding `undefined`, even through an ordinary object type. `Object.entries` skips absent keys but still yields these present fields.
declare const optionalCorrelatedEntry: Entry<{a: string; b?: number}>;
expectTypeOf(optionalCorrelatedEntry).toBe<['a', string] | ['b', number | undefined]>();

declare const numericKeyEntries: Entries<{1: number}>;
expectTypeOf(numericKeyEntries).toBe<Array<['1', number]>>();

// `Array.prototype.entries` pairs each index with its own element, so a tuple's pairs have to stay correlated too. The type used to be `Array<[number, string | number]>`, which also admits `[1, 'a']`, and `entries[0][1]` was not known to be a string.
declare const tupleEntry: Entry<[string, number]>;
expectTypeOf(tupleEntry).toBe<[0, string] | [1, number]>();

declare const tupleEntries: Entries<[string, number]>;
expectTypeOf(tupleEntries).toBe<Array<[0, string] | [1, number]>>();

declare const readonlyTupleEntries: Entries<readonly [string, number]>;
expectTypeOf(readonlyTupleEntries).toBe<Array<[0, string] | [1, number]>>();

// An empty tuple has no entries, so there is no pair to describe.
declare const emptyTupleEntries: Entries<[]>;
expectTypeOf(emptyTupleEntries).toBe<never[]>();

// The entries of a generic object can be destructured. The compiler reads them through the constraint `object`, which has no keys.
function entriesOfGeneric<ObjectType extends object>(object: ObjectType) {
	for (const [key, value] of Object.entries(object) as Entries<ObjectType>) {
		expectTypeOf(key).toBe<never>();
		expectTypeOf(value).toBe<never>();
	}
}

// Tuple optional elements can be absent, and a hole is yielded as `undefined` by array entries.
expectTypeOf<Entry<readonly [string, number?]>>().toBe<[0, string] | [1, number | undefined]>();

// Destructuring a correlated entry keeps its value narrowable by the key.
function narrowEntry(entry: Entry<{text: string; count: number}>) {
	const [key, value] = entry;

	if (key === 'text') {
		expectTypeOf(value).toBe<string>();
	} else {
		expectTypeOf(value).toBe<number>();
	}
}

// ObjectEntry
type Example = {
	a: number;
	b: string;
};

declare const exampleObjectEntry: ObjectEntry<Example>;
expectTypeOf(exampleObjectEntry).toBe<['a', number] | ['b', string]>();

// ObjectEntries
declare const exampleObjectEntries: ObjectEntries<Example>;
expectTypeOf(exampleObjectEntries).toBe<Array<['a', number] | ['b', string]>>();
expectTypeOf<ObjectEntries<never>>().toBe<never[]>();
expectTypeOf<ObjectEntries<any>>().toBe<Array<[string, any] | [`${number}`, any]>>();

// @ts-expect-error
type UnknownObjectEntries = ObjectEntries<unknown>;

// For a concrete object type with at least one key, `ObjectEntry` is the same as `Entry`.
expectTypeOf<ObjectEntry<{a: string; 1: number; b?: boolean; [key: symbol]: bigint}>>().toBe<Entry<{a: string; 1: number; b?: boolean; [key: symbol]: bigint}>>();
expectTypeOf<ObjectEntry<{a: string; 1: number; b?: boolean; [key: symbol]: bigint}>>().toBe<['a', string] | ['1', number] | ['b', boolean | undefined]>();
expectTypeOf<ObjectEntry<Record<string, number>>>().toBe<[string, number]>();
expectTypeOf<ObjectEntry<Record<number, string>>>().toBe<[`${number}`, string]>();
expectTypeOf<ObjectEntry<{[key: symbol]: number}>>().toBe<never>();

// A type with no keys has no entry. `Entry` gives `[never, never]` instead, so that a generic `T extends object` can be destructured.
expectTypeOf<ObjectEntry<{}>>().toBe<never>();

expectTypeOf<ObjectEntry<never>>().toBe<never>();
expectTypeOf<ObjectEntry<any>>().toBe<[string, any] | [`${number}`, any]>();

// A string enum key and a branded string key keep their type.
enum Color {
	Red = 'red',
	Blue = 'blue',
}

expectTypeOf<Entry<Record<Color, number>>>().toBe<[Color.Red, number] | [Color.Blue, number]>();
expectTypeOf<ObjectEntry<Record<Color, number>>>().toBe<[Color.Red, number] | [Color.Blue, number]>();
expectTypeOf<ObjectEntry<Record<string & {brand: true}, number>>>().toBe<[string & {brand: true}, number]>();

// @ts-expect-error
type UnknownObjectEntry = ObjectEntry<unknown>;

// @ts-expect-error
type PrimitiveObjectEntry = ObjectEntry<string>;

// Known limitation: For a union, only the keys that every member has are included. `Entry` handles each member on its own.
expectTypeOf<ObjectEntry<{a: 1; c: 3} | {b: 2; c: 4}>>().toBe<['c', 3 | 4]>();
expectTypeOf<Entry<{a: 1; c: 3} | {b: 2; c: 4}>>().toBe<['a', 1] | ['c', 3] | ['b', 2] | ['c', 4]>();

// `ObjectEntry` and `ObjectEntries` keep the key and value types of a generic object type, while `Entry` and `Entries` read it through its constraint.
function entriesOfGenericObject<ObjectType extends Record<string, unknown>>(object: ObjectType) {
	for (const [key, value] of Object.entries(object) as ObjectEntries<ObjectType>) {
		expectTypeOf(key).toBe<(Exclude<keyof ObjectType, symbol> & string) | `${Exclude<keyof ObjectType, symbol> & number}`>();
		expectTypeOf(value).toBe<ObjectType[Exclude<keyof ObjectType, symbol>]>();
		key.toUpperCase();
	}

	for (const [key, value] of Object.entries(object) as Entries<ObjectType>) {
		expectTypeOf(key).toBe<string>();
		expectTypeOf(value).toBe<unknown>();
	}
}

// A constraint with a string index signature accepts the key as an index.
function indexGenericRecord<ObjectType extends Record<string, unknown>>(object: ObjectType): unknown[] {
	return (Object.entries(object) as ObjectEntries<ObjectType>).map(([key]) => object[key]);
}

// Without a string index signature, a number key is a string that TypeScript cannot match to `keyof ObjectType`, so indexing needs a cast. See the docs.
// @ts-expect-error
type IndexGenericObject<ObjectType extends {a: string}> = ObjectType[ObjectEntry<ObjectType>[0]];

function indexGenericObject<ObjectType extends {a: string}>(object: ObjectType): unknown[] {
	return (Object.entries(object) as ObjectEntries<ObjectType>).map(([key]) => object[key as keyof ObjectType]);
}

// Entry and Entries can widen in generic object contexts because they are conditional over collection kinds.
type EntryAssignability<BaseType extends Record<string, unknown>, EntryType extends [keyof BaseType, BaseType[keyof BaseType]]> = EntryType;
// @ts-expect-error -- Entry<BaseType> can widen to the generic constraint when BaseType is generic.
type EntryAssignabilityTest<BaseType extends Record<string, unknown>> = EntryAssignability<BaseType, Entry<BaseType>>;

type EntriesAssignability<BaseType extends Record<string, unknown>, EntriesType extends Array<[keyof BaseType, BaseType[keyof BaseType]]>> = EntriesType;
// @ts-expect-error -- Entries<BaseType> can widen to the generic constraint when BaseType is generic.
type EntriesAssignabilityTest<BaseType extends Record<string, unknown>> = EntriesAssignability<BaseType, Entries<BaseType>>;

// Class field initialization can create an own optional key with an undefined value.
class OptionalEntryModel {
	label?: string;
	count = 1;
}

const optionalEntryModel: {label?: string; count: number} = new OptionalEntryModel();
expectTypeOf<ObjectEntry<OptionalEntryModel>>().toBe<['label', string | undefined] | ['count', number]>();
expectTypeOf<Entry<typeof optionalEntryModel>>().toBe<['label', string | undefined] | ['count', number]>();
const undefinedLabelEntry: ObjectEntry<typeof optionalEntryModel> = ['label', undefined];
const optionalModelEntries: ObjectEntries<OptionalEntryModel> = [undefinedLabelEntry];
const aliasedOptionalModelEntries: Entries<typeof optionalEntryModel> = [undefinedLabelEntry];
expectTypeOf(optionalModelEntries).toBe<Array<['label', string | undefined] | ['count', number]>>();
expectTypeOf(aliasedOptionalModelEntries).toBe<Array<['label', string | undefined] | ['count', number]>>();

function _readOptionalClassEntry(entry: ObjectEntry<OptionalEntryModel>): string | undefined {
	if (entry[0] === 'label') {
		expectTypeOf(entry[1]).toBe<string | undefined>();
		// @ts-expect-error The class can own the label key without a string value.
		entry[1].toUpperCase();
		return entry[1]?.toUpperCase();
	}

	return entry[1].toFixed(0);
}

class NeverOptionalEntryModel {
	unused?: never;
}

expectTypeOf<ObjectEntry<NeverOptionalEntryModel>>().toBe<['unused', undefined]>();
expectTypeOf<Entry<{label?: string | undefined}>>().toBe<['label', string | undefined]>();

// Set entries can be constructed from a generic item while retaining its inferred type.
function createSetEntry<const Value>(value: Value): Entry<ReadonlySet<Value>> {
	return [value, value];
}

const [genericSetKey, genericSetValue] = createSetEntry({id: 'entry', values: [1, 2]});
expectTypeOf(genericSetKey.id).toBe<'entry'>();
expectTypeOf(genericSetValue.values).toBe<readonly [1, 2]>();
// @ts-expect-error A valid replacement cannot change a readonly inferred item field.
genericSetValue.values = [1, 2];

// A collection union keeps each entry correlated and each complete list tied to one collection.
type MixedCollection = ReadonlyMap<string, number> | readonly [boolean, string];
expectTypeOf<Entry<MixedCollection>>().toBe<[string, number] | [0, boolean] | [1, string]>();
expectTypeOf<Entries<MixedCollection>>().toBe<Array<[string, number]> | Array<[0, boolean] | [1, string]>>();
expectTypeOf<[['key', 1], [0, true]]>().not.toBeAssignableTo<Entries<MixedCollection>>();

// Weak collections contribute no entries, but an empty enumerable collection still permits an empty list.
type PossiblyWeakCollection = WeakMap<object, number> | WeakSet<object> | ReadonlyMap<object, string>;
expectTypeOf<Entry<PossiblyWeakCollection>>().toBe<[object, string]>();
expectTypeOf<Entries<PossiblyWeakCollection>>().toBe<Array<[object, string]>>();
expectTypeOf<Entries<readonly [] | WeakSet<object>>>().toBe<never[]>();

// A fixed-length array's declared positions keep their own values without a numeric index signature.
type FixedEntries = FixedLengthArray<string, 3> & {'1': 'center'};
expectTypeOf<Entry<FixedEntries>>().toBe<[0, string] | [1, 'center'] | [2, string]>();
expectTypeOf<[1, 'other']>().not.toBeAssignableTo<Entry<FixedEntries>>();

// A typed array's iterator uses numeric indices and its own element type.
expectTypeOf<Entry<Uint8Array<ArrayBuffer>>>().toBe<[number, number]>();
expectTypeOf<Entries<BigInt64Array<SharedArrayBuffer>>>().toBe<Array<[number, bigint]>>();
expectTypeOf<Entry<Float32Array | BigUint64Array>>().toBe<[number, number] | [number, bigint]>();
expectTypeOf<Entries<Uint8Array | ReadonlyMap<string, boolean>>>().toBe<Array<[number, number]> | Array<[string, boolean]>>();

// A map entry keeps both generic types inferred by the separate projection utilities.
function _createMapEntry<Key, Value>(key: MapKey<ReadonlyMap<Key, Value>>, value: MapValue<ReadonlyMap<Key, Value>>): Entry<ReadonlyMap<Key, Value>> {
	return [key, value];
}

// A literal length alone does not give an array or typed array separate tuple positions.
expectTypeOf<Entry<string[] & {length: 2}>>().toBe<[number, string]>();
expectTypeOf<[1, 'second']>().toBeAssignableTo<Entry<string[] & {'0': 'first'; length: 2}>>();
expectTypeOf<[[0, 'first'], [1, 'second']]>().toBeAssignableTo<Entries<readonly string[] & {'0': 'first'; length: 2}>>();
expectTypeOf<Entry<string[] & {0: 'first'; '2': 'third'; length: 3}>>().toBe<[number, string]>();
expectTypeOf<Entry<readonly [string, string] & {0: 'first'}>>().toBe<[0, 'first'] | [1, string]>();
expectTypeOf<Entries<readonly string[] & {length: 2}>>().toBe<Array<[number, string]>>();
expectTypeOf<Entry<Uint8Array & {length: 2}>>().toBe<[number, number]>();
expectTypeOf<Entry<string[] & {length: 0}>>().toBe<never>();
