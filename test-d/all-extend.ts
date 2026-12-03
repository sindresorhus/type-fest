import {expectTypeOf} from 'nz';
import type {AllExtend, AllExtendOptions} from '../source/all-extend.d.ts';
import type {FixedLengthArray} from '../source/fixed-length-array.d.ts';
import type {Tagged} from '../source/tagged.d.ts';
import type {TupleOf} from '../source/tuple-of.d.ts';
import type {UnknownArray} from '../source/unknown-array.d.ts';

// Tuple metadata must not widen the elements or erase their fixed positions.
expectTypeOf<AllExtend<readonly [1, 2] & {description: string}, number>>().toBe<true>();
expectTypeOf<AllExtend<readonly [1, 2?] & {description: string}, number>>().toBe<true>();
expectTypeOf<AllExtend<readonly [1, (2 | undefined)?] & {description: string}, number>>().toBe<boolean>();
expectTypeOf<AllExtend<readonly [1, ...number[], 2] & {description: string}, number>>().toBe<true>();
expectTypeOf<AllExtend<readonly [1, 'stop'] & {description: string}, number>>().toBe<false>();
expectTypeOf<AllExtend<readonly [1, never] & {description: string}, number>>().toBe<false>();
expectTypeOf<AllExtend<readonly [1, never] & {description: string}, number, {strictNever: false}>>().toBe<true>();

// A branded length still uses the original element inference.
type BrandedLength = readonly [...items: TupleOf<16, 1>, last: 2] & {readonly length: Tagged<17, 'count'>};
expectTypeOf<AllExtend<BrandedLength, number>>().toBe<false>();

// A numeric property alone does not give an array a fixed first element.
expectTypeOf<AllExtend<string[] & {readonly '15': string}, string>>().toBe<true>();

expectTypeOf<AllExtend<[], number>>().toBe<true>();
expectTypeOf<AllExtend<[1, 2, 3], number>>().toBe<true>();
expectTypeOf<AllExtend<[1, 2, 3], number | bigint>>().toBe<true>();
expectTypeOf<AllExtend<[true, false, true, false, boolean], boolean>>().toBe<true>();
expectTypeOf<AllExtend<[string, '1', '2', `${number}`], string>>().toBe<true>();
expectTypeOf<AllExtend<[1, 2, 3, ...number[]], number>>().toBe<true>();
expectTypeOf<AllExtend<[number, number, ...Array<1 | -1>], number>>().toBe<true>();
expectTypeOf<AllExtend<[...number[], number, string], number | string>>().toBe<true>();
expectTypeOf<AllExtend<['^', ...string[], '$'], string>>().toBe<true>();

expectTypeOf<AllExtend<[1, 2, '3'], number>>().toBe<false>();
expectTypeOf<AllExtend<['1', 2, 3], number>>().toBe<false>();
expectTypeOf<AllExtend<['1', '2', '3', 4, '5'], string>>().toBe<false>();
expectTypeOf<AllExtend<[1, 2, 3, ...string[]], number>>().toBe<false>();
expectTypeOf<AllExtend<[...bigint[], number, string], number | string>>().toBe<false>();
expectTypeOf<AllExtend<[1, 2, ...number[], '1', 3], number>>().toBe<false>();
expectTypeOf<AllExtend<[1, 2, ...string[], 3, 4], number>>().toBe<false>();

// Union type elements
expectTypeOf<boolean>().toBe<AllExtend<[string, string | number], string>>();
expectTypeOf<boolean>().toBe<AllExtend<[true, true, true, boolean], true>>();
expectTypeOf<boolean>().toBe<AllExtend<[false, false, boolean, false], false>>();
expectTypeOf<AllExtend<['1', '2', number | bigint, '3'], string>>().toBe<false>();
expectTypeOf<AllExtend<[1, 2, number | bigint, 3], number | bigint>>().toBe<true>();
expectTypeOf<boolean>().toBe<AllExtend<[1, 2, 3, ...Array<string | undefined>], string | number>>();
expectTypeOf<AllExtend<['foo', ...Array<string | undefined>, 'bar'], string | undefined>>().toBe<true>();

