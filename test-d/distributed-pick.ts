import {expectTypeOf} from 'nz';
import type {DistributedPick} from '../index.d.ts';

// When passing a non-union type, and
// picking keys that are present in the type.
// It behaves exactly like `Pick`.

type Example1 = {
	a: number;
	b: string;
};

type Actual1 = DistributedPick<Example1, 'a'>;
type Actual2 = DistributedPick<Example1, 'b'>;
type Actual3 = DistributedPick<Example1, 'a' | 'b'>;

type Expected1 = Pick<Example1, 'a'>;
type Expected2 = Pick<Example1, 'b'>;
type Expected3 = Pick<Example1, 'a' | 'b'>;

declare const expected1: Expected1;
declare const expected2: Expected2;
declare const expected3: Expected3;

expectTypeOf(expected1).toBe<Actual1>();
expectTypeOf(expected2).toBe<Actual2>();
expectTypeOf(expected3).toBe<Actual3>();

// When passing a non-union type, and
// picking keys that are NOT present in the type.
// It behaves exactly like `Pick`, by not letting you
// pick keys that are not present in the type.

type Example2 = {
	a: number;
	b: string;
};

// @ts-expect-error
type Actual4 = DistributedPick<Example2, 'c'>;

// When passing a union type, and
// picking keys that are present in some union members.
// It lets you pick keys that are present in some union members,
// and distributes over the union.

type A = {
	discriminant: 'A';
	foo: string;
	a: number;
};

type B = {
	discriminant: 'B';
	foo: string;
	bar: string;
	b: string;
};

type C = {
	discriminant: 'C';
	bar: string;
	c: boolean;
};

type Union = A | B | C;

type PickedUnion = DistributedPick<Union, 'discriminant' | 'a' | 'b' | 'c'>;

declare const pickedUnion: PickedUnion;

if (pickedUnion.discriminant === 'A') {
	expectTypeOf(pickedUnion).toBe<{discriminant: 'A'; a: number}>();
	// @ts-expect-error
	const _foo = pickedUnion.foo; // eslint-disable-line @typescript-eslint/no-unsafe-assignment
	// @ts-expect-error
	const _bar = pickedUnion.bar; // eslint-disable-line @typescript-eslint/no-unsafe-assignment
}

// Preserves property modifiers
declare const test1: DistributedPick<{readonly 'a': 1; 'b'?: 2; readonly 'c'?: 3}, 'a' | 'b' | 'c'>;
expectTypeOf(test1).toBe<{readonly 'a': 1; 'b'?: 2; readonly 'c'?: 3}>();

declare const test2: DistributedPick<{readonly 'a': 1; 'b'?: 2} | {readonly 'c'?: 3}, 'a' | 'b' | 'c'>;
expectTypeOf(test2).toBe<{readonly 'a': 1; 'b'?: 2} | {readonly 'c'?: 3}>();

// Works with index signatures
declare const test4: DistributedPick<{[k: string]: unknown; a?: number; b: string}, 'a' | 'b'>;
expectTypeOf(test4).toBe<{a?: number; b: string}>();

expectTypeOf<DistributedPick<any, 'value'>>().toBe<{value: any}>();
expectTypeOf<DistributedPick<never, 'value'>>().toBe<never>();
expectTypeOf<DistributedPick<unknown, never>>().toBe<{}>();

declare const selectedSymbol: unique symbol;
expectTypeOf<DistributedPick<{readonly [selectedSymbol]: number; extra: boolean}, typeof selectedSymbol>>().toBe<{readonly [selectedSymbol]: number}>();

// A numeric enum member selects its declared key, not the whole `number` index signature.
enum NumericField {
	Zero,
}

expectTypeOf<keyof DistributedPick<{[key: number]: string; [NumericField.Zero]?: string}, NumericField.Zero>>().toBe<NumericField.Zero>();

// An indeterminate key domain must not widen a finite selection or make it optional.
expectTypeOf<DistributedPick<Record<any, {id: number}>, 'entry'>>().toBe<{entry: {id: number}}>();
expectTypeOf<{}>().not.toBeAssignableTo<DistributedPick<Record<any, unknown>, 'entry'>>();

// Exclusive numeric and symbol keys remain attached to the correct discriminant.
type KeyedResponse = {kind: 'page'; readonly 0?: string; ignored: boolean} | {kind: 'token'; [selectedSymbol]: number; ignored: boolean};
type SelectedResponse = DistributedPick<KeyedResponse, 'kind' | 0 | typeof selectedSymbol>;
expectTypeOf<SelectedResponse>().toBe<{kind: 'page'; readonly 0?: string} | {kind: 'token'; [selectedSymbol]: number}>();
expectTypeOf<{kind: 'token'}>().not.toBeAssignableTo<SelectedResponse>();
expectTypeOf<{kind: 'page'; 0: undefined}>().not.toBeAssignableTo<SelectedResponse>();

declare function selectFields<Value, Key extends keyof Value>(value: Value, key: Key): DistributedPick<Value, Key>;
expectTypeOf(selectFields({readonlyValue: 'ready'} as const, 'readonlyValue')).toBe<{readonly readonlyValue: 'ready'}>();

// A numeric key and its canonical string spelling select the same field on each member.
type NumericSelection = {kind: 'string'; readonly '0'?: string; extra: true} | {kind: 'number'; 0?: number; extra: false};
expectTypeOf<DistributedPick<NumericSelection, 'kind' | '0'>>()
	.toBe<{kind: 'string'; readonly '0'?: string} | {kind: 'number'; 0?: number}>();
expectTypeOf<DistributedPick<NumericSelection, 'kind' | 0>>()
	.toBe<{kind: 'string'; readonly '0'?: string} | {kind: 'number'; 0?: number}>();
