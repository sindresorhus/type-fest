import {expectTypeOf} from 'nz';
import type {ConditionalPick, ConditionalKeysOptions, Primitive} from '../index.d.ts';

class Awesome {
	name!: string;
	successes!: number;
	failures!: bigint;

	run(): void {
		// Empty
	}
}

type Example = {
	a: string;
	b?: string | number;
	c?: string;
	d: Record<string, unknown>;
};

declare const exampleConditionalPick: ConditionalPick<Example, string>;
expectTypeOf(exampleConditionalPick).toBe<{a: string}>();

declare const awesomeConditionalPick: ConditionalPick<Awesome, Primitive>;
expectTypeOf(awesomeConditionalPick).toBe<{name: string; successes: number; failures: bigint}>();

declare const exampleConditionalPickWithUndefined: ConditionalPick<Example, string | undefined>;
expectTypeOf(exampleConditionalPickWithUndefined).toBe<{a: string; c?: string}>();

// Returns `never` when no keys match the condition
declare const noMatchingKeys: ConditionalPick<Example, number>;
expectTypeOf(noMatchingKeys).toBe<never>();

declare const noMatchingKeys2: ConditionalPick<{a: string; b: number}, boolean>;
expectTypeOf(noMatchingKeys2).toBe<never>();

// `strict: false` picks a key when any member of its value union matches
expectTypeOf<ConditionalPick<{date?: Date; name: string}, Date, {strict: false}>>().toBe<{date?: Date}>();
expectTypeOf<ConditionalPick<{date?: Date; name: string}, Date>>().toBe<never>();
expectTypeOf<ConditionalPick<{a: string; b: string | number; c?: string; d: boolean}, string, {strict: false}>>()
	.toBe<{a: string; b: string | number; c?: string}>();
expectTypeOf<ConditionalPick<{a: Date | string | undefined; b: number}, Date, {strict: false}>>()
	.toBe<{a: Date | string | undefined}>();
expectTypeOf<ConditionalPick<{[x: string]: unknown; a: string | number; b: boolean}, string, {strict: false}>>()
	.toBe<{a: string | number}>();

// Loose mode keeps the existing `any`/`unknown`/`never` behavior for each value
expectTypeOf<ConditionalPick<{a: any; b: unknown; c: never; d: string}, string, {strict: false}>>()
	.toBe<{a: any; d: string}>();
expectTypeOf<ConditionalPick<{a: any; b: unknown; c: never; d: string}, string>>().toBe<{a: any; d: string}>();
expectTypeOf<ConditionalPick<{a: never; b: string}, never, {strict: false}>>().toBe<never>();

// The default and explicit strict options keep the whole-value rule
expectTypeOf<ConditionalPick<{a: string; b: string | number}, string, {strict: true}>>().toBe<{a: string}>();
expectTypeOf<ConditionalPick<{a: string; b: string | number}, string, {}>>().toBe<{a: string}>();
expectTypeOf<ConditionalPick<{a: string; b: string | number}, string, {strict: boolean}>>().toBe<{a: string}>();
expectTypeOf<ConditionalPick<{[x: string]: unknown; a: string | number; b: boolean}, string, {strict: true}>>().toBe<never>();

// Loose mode matches a union member even when the other members do not
expectTypeOf<ConditionalPick<{a?: string; b: string}, undefined, {strict: false}>>().toBe<{a?: string}>();
expectTypeOf<ConditionalPick<{a: string | null; b: number}, string, {strict: false}>>().toBe<{a: string | null}>();
expectTypeOf<ConditionalPick<{a?: Date | null; b: string}, Date, {strict: false}>>().toBe<{a?: Date | null}>();
expectTypeOf<ConditionalPick<{a: never}, string, {strict: false}>>().toBe<never>();

// Loose mode distributes over top-level unions like the strict default
expectTypeOf<ConditionalPick<{a: string} | {b: string | number}, string, {strict: false}>>()
	.toBe<{a: string} | {b: string | number}>();
expectTypeOf<ConditionalPick<{a: string} | {b: number}, string, {strict: false}>>().toBe<{a: string} | {}>();
expectTypeOf<ConditionalPick<{a: string} | {b: number}, boolean, {strict: false}>>().toBe<never>();

// Loose mode reuses the array and index-signature normalization
expectTypeOf<ConditionalPick<readonly [string, number, string | boolean], string, {strict: false}>>()
	.toBe<{readonly 0: string; readonly 2: string | boolean}>();
expectTypeOf<ConditionalPick<[string, string?, string?], string | undefined, {strict: false}>>()
	.toBe<{0: string; 1?: string; 2?: string}>();