// Readonly arrays
expectTypeOf<AllExtend<readonly [], number>>().toBe<true>();
expectTypeOf<AllExtend<readonly [1, 2, 3], number>>().toBe<true>();
expectTypeOf<AllExtend<readonly [1, 2, '3'], number>>().toBe<false>();
expectTypeOf<AllExtend<readonly ['^', ...string[], '$'], string>>().toBe<true>();
expectTypeOf<AllExtend<readonly [number, ...readonly string[], number], string>>().toBe<false>();
expectTypeOf<AllExtend<readonly [...bigint[], number, string], number | string>>().toBe<false>();
expectTypeOf<AllExtend<readonly [...ReadonlyArray<string | undefined>, string, string], string | undefined>>().toBe<true>();

// Optional elements
// Optional absence does not add `undefined` to the declared element type.
// An explicit `undefined` still participates in the match and can make the result `boolean`.
expectTypeOf<AllExtend<[1?, 2?, 3?], number>>().toBe<true>();
expectTypeOf<boolean>().toBe<AllExtend<[1?, (2 | undefined)?], number>>();
expectTypeOf<AllExtend<[1?, 2?, 3?], number | undefined>>().toBe<true>();
expectTypeOf<AllExtend<[1, 2?, 3?, ...number[]], number>>().toBe<true>();
expectTypeOf<boolean>().toBe<AllExtend<[1, 2?, 3?, ...Array<number | undefined>], number>>();
expectTypeOf<AllExtend<[1?, 2?, 3?, ...string[]], number>>().toBe<false>();

// Known limitation: optional `never` is inferred as `undefined`; required `never` retains its strictNever policy.
expectTypeOf<AllExtend<[never?], never>>().toBe<false>();
expectTypeOf<AllExtend<[never?], number, {strictNever: false}>>().toBe<false>();
expectTypeOf<AllExtend<[undefined?], never>>().toBe<false>();
expectTypeOf<AllExtend<readonly [never?], undefined>>().toBe<true>();
expectTypeOf<AllExtend<[never], number, {strictNever: false}>>().toBe<true>();

// Labelled tuples
expectTypeOf<AllExtend<[x: string, y: string], string>>().toBe<true>();
expectTypeOf<AllExtend<[x?: string, y?: number], string>>().toBe<false>();
expectTypeOf<AllExtend<[x?: number, y?: number, ...rest: number[]], number>>().toBe<true>();
expectTypeOf<AllExtend<[...rest: number[], z: string], number>>().toBe<false>();

// Non-tuple arrays
expectTypeOf<AllExtend<string[], string>>().toBe<true>();
expectTypeOf<boolean>().toBe<AllExtend<Array<string | number>, number>>();
expectTypeOf<boolean>().toBe<AllExtend<ReadonlyArray<string | undefined>, string>>();
expectTypeOf<AllExtend<[...readonly boolean[]], string>>().toBe<false>();

// Unions
expectTypeOf<AllExtend<[1, 2, 3] | [4, 5, 6], number>>().toBe<true>(); // Both `true`
expectTypeOf<AllExtend<[1, 2, '3'] | [4, 5, '6'], number>>().toBe<false>(); // Both `false`
expectTypeOf<boolean>().toBe<AllExtend<[1, 2, 3] | ['1', '2', 3], number>>(); // One `true`, one `false`
expectTypeOf<boolean>().toBe<AllExtend<[true, true] | [true, boolean], true>>(); // One `true`, one `boolean`
expectTypeOf<boolean>().toBe<AllExtend<[true, false] | [true, boolean], true>>(); // One `false`, one `boolean`

expectTypeOf<AllExtend<[string, string, ...string[]] | [number, number, ...number[]], number | string>>().toBe<true>();
expectTypeOf<AllExtend<readonly [(number | bigint)?, ...string[]] | [0, 'a', 'b'] | [...ReadonlyArray<string | number>, 1], string>>().toBe<false>();
expectTypeOf<boolean>().toBe<AllExtend<string[] | [...ReadonlyArray<string | number>, string], string>>();
expectTypeOf<boolean>().toBe<AllExtend<readonly number[] | [...rest: number[], l1: number, l2: number] | [number?, string?, ...string[]], number>>();

