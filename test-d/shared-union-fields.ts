import {expectTypeOf} from 'nz';
import type {SharedUnionFields} from '../index.d.ts';
import type {NonRecursiveType} from '../source/internal/index.d.ts';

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
};

declare const normal: SharedUnionFields<TestingType | {string: string; number: number; foo: any}>;
expectTypeOf(normal).toBe<{string: string; number: number}>();

declare const normal2: SharedUnionFields<TestingType | {string: string; foo: any}>;
expectTypeOf(normal2).toBe<{string: string}>();

declare const unMatched: SharedUnionFields<TestingType | {foo: any}>;
expectTypeOf(unMatched).toBe<{}>();

declare const number: SharedUnionFields<TestingType | {number: number; foo: any}>;
expectTypeOf(number).toBe<{number: number}>();

declare const string: SharedUnionFields<TestingType | {string: string; foo: any}>;
expectTypeOf(string).toBe<{string: string}>();

declare const boolean: SharedUnionFields<TestingType | {boolean: boolean; foo: any}>;
expectTypeOf(boolean).toBe<{boolean: boolean}>();

declare const date: SharedUnionFields<TestingType | {date: Date; foo: any}>;
expectTypeOf(date).toBe<{date: Date}>();

declare const regexp: SharedUnionFields<TestingType | {regexp: RegExp; foo: any}>;
expectTypeOf(regexp).toBe<{regexp: RegExp}>();

declare const symbol: SharedUnionFields<TestingType | {symbol: symbol; foo: any}>;
expectTypeOf(symbol).toBe<{symbol: symbol}>();

declare const null_: SharedUnionFields<TestingType | {null: null; foo: any}>;
expectTypeOf(null_).toBe<{null: null}>();

declare const undefined_: SharedUnionFields<TestingType | {undefined: undefined; foo: any}>;
expectTypeOf(undefined_).toBe<{undefined: undefined}>();

declare const optional: SharedUnionFields<TestingType | {optional: string; foo: any}>;
expectTypeOf(optional).toBe<{optional?: boolean | string | undefined}>();

declare const propertyWithKeyword: SharedUnionFields<TestingType | {readonly propertyWithKeyword: string; foo: any}>;
expectTypeOf(propertyWithKeyword).toBe<{readonly propertyWithKeyword: boolean | string}>();

declare const map: SharedUnionFields<TestingType | {map: Map<string, {propertyA: string}>; foo: any}>;
expectTypeOf(map).toBe<{map: TestingType['map'] | Map<string, {propertyA: string}>}>();

declare const set: SharedUnionFields<TestingType | {set: Set<number>; foo: any}>;
expectTypeOf(set).toBe<{set: TestingType['set'] | Set<number>}>();

declare const moreUnion: SharedUnionFields<TestingType | {string: string; number: number; foo: any} | {string: string; bar: any}>;
expectTypeOf(moreUnion).toBe<{string: string}>();

declare const union: SharedUnionFields<TestingType | {union: {a: number}}>;
expectTypeOf(union).toBe<{union: 'test1' | 'test2' | {a: number}}>();

declare const unionWithOptional: SharedUnionFields<{a?: string; foo: number} | {a: string; bar: string}>;
expectTypeOf(unionWithOptional).toBe<{a?: string}>();

// Non-recursive types
expectTypeOf<SharedUnionFields<Set<string> | Map<string, string>>>().toBe<Set<string> | Map<string, string>>();
expectTypeOf<SharedUnionFields<string[] | Set<string>>>().toBe<string[] | Set<string>>();
expectTypeOf<SharedUnionFields<NonRecursiveType>>().toBe<NonRecursiveType>();

// Mix of non-recursive and recursive types
expectTypeOf<SharedUnionFields<{a: string} | {a: number; b: true} | undefined>>().toBe<{a: string | number} | undefined>();
expectTypeOf<SharedUnionFields<RegExp | {test: string}>>().toBe<RegExp | {test: string}>();
expectTypeOf<SharedUnionFields<RegExp | null | {test: string} | {test: number; foo: any}>>().toBe<RegExp | null | {test: string | number}>();

// Boundary types
expectTypeOf<SharedUnionFields<any>>().toBe<any>();
expectTypeOf<SharedUnionFields<never>>().toBe<never>();