expectTypeOf<ConditionalPick<{[x: string]: string | number; a: string; b: number}, string, {strict: false}>>()
	.toBe<{[x: string]: string | number; a: string}>();
expectTypeOf<ConditionalPick<{[x: string]: unknown; a: string; b: number}, string, {strict: false}>>()
	.toBe<{a: string}>();

// Primitives and `any` keep their existing property view
expectTypeOf<ConditionalPick<string, number, {strict: false}>>().toBe<Pick<string, 'length'>>();
expectTypeOf<ConditionalPick<any, string, {strict: false}>>().toBe<Pick<any, PropertyKey>>();

function _readGenericConditionalPick<Options extends ConditionalKeysOptions>(value: ConditionalPick<{a: string; b: string | number}, string, Options>): string {
	// @ts-expect-error A generic option reads as the default strict mode, so `b` is not picked.
	expectTypeOf(value.b).toBe<never>();
	return value.a;
}

// Distributes over union types, so each member contributes the keys that match the condition
type ExampleUnion =
	| {kind: 'a'; aValue: string; shared: number}
	| {kind: 'b'; bValue: string; shared: number};

declare const unionConditionalPick: ConditionalPick<ExampleUnion, string>;
expectTypeOf(unionConditionalPick).toBe<{kind: 'a'; aValue: string} | {kind: 'b'; bValue: string}>();

// A member with no matching keys becomes `{}` rather than being dropped, like `ConditionalExcept` does for a member it empties. The result is only `never` when no member has a matching key.
declare const unionConditionalPickWithNoMatchInOneMember: ConditionalPick<{a: string} | {b: number}, string>;
expectTypeOf(unionConditionalPickWithNoMatchInOneMember).toBe<{a: string} | {}>();

declare const unionConditionalPickWithNoMatchInAnyMember: ConditionalPick<{a: string} | {b: number}, boolean>;
expectTypeOf(unionConditionalPickWithNoMatchInAnyMember).toBe<never>();

// A member that is not an object, like `undefined`, has no keys to pick, so it is dropped rather than becoming `{}`.
declare const nullableConditionalPick: ConditionalPick<{a: string; b: number} | undefined, string>;
expectTypeOf(nullableConditionalPick).toBe<{a: string}>();

// Declared keys are still picked when a non-matching index signature widens `keyof` (https://github.com/sindresorhus/type-fest/issues/1501)
declare const indexSignatureConditionalPick: ConditionalPick<{[x: string]: unknown; a: string; b: number}, string>;
expectTypeOf(indexSignatureConditionalPick).toBe<{a: string}>();

// A matching index signature must retain the required declared fields and their narrower types.
type IndexedUnknownPick = ConditionalPick<{[key: string]: unknown; readonly id: string; note?: string}, unknown>;
({id: 'request'}) satisfies IndexedUnknownPick;
({id: 'request', note: 'memo', dynamic: 1}) satisfies IndexedUnknownPick;
expectTypeOf<{}>().not.toBeAssignableTo<IndexedUnknownPick>();
expectTypeOf<{id: number}>().not.toBeAssignableTo<IndexedUnknownPick>();
declare const indexedUnknownPick: IndexedUnknownPick;
expectTypeOf(indexedUnknownPick.id).toBe<string>();
expectTypeOf(indexedUnknownPick.note).toBe<string | undefined>();

// Named fields keep their modifiers, and JSON-like dynamic entries remain unknown.
expectTypeOf(indexedUnknownPick['dynamic']).toBe<unknown>();
// @ts-expect-error A valid string still cannot replace the retained readonly field.
indexedUnknownPick.id = 'changed';
expectTypeOf<{id: string; note: undefined}>().not.toBeAssignableTo<IndexedUnknownPick>();

// Match declared values separately when a permissive signature also matches the condition.
declare const pickedFromAnyIndex: ConditionalPick<{[key: string]: any; name: string; count: number}, string>;
expectTypeOf(pickedFromAnyIndex.name).toBe<string>();
expectTypeOf(pickedFromAnyIndex['count']).toBe<any>();