// Boundary cases
expectTypeOf<AllExtend<[], any>>().toBe<true>();
expectTypeOf<AllExtend<[], never>>().toBe<true>();
expectTypeOf<AllExtend<[1, 2, '3', true, false, string[], never], any>>().toBe<true>();
expectTypeOf<AllExtend<[any, any], any>>().toBe<true>();
expectTypeOf<AllExtend<[never, never], any>>().toBe<true>();
expectTypeOf<AllExtend<[never, 1], any>>().toBe<true>();
expectTypeOf<AllExtend<[1, never], any>>().toBe<true>();
expectTypeOf<AllExtend<unknown[], any>>().toBe<true>();
expectTypeOf<AllExtend<[1, 2], never>>().toBe<false>();
expectTypeOf<AllExtend<[never, never], never>>().toBe<true>();
expectTypeOf<AllExtend<[never, never, number], never>>().toBe<false>();
expectTypeOf<AllExtend<[number, never, never], never>>().toBe<false>();
expectTypeOf<AllExtend<[never, number, never, any, never], never>>().toBe<false>();
expectTypeOf<boolean>().toBe<AllExtend<[never, any, never, any], never>>();
expectTypeOf<boolean>().toBe<AllExtend<[1, 2, any], number>>();
expectTypeOf<AllExtend<[1, 2, never], number>>().toBe<false>();
expectTypeOf<AllExtend<[1, 2, ...never[]], number>>().toBe<false>();

expectTypeOf<boolean>().toBe<AllExtend<[1, 2, ...any[]], number>>();
expectTypeOf<boolean>().toBe<AllExtend<[...any[], 1, 2], number>>();
expectTypeOf<boolean>().toBe<AllExtend<['a', 'b', ...any[], Uppercase<string>, `${number}`], string>>();
expectTypeOf<AllExtend<[1, 2, ...string[]], any>>().toBe<true>();
expectTypeOf<AllExtend<[...number[], never, never], any>>().toBe<true>();
expectTypeOf<AllExtend<['a', 'b', ...any[], 1, 2], any>>().toBe<true>();
expectTypeOf<AllExtend<[never, ...never[], never], any>>().toBe<true>();
expectTypeOf<AllExtend<[never, never, ...number[]], never>>().toBe<false>();
expectTypeOf<AllExtend<[never, ...never[], never], never>>().toBe<true>();
expectTypeOf<AllExtend<[...never[], never, string], never>>().toBe<false>();
expectTypeOf<boolean>().toBe<AllExtend<[never, ...any[], never], never>>();

// === strictNever: false ===
type NonStrictNeverAllExtend<TArray extends UnknownArray, Type> = AllExtend<TArray, Type, {strictNever: false}>;

expectTypeOf<NonStrictNeverAllExtend<[1, 2, never], number>>().toBe<true>();
expectTypeOf<NonStrictNeverAllExtend<[1, 2, ...never[]], number>>().toBe<true>();
expectTypeOf<NonStrictNeverAllExtend<[...never[], 'a', 'b'], string>>().toBe<true>();
expectTypeOf<NonStrictNeverAllExtend<[never, never], never>>().toBe<true>();
expectTypeOf<NonStrictNeverAllExtend<[never, ...never[], never], any>>().toBe<true>();
expectTypeOf<NonStrictNeverAllExtend<[1, 2, never, ...never[]], any>>().toBe<true>();
expectTypeOf<NonStrictNeverAllExtend<[never, number], never>>().toBe<false>();
expectTypeOf<boolean>().toBe<NonStrictNeverAllExtend<[never, any, never, any], never>>();

expectTypeOf<AllExtend<any, never>>().toBe<false>();
expectTypeOf<AllExtend<never, any>>().toBe<false>();
expectTypeOf<AllExtend<any, number>>().toBe<false>();
expectTypeOf<AllExtend<[unknown], unknown>>().toBe<true>();
expectTypeOf<AllExtend<[unknown], number>>().toBe<false>();
expectTypeOf<AllExtend<[any], unknown>>().toBe<true>();
expectTypeOf<AllExtend<[never], unknown>>().toBe<false>();