// A `WeakMap` and a `WeakSet` are passed through like a `Map` and a `Set`, rather than being stripped of their members.
declare const weakMapSkipped: SharedUnionFields<WeakMap<object, string> | {a: 1}>;
expectTypeOf(weakMapSkipped).toBe<WeakMap<object, string> | {a: 1}>();

declare const weakSetSkipped: SharedUnionFields<WeakSet<object> | {a: 1}>;
expectTypeOf(weakSetSkipped).toBe<WeakSet<object> | {a: 1}>();

// A DOM node is a single value, so it is kept as is.
expectTypeOf<SharedUnionFields<HTMLInputElement | {a: 1}>>().toBe<HTMLInputElement | {a: 1}>();

// Shared fields keep their own modifiers and nested values without recursing into those values.
type SharedResponse = SharedUnionFields<
	{readonly status?: 'ok'; payload: {value: string}; requestId: string}
	| {status: 'error'; payload: {reason: string}; retryAfter: number}
>;
expectTypeOf<SharedResponse>().toBe<{readonly status?: 'ok' | 'error'; payload: {value: string} | {reason: string}}>();
declare const sharedResponse: SharedResponse;
// @ts-expect-error A valid status value still cannot be assigned to a readonly field.
sharedResponse.status = 'ok';
// @ts-expect-error Fields that are not common are left out.
expectTypeOf(sharedResponse.requestId).toBe<string>();

declare const sharedKey: unique symbol;
type SymbolResponse = SharedUnionFields<{readonly [sharedKey]?: string; left: true} | {[sharedKey]: number; right: true}>;
expectTypeOf<SymbolResponse>().toBe<{readonly [sharedKey]?: string | number}>();

type IndexedResponse = SharedUnionFields<{readonly [key: `setting-${string}`]: string} | {[key: `setting-${string}`]: number}>;
declare const indexedResponse: IndexedResponse;
expectTypeOf(indexedResponse['setting-timeout']).toBe<string | number | undefined>();
// @ts-expect-error A common readonly index signature stays readonly.
indexedResponse['setting-timeout'] = 'slow';

function readSharedValue<Value>(response: SharedUnionFields<{value: Value; left: true} | {value: Value; right: true}>): Value {
	return response.value;
}

expectTypeOf(readSharedValue<'ready'>({value: 'ready'})).toBe<'ready'>();
expectTypeOf<SharedUnionFields<unknown>>().toBe<{}>();

// Removing an optional modifier must distinguish absence from an explicitly declared undefined value.
expectTypeOf<Required<SharedUnionFields<{value?: string} | {value: number}>>['value']>().toBe<string | number>();
expectTypeOf<Required<SharedUnionFields<{value?: string | undefined} | {value: number}>>['value']>().toBe<string | number | undefined>();

type RecursiveNode = {
	kind: 'node';
	next?: RecursiveNode;
};

expectTypeOf<SharedUnionFields<{node: RecursiveNode; left: true} | {node: RecursiveNode; right: true}>['node']>().toBe<RecursiveNode>();

declare function sharedFields<Left, Right>(left: Left, right: Right): SharedUnionFields<Left | Right>;
const inferredFields = sharedFields({id: 'left' as const, first: true}, {id: 'right' as const, second: true});
expectTypeOf(inferredFields).toBe<{id: 'left' | 'right'}>();
// @ts-expect-error Inference only retains fields shared by both inputs.
expectTypeOf(inferredFields.first).toBe<boolean>();

// An index signature must not hide fields declared in every union member.
type DeclaredIndexedFields =
	| {[key: string]: unknown; readonly kind: 'text'; id: string}
	| {[key: string]: unknown; readonly kind: 'number'; id: number};
declare const declaredIndexedFields: SharedUnionFields<DeclaredIndexedFields>;
expectTypeOf(declaredIndexedFields.id).toBe<string | number>();
expectTypeOf<{}>().not.toBeAssignableTo<SharedUnionFields<DeclaredIndexedFields>>();