// Numeric, pattern and symbol signatures preserve the narrower declared members they cover.
declare const pickedNumericIndex: ConditionalPick<{[key: number]: unknown; readonly 0: string; 1?: number}, unknown>;
expectTypeOf(pickedNumericIndex[0]).toBe<string>();
expectTypeOf(pickedNumericIndex[1]).toBe<number | undefined>();
declare const pickedPatternIndex: ConditionalPick<{[key: `data-${string}`]: unknown; readonly 'data-id': string; 'data-note'?: string}, unknown>;
expectTypeOf(pickedPatternIndex['data-id']).toBe<string>();
expectTypeOf(pickedPatternIndex['data-note']).toBe<string | undefined>();
declare const retainedSymbol: unique symbol;
declare const pickedSymbolIndex: ConditionalPick<{[key: symbol]: unknown; readonly [retainedSymbol]: string}, unknown>;
expectTypeOf(pickedSymbolIndex[retainedSymbol]).toBe<string>();

// Array selection remains an object of matching indices, without array methods.
expectTypeOf<ConditionalPick<readonly [string, number?], string>>().toBe<{readonly 0: string}>();
expectTypeOf<ConditionalPick<[string, number?, ...boolean[]], number | undefined>>().toBe<{1?: number}>();
expectTypeOf<ConditionalPick<string[], string>>().toBe<{[index: number]: string}>();
expectTypeOf<ConditionalPick<readonly boolean[], boolean>>().toBe<{readonly [index: number]: boolean}>();
expectTypeOf<ConditionalPick<[string, ...number[]], unknown>>().toBe<{[index: number]: string | number; 0: string}>();
expectTypeOf<'map'>().not.toBeAssignableTo<keyof ConditionalPick<string[], string>>();

// Primitive inputs retain the property object selected by Pick.
expectTypeOf<ConditionalPick<string, number>>().toBe<Pick<string, 'length'>>();
expectTypeOf<ConditionalPick<number, () => number>>().toBe<Pick<number, 'valueOf'>>();
expectTypeOf<ConditionalPick<any, string>>().toBe<Pick<any, PropertyKey>>();
expectTypeOf<ConditionalPick<never, unknown>>().toBe<never>();
expectTypeOf<ConditionalPick<unknown, unknown>>().toBe<never>();
expectTypeOf<ConditionalPick<{value: never; other: string}, never>>().toBe<{value: never}>();

function _readPickedId<Base extends {id: string}>(value: ConditionalPick<Base, unknown>): string {
	return value.id;
}

function _keepPickedObject<Condition>(value: ConditionalPick<{id: string; count: number}, Condition>): object {
	return value;
}

declare function pickStringFields<const Input>(input: Input): ConditionalPick<Input, string>;
const inferredStringFields = pickStringFields({id: 'request', count: 1});
expectTypeOf(inferredStringFields).toBe<{readonly id: 'request'}>();
declare function needsCount(value: {count: unknown}): void;
// @ts-expect-error A nonmatching declared field is absent from the inferred result.
needsCount(inferredStringFields);

// Retained discriminants narrow the corresponding declared payload beside an index signature.
type IndexedPickedEvent = ConditionalPick<
	| {[key: string]: unknown; kind: 'text'; text: string}
	| {[key: string]: unknown; kind: 'count'; count: number},
	unknown
>;

function readIndexedPickedValue(value: IndexedPickedEvent): string | number {
	if (value.kind === 'text') {
		expectTypeOf(value.text).toBe<string>();
		return value.text;
	}

	expectTypeOf(value.count).toBe<number>();
	return value.count;
}

expectTypeOf(readIndexedPickedValue({kind: 'text', text: 'ready'})).toBe<string | number>();
expectTypeOf<{kind: 'count'}>().not.toBeAssignableTo<IndexedPickedEvent>();

// A primitive with attached metadata keeps the selected property view rather than its primitive identity.
type MarkedPickedText = string & {readonly marker: true};
declare const markedPickedText: ConditionalPick<MarkedPickedText, unknown>;
expectTypeOf(markedPickedText.marker).toBe<true>();
expectTypeOf(markedPickedText.charAt(0)).toBe<string>();
expectTypeOf(markedPickedText).not.toBeAssignableTo<string>();
// @ts-expect-error A valid value cannot overwrite the retained readonly metadata.
markedPickedText.marker = true;

// Filtered results remain objects even before a generic input is known.
function _readGenericPickedResults<Base>(values: Array<ConditionalPick<Base, string>>): object[] {
	return values;
}

expectTypeOf<ConditionalPick<{readonly name: 'ready'; count: number} | {enabled: boolean}, string>>()
	.toBe<{readonly name: 'ready'} | {}>();
expectTypeOf<ConditionalPick<{readonly [key: string]: string | number; label: string; count: number}, string>>()
	.toBe<{label: string}>();

// A known matching property stays readable when a sibling's type is still generic.
function _readPickedKeyWithGenericSibling<Value>(result: ConditionalPick<{id: string; extra: Value}, string>): string {
	return result.id;
}