// Recursion depth at which the previous non-tail-recursive implementation started to fail.
// Check the same width for a fixed tuple and a suffix after a rest element.
type TwoHundredZeroes = TupleOf<200, '0'>;
expectTypeOf<AllExtend<TwoHundredZeroes, string>>().toBe<true>();

// Elements that follow a rest element are collapsed by a separate branch.
expectTypeOf<AllExtend<[...number[], ...TwoHundredZeroes], string | number>>().toBe<true>();

// A late mismatch decides the result even when the rest element is a possible match.
type WideSuffix = readonly [...Array<number | string>, ...TupleOf<650, string>, 1];
expectTypeOf<AllExtend<WideSuffix, string>>().toBe<false>();
expectTypeOf<AllExtend<WideSuffix, string | number>>().toBe<true>();

// The first element decides this query without traversing the remaining 1,200 elements.
type LongUndecidedTail = [...TupleOf<600, 1>, ...TupleOf<600, 1>];
expectTypeOf<AllExtend<[0, ...LongUndecidedTail], 1>>().toBe<false>();

// The unconsumed rest still participates in strict-never matching.
expectTypeOf<AllExtend<readonly [unknown, ...never[]], unknown>>().toBe<false>();
expectTypeOf<AllExtend<readonly [(number | undefined)?], number>>().toBe<boolean>();

function _genericAllResult<Values extends UnknownArray, Target, Options extends AllExtendOptions>(result: AllExtend<Values, Target, Options>): boolean {
	return result;
}

declare function numericList<const Values extends UnknownArray>(values: Values & (AllExtend<Values, number> extends true ? unknown : never)): Values;
// Binding the call to a variable drops the contextual type, which earlier versions used to widen the `const` tuple to mutable.
const numericValues = numericList([1, 2, 3]);
expectTypeOf(numericValues).toBe<readonly [1, 2, 3]>();
const noNumericValues = numericList([]);
expectTypeOf(noNumericValues).toBe<readonly []>();
// @ts-expect-error Every element must be numeric.
numericList([1, '2']);

// A late mismatch still decides the result when the required prefix all matches.
expectTypeOf<AllExtend<[...TwoHundredZeroes, 1], string>>().toBe<false>();
expectTypeOf<AllExtend<readonly [1, (2 | undefined)?, ...number[]], number>>().toBe<boolean>();
expectTypeOf<AllExtend<readonly [...number[], 1, 'bad'], number>>().toBe<false>();
const readonlyNumbers = [1, 2] as const;
expectTypeOf(numericList(readonlyNumbers)).toBe<typeof readonlyNumbers>();
// @ts-expect-error The input must be an array or tuple.
type UnknownAll = AllExtend<unknown, number>;

// Definite union-element matches must not consume a recursion frame for every union member.
expectTypeOf<AllExtend<TupleOf<200, 1 | 2>, number>>().toBe<true>();

// Normalizing a match must retain its original generic constraint.
function _nonNumericAll<Value extends string>(value: AllExtend<[Value], number>): false {
	return value;
}

expectTypeOf<AllExtend<Readonly<TupleOf<500, 1 | 2>>, number>>().toBe<true>();
expectTypeOf<AllExtend<Readonly<TupleOf<998, 1>>, number>>().toBe<true>();
expectTypeOf<AllExtend<readonly [...TupleOf<200, 1 | 2>, 3 | 'stop'], number>>().toBe<boolean>();
expectTypeOf<AllExtend<[...TupleOf<200, 1 | 2>, 3 | 'stop', 'stop'], number>>().toBe<false>();

// Hundreds of possible mismatches remain uncertain until a definite mismatch.
type PartlyMatching = Readonly<TupleOf<800, number | string>>;
expectTypeOf<AllExtend<PartlyMatching, number>>().toBe<boolean>();
expectTypeOf<AllExtend<readonly [...PartlyMatching, 'stop'], number>>().toBe<false>();
expectTypeOf<AllExtend<readonly [...PartlyMatching, never], number, {strictNever: false}>>().toBe<boolean>();
expectTypeOf<AllExtend<[...TupleOf<16, 1>, 'stop', 1], number>>().toBe<false>();