// Declared optional values and readonly modifiers survive the shared index domain.
type IndexedOptionalFields = {[key: string]: unknown; readonly label?: 'left' | undefined} | {[key: string]: unknown; label?: 'right'};
const optionalIndexedFields: SharedUnionFields<IndexedOptionalFields> = {label: undefined};
expectTypeOf(optionalIndexedFields.label).toBe<'left' | 'right' | undefined>();
// @ts-expect-error A readonly contributor keeps the shared declaration readonly.
optionalIndexedFields.label = 'left';

declare const numericIndexedFields: SharedUnionFields<{[key: number]: unknown; 0: string} | {[key: number]: unknown; 0: number}>;
expectTypeOf(numericIndexedFields[0]).toBe<string | number>();
declare const patternIndexedFields: SharedUnionFields<{[key: `data-${string}`]: unknown; 'data-id': string} | {[key: `data-${string}`]: unknown; 'data-id': number}>;
expectTypeOf(patternIndexedFields['data-id']).toBe<string | number>();

function _readIndexedValue<Value>(value: SharedUnionFields<{[key: string]: unknown; value: Value} | {[key: string]: unknown; value: Value; extra: true}>): Value {
	return value.value;
}

// Collection metadata belongs to the collection and must not enter the object transformation.
type CollectionBranch = WeakSet<symbol> & {collectionLabel: string | undefined; readonly metadata?: boolean};
expectTypeOf<SharedUnionFields<CollectionBranch | {collectionLabel: 1; left: true} | {collectionLabel: 2; right: true}>>()
	.toBe<CollectionBranch | {collectionLabel: 1 | 2}>();

// A numeric field and its canonical string spelling are shared.
expectTypeOf<SharedUnionFields<{0: 'left'; extra: 1} | {'0': 'right'; other: 2}>>().toBe<{0: 'left' | 'right'}>();
expectTypeOf<SharedUnionFields<{readonly 0?: 'left' | undefined} | {'0': 'right'}>>().toBe<{readonly 0?: 'left' | 'right' | undefined}>();
expectTypeOf<SharedUnionFields<{0: 'left'} | {'00': 'right'}>>().toBe<{}>();

// An index signature supplies a value type without guaranteeing that the property exists.
type IndexedWithNarrowMode = SharedUnionFields<
	{[key: string]: string | boolean; readonly mode: 'left'} | {[key: string]: number}
>;
expectTypeOf<{}>().toBeAssignableTo<IndexedWithNarrowMode>();
expectTypeOf<IndexedWithNarrowMode['mode']>().toBe<'left' | number | undefined>();
expectTypeOf<{mode: undefined}>().not.toBeAssignableTo<IndexedWithNarrowMode>();
expectTypeOf<IndexedWithNarrowMode['other']>().toBe<string | number | boolean>();
declare const indexedWithNarrowMode: IndexedWithNarrowMode;
// @ts-expect-error The named property is readonly in one member.
indexedWithNarrowMode.mode = 'left';

type IndexedWithOptionalPosition = SharedUnionFields<{[key: number]: string | undefined; 0: 'first' | undefined} | {[key: number]: number}>;
expectTypeOf<{}>().toBeAssignableTo<IndexedWithOptionalPosition>();
expectTypeOf<{0: undefined}>().toBeAssignableTo<IndexedWithOptionalPosition>();
expectTypeOf<Required<IndexedWithOptionalPosition>[0]>().toBe<'first' | number | undefined>();

// Normalizing a shared numeric template index keeps covered positions optional.
type SharedNumericPattern = SharedUnionFields<{[key: `${number}`]: string; 0: 'first'} | {[key: `${number}`]: number}>;
expectTypeOf<{}>().toBeAssignableTo<SharedNumericPattern>();
expectTypeOf<SharedNumericPattern[0]>().toBe<string | number | undefined>();

// A wide string index cannot obscure the canonical spelling of a shared numeric field.
type IndexedNumericField = {readonly '0': 'readonly'} | {0: 'writable'} | {[key: string]: 'fallback'};
expectTypeOf<SharedUnionFields<IndexedNumericField>>().toBe<{readonly 0?: 'readonly' | 'writable' | 'fallback'}>();

expectTypeOf<Record<string, number>>().toBeAssignableTo<SharedUnionFields<Record<string, number> | {mode: 1}>>();