// A known strict mode remains constructible while its options are generic.
function _strictNeverAllOptions<Options extends {strictNever: true}>(): AllExtend<[never], number, Options> {
	return false;
}

// Optional settings and sentinel option objects keep their defaults.
expectTypeOf<AllExtend<[never], number, {strictNever?: boolean}>>().toBe<false>();
expectTypeOf<AllExtend<[never], number, any>>().toBe<false>();
expectTypeOf<AllExtend<[never], number, never>>().toBe<false>();

// A definite match can be constructed while unrelated options remain generic.
function _constructKnownAllMatch<Options extends AllExtendOptions>(): AllExtend<[1], number, Options> {
	return true;
}

// A definite result can be read through a conditional type while the options are generic.
type DefiniteAllMatch<Options extends AllExtendOptions> = AllExtend<[1, 2], number, Options> extends true ? 'yes' : 'no';
function _readDefiniteAllMatch<Options extends AllExtendOptions>(value: DefiniteAllMatch<Options>): 'yes' {
	return value;
}

// An unresolved element may match, so the result cannot be assumed to be false.
function _readGenericMatch<Value extends boolean>(value: AllExtend<[Value], true>): false {
	// @ts-expect-error Instantiating Value as true makes this result true.
	return value;
}

// A generic target can still include the element being tested.
function _readGenericTarget<Target extends string>(value: AllExtend<['ready'], Target>): false {
	// @ts-expect-error Target can be instantiated as 'ready'.
	return value;
}

// Object constraints must retain the possibility of a structural match.
function _readGenericObject<Value extends {id: number}>(value: AllExtend<readonly [Value], {id: number}>): false {
	// @ts-expect-error A matching object makes this result true.
	return value;
}

function readGenericResult<Value extends boolean>(value: AllExtend<[Value], true>): boolean {
	return value;
}

expectTypeOf(readGenericResult<true>(true)).toBe<boolean>();
expectTypeOf(readGenericResult<false>(false)).toBe<boolean>();
// @ts-expect-error A matching element cannot produce false.
readGenericResult<true>(false);
// @ts-expect-error A non-matching element cannot produce true.
readGenericResult<false>(true);

// A definite mismatch decides the result even when another element is uncertain.
expectTypeOf<AllExtend<readonly [any, 'stop'], number>>().toBe<false>();
expectTypeOf<AllExtend<readonly [1 | 'stop', never], number>>().toBe<false>();
expectTypeOf<AllExtend<readonly [1 | 'stop', never], number, {strictNever: false}>>().toBe<boolean>();

// Structural matches need not have identical property modifiers or additional fields.
expectTypeOf<AllExtend<readonly [{readonly id: 1}, {id: 2; extra: true}], {id: number}>>().toBe<true>();
expectTypeOf<AllExtend<readonly [{id: 1} | {error: Error}], {id: number}>>().toBe<boolean>();

// Consumer constraints reject a partially matching element, while retaining valid literal unions.
const numericAlternatives = numericList([1, 2 as 2 | 3]);
expectTypeOf(numericAlternatives).toBe<readonly [1, 2 | 3]>();
// @ts-expect-error A possible non-numeric value is insufficient for an all-numeric constraint.
numericList([1, 2 as number | string]);

function _constructKnownFailure<Value>(): AllExtend<readonly ['stop', Value], number> {
	return false;
}

// A definite mismatch after a wide block still decides the result.
type RequiredNumericRun = readonly [...TupleOf<1050, 1>];
expectTypeOf<AllExtend<RequiredNumericRun, number>>().toBe<true>();
expectTypeOf<AllExtend<readonly [number | 'bad', ...RequiredNumericRun, 'bad'], number>>().toBe<false>();
expectTypeOf<AllExtend<readonly [number | 'bad', ...RequiredNumericRun], number>>().toBe<boolean>();

// Inspect the declared positions of a fixed-length array.
expectTypeOf<AllExtend<FixedLengthArray<'name', 2>, string>>().toBe<true>();
expectTypeOf<AllExtend<FixedLengthArray<'name', 2>, number>>().toBe<false>();
