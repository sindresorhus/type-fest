import {expectTypeOf} from 'nz';
import type {FixedLengthArray, ArraySlice, ArraySplice, LiteralUnion, NegativeInfinity, Opaque, PositiveInfinity, Tagged, TupleOf} from '../index.d.ts';

// Test fixed array
type TestTuple = ['a', 'b', 'c', 'd'];

declare const tuple0: ArraySplice<TestTuple, 2, 1>;
expectTypeOf(tuple0).toBe<['a', 'b', 'd']>();

declare const tuple1: ArraySplice<TestTuple, 2, 1, ['e', 'f']>;
expectTypeOf(tuple1).toBe<['a', 'b', 'e', 'f', 'd']>();

declare const tuple2: ArraySplice<TestTuple, 2, 0, ['e', 'f']>;
expectTypeOf(tuple2).toBe<['a', 'b', 'e', 'f', 'c', 'd']>();

declare const tuple3: ArraySplice<TestTuple, 0, 1>;
expectTypeOf(tuple3).toBe<['b', 'c', 'd']>();

declare const tuple4: ArraySplice<TestTuple, 0, 1, ['e', 'f']>;
expectTypeOf(tuple4).toBe<['e', 'f', 'b', 'c', 'd']>();

// Test variable array
type TestArray = ['a', 'b', 'c', 'd', ...number[]];

declare const array0: ArraySplice<TestArray, 2, 1>;
expectTypeOf(array0).toBe<['a', 'b', 'd', ...number[]]>();

declare const array1: ArraySplice<TestArray, 2, 1, ['e', 'f']>;
expectTypeOf(array1).toBe<['a', 'b', 'e', 'f', 'd', ...number[]]>();

declare const array2: ArraySplice<TestArray, 6, 0, ['e', 'f']>;
expectTypeOf(array2).toBe<['a', 'b', 'c', 'd', number, number, 'e', 'f', ...number[]]>();

// `splice` clamps an index or delete count past the end of the array, so it must not collapse to `never`.
declare const outOfRangeDeleteCount: ArraySplice<[1, 2, 3], 0, 4>;
expectTypeOf(outOfRangeDeleteCount).toBe<[]>();

declare const outOfRangeStart: ArraySplice<[1, 2, 3], 4, 0>;
expectTypeOf(outOfRangeStart).toBe<[1, 2, 3]>();

declare const bothOutOfRange: ArraySplice<[1, 2, 3], 4, 2>;
expectTypeOf(bothOutOfRange).toBe<[1, 2, 3]>();

declare const startInRangeDeleteCountNot: ArraySplice<[1, 2, 3], 1, 5>;
expectTypeOf(startInRangeDeleteCountNot).toBe<[1]>();

declare const exactLengthDeleteCount: ArraySplice<[1, 2, 3], 0, 3>;
expectTypeOf(exactLengthDeleteCount).toBe<[]>();

declare const insertAtEnd: ArraySplice<[1, 2, 3], 3, 0, [4]>;
expectTypeOf(insertAtEnd).toBe<[1, 2, 3, 4]>();

// A negative start counts backwards from the end of the array, like `splice()` does.
declare const negativeStartLast: ArraySplice<['a', 'b', 'c', 'd'], -1, 1>;
expectTypeOf(negativeStartLast).toBe<['a', 'b', 'c']>();

declare const negativeStartSecond: ArraySplice<['a', 'b', 'c', 'd'], -2, 1>;
expectTypeOf(negativeStartSecond).toBe<['a', 'b', 'd']>();

declare const negativeStartExactLength: ArraySplice<['a', 'b', 'c', 'd'], -4, 1>;
expectTypeOf(negativeStartExactLength).toBe<['b', 'c', 'd']>();

declare const negativeStartFromReadonlyTuple: ArraySplice<readonly ['a', 'b', 'c'], -1, 1>;
expectTypeOf(negativeStartFromReadonlyTuple).toBe<readonly ['a', 'b']>();

declare const negativeStartInsert: ArraySplice<['a', 'b', 'c', 'd'], -1, 0, ['x']>;
expectTypeOf(negativeStartInsert).toBe<['a', 'b', 'c', 'x', 'd']>();

// A start before the beginning of the array is clamped to `0`.
declare const negativeStartOutOfRange: ArraySplice<['a', 'b', 'c', 'd'], -10, 1>;
expectTypeOf(negativeStartOutOfRange).toBe<['b', 'c', 'd']>();

// The end of a variable length array is not statically known, so only the element types survive.
declare const negativeStartVariableArray: ArraySplice<['a', 'b', 'c', 'd', ...number[]], -1, 1>;
expectTypeOf(negativeStartVariableArray).toBe<Array<'a' | 'b' | 'c' | 'd' | number>>();

// A tuple with optional elements has no single length, so it must be peeled element by element rather than matched against a fixed-length pattern.
declare const optionalHead: ArraySplice<[string?, number?], 0, 1, [unknown]>;
expectTypeOf(optionalHead).toBe<[unknown, number?]>();

declare const optionalHeadKept: ArraySplice<[string?, number?], 0, 0, [unknown]>;
expectTypeOf(optionalHeadKept).toBe<[unknown, string?, number?]>();

// An inserted element becomes required even when the element it replaces was optional, because the inserted value is always present.
declare const replaceOptional: ArraySplice<[1, 2?], 1, 1, [unknown]>;
expectTypeOf(replaceOptional).toBe<[1, unknown]>();

// A start index that is a union splits the tuple at each member, and each half of the pair has to stay with its own tail. Inferring the two halves independently paired them across, so a four element tuple could come out as six elements long.
declare const unionStartInsert: ArraySplice<[1, 2, 3, 4], 1 | 2, 0, ['x']>;
expectTypeOf(unionStartInsert).toBe<[1, 'x', 2, 3, 4] | [1, 2, 'x', 3, 4]>();

declare const unionStartDelete: ArraySplice<[1, 2, 3], 0 | 2, 1>;
expectTypeOf(unionStartDelete).toBe<[2, 3] | [1, 2]>();

// The same pairing hazard applies when the array itself is a union, so each member must be spliced against its own halves. Inferring the halves independently produced tuples such as `[1, 'c']`, which mix an element from one member with the rest of the other.
declare const unionArrayDelete: ArraySplice<[1, 2, 3] | ['a', 'b', 'c'], 1, 1>;
expectTypeOf(unionArrayDelete).toBe<[1, 3] | ['a', 'c']>();

declare const unionArrayInsert: ArraySplice<[1, 2, 3] | ['a', 'b', 'c'], 1, 0, ['x']>;
expectTypeOf(unionArrayInsert).toBe<[1, 'x', 2, 3] | ['a', 'x', 'b', 'c']>();

declare const unionArrayNegativeStart: ArraySplice<[1, 2, 3] | ['a', 'b', 'c'], -1, 0, ['x']>;
expectTypeOf(unionArrayNegativeStart).toBe<[1, 2, 'x', 3] | ['a', 'b', 'x', 'c']>();

declare const unionArrayWithVariableLength: ArraySplice<[1, 2, 3] | [1, ...string[]], 1, 1>;
expectTypeOf(unionArrayWithVariableLength).toBe<[1, 3] | [1, ...string[]]>();

// A negative start is measured from the end of one specific member, so the members have to be distributed over before the start is resolved. Resolving it against the whole union mixes up the members' lengths, and each resolved start is then applied to every member, which produced tuples such as `[2, 3, 4]` and `["a"]` that no `splice` call can produce.
declare const unionArrayNegativeStartDifferentLengths: ArraySplice<[1, 2, 3, 4] | ['a'], -1, 1>;
expectTypeOf(unionArrayNegativeStartDifferentLengths).toBe<[1, 2, 3] | []>();

declare const unionArrayNegativeStartInsert: ArraySplice<[1, 2, 3, 4] | ['a'], -1, 0, ['x']>;
expectTypeOf(unionArrayNegativeStartInsert).toBe<[1, 2, 3, 'x', 4] | ['x', 'a']>();

declare const unionArrayNegativeStartDistance: ArraySplice<[1, 2, 3, 4, 5] | ['a'], -2, 1>;
expectTypeOf(unionArrayNegativeStartDistance).toBe<[1, 2, 3, 5] | []>();

declare const unionArrayNegativeStartReadonly: ArraySplice<[1, 2] | [3, 4, 5], -1, 1>;
expectTypeOf(unionArrayNegativeStartReadonly).toBe<[1] | [3, 4]>();

// A `readonly` input keeps its `readonly` modifier, whichever branch produced the result.
declare const readonlyTupleDelete: ArraySplice<readonly [1, 2, 3], 1, 1>;
expectTypeOf(readonlyTupleDelete).toBe<readonly [1, 3]>();

declare const readonlyTupleInsert: ArraySplice<readonly [1, 2, 3], 1, 0, ['x']>;
expectTypeOf(readonlyTupleInsert).toBe<readonly [1, 'x', 2, 3]>();

declare const readonlyTupleNegativeStart: ArraySplice<readonly [1, 2, 3], -1, 1>;
expectTypeOf(readonlyTupleNegativeStart).toBe<readonly [1, 2]>();

declare const readonlyArrayWithStaticPart: ArraySplice<readonly string[], 1, 1>;
expectTypeOf(readonlyArrayWithStaticPart).toBe<readonly [string, ...string[]]>();

declare const readonlyArray: ArraySplice<readonly string[], 0, 1, [number]>;
expectTypeOf(readonlyArray).toBe<readonly [number, ...string[]]>();

declare const readonlyUnion: ArraySplice<readonly [1, 2, 3] | [4, 5, 6], 1, 1>;
expectTypeOf(readonlyUnion).toBe<readonly [1, 3] | [4, 6]>();

// A start index inside a rest element is resolved by materialising that many rest elements, so the result claims a minimum length the input never promised: `[string, ...Array<number>]` can be `[string]`, and `splice(3, 1)` on that is a no-op, but the result demands three elements. The existing cases for a rest in the middle pin the same materialisation, because the alternative would drop the fixed elements after the rest, so the claim is deliberate and is stated rather than changed. See the note in the docs.
declare const variadicDelete: ArraySplice<[string, ...number[]], 3, 1>;
expectTypeOf(variadicDelete).toBe<[string, number, number, ...number[]]>();

declare const variadicDeletePastTheRest: ArraySplice<[string, ...number[]], 6, 1>;
expectTypeOf(variadicDeletePastTheRest).toBe<[string, number, number, number, number, number, ...number[]]>();

declare const variadicWithAFixedPart: ArraySplice<[string, number, ...number[]], 3, 1>;
expectTypeOf(variadicWithAFixedPart).toBe<[string, number, number, ...number[]]>();

declare const variadicAtTheStartOfTheRest: ArraySplice<[string, number, ...number[]], 2, 1>;
expectTypeOf(variadicAtTheStartOfTheRest).toBe<[string, number, ...number[]]>();

// A start index that is inside the declared part still removes that element.
declare const variadicInsideTheFixedPart: ArraySplice<[string, number, ...number[]], 0, 1>;
expectTypeOf(variadicInsideTheFixedPart).toBe<[number, ...number[]]>();

// Inserting into the rest keeps the rest, and the position is the one the index names.
declare const variadicInsert: ArraySplice<[string, ...number[]], 2, 0, [true]>;
expectTypeOf(variadicInsert).toBe<[string, number, true, ...number[]]>();

// A tuple with optional elements has no single length, so a start index at or past the optional element is resolved against the longest length and the optional element is promoted to a required one that carries `| undefined`, which is what TypeScript's own tuple spread does with it. `splice()` on `[1]` gives `[1, 9]` and on `[1, 2]` gives `[1, 2, 9]`. A start index before the optional element is unaffected, because the optional element stays last.
declare const optionalElementAtTheStartIndex: ArraySplice<[1, 2?], 2, 0, [9]>;
expectTypeOf(optionalElementAtTheStartIndex).toBe<[1, 2 | undefined, 9]>();

declare const optionalElementAfterTheStartIndex: ArraySplice<[1, 2?], 1, 0, [9]>;
expectTypeOf(optionalElementAfterTheStartIndex).toBe<[1, 9, 2?]>();

// A start index that mixes negative and positive members must be distributed before the sign is asked, or the union's `boolean` sign answer takes the positive path wholesale and the negative member is applied as a plain index.
declare const mixedSignUnionDelete: ArraySplice<[1, 2, 3], -1 | 1, 1>;
expectTypeOf(mixedSignUnionDelete).toBe<[1, 2] | [1, 3]>();

declare const mixedSignUnionInsert: ArraySplice<[1, 2, 3], -1 | 1, 0, [9]>;
expectTypeOf(mixedSignUnionInsert).toBe<[1, 2, 9, 3] | [1, 9, 2, 3]>();

// A negative start counts from the end, which a start clamped to `0` would not give.
expectTypeOf<ArraySplice<['a', 'b', 'c', 'd'], -3, 1>>().toBe<['a', 'c', 'd']>();

// The clamp to the length comes before the index is built, so a huge or infinite index works.
expectTypeOf<ArraySplice<[1, 2, 3], 0, PositiveInfinity>>().toBe<[]>();
expectTypeOf<ArraySplice<[1, 2, 3], PositiveInfinity, 0, ['x']>>().toBe<[1, 2, 3, 'x']>();

// An index of `1e21` or more is printed in exponential notation, and is still clamped like any other index past the end.
declare const exponentStart: ArraySplice<[1, 2, 3], 1e21, 1>;
expectTypeOf(exponentStart).toBe<[1, 2, 3]>();

declare const exponentDeleteCount: ArraySplice<[1, 2, 3], 1, 1e21>;
expectTypeOf(exponentDeleteCount).toBe<[1]>();

declare const negativeExponentStart: ArraySplice<[1, 2, 3], -1e21, 1>;
expectTypeOf(negativeExponentStart).toBe<[2, 3]>();

// A negative delete count removes nothing.
expectTypeOf<ArraySplice<[1, 2, 3], 1, -1>>().toBe<[1, 2, 3]>();

// A non-literal index can be any value, so only the element types are known.
expectTypeOf<ArraySplice<[1, 2, 3], number, 1>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySplice<readonly [1, 2, 3], number, 1>>().toBe<ReadonlyArray<1 | 2 | 3>>();

// A union of deletion counts preserves each possible remaining suffix.
expectTypeOf<ArraySplice<[1, 2, 3, 4], 1, 1 | 2>>().toBe<[1, 3, 4] | [1, 4]>();
expectTypeOf<ArraySplice<[1, 2, 3, 4], 1, -1 | 1>>().toBe<[1, 2, 3, 4] | [1, 3, 4]>();

// An infinite index is after the entire array, including an unknown-length rest element.
expectTypeOf<ArraySplice<[1, ...string[]], PositiveInfinity, 0, [2]>>().toBe<[1, ...string[], 2]>();
expectTypeOf<ArraySplice<[1, ...string[]], 0, PositiveInfinity>>().toBe<[]>();
expectTypeOf<ArraySplice<string[], 0, PositiveInfinity>>().toBe<[]>();
expectTypeOf<ArraySplice<string[], PositiveInfinity, PositiveInfinity, [1]>>().toBe<[...string[], 1]>();
expectTypeOf<ArraySplice<[1, ...string[], 2], PositiveInfinity, 1, [3]>>().toBe<[1, ...string[], 2, 3]>();
expectTypeOf<ArraySplice<readonly [...number[], 1, 2], PositiveInfinity, 0, [3]>>().toBe<readonly [...number[], 1, 2, 3]>();
expectTypeOf<ArraySplice<readonly string[], 0, PositiveInfinity, [2]>>().toBe<readonly [2]>();
expectTypeOf<ArraySplice<[1, 2, ...string[]], 1, PositiveInfinity, [3]>>().toBe<[1, 3]>();
expectTypeOf<ArraySplice<readonly [1, 2?, ...string[]], 0, PositiveInfinity>>().toBe<readonly []>();
expectTypeOf<ArraySplice<string[], PositiveInfinity, 0>>().toBe<string[]>();
expectTypeOf<ArraySplice<[], PositiveInfinity, PositiveInfinity, [1]>>().toBe<[1]>();

// Infinity also distributes as one member of an index or deletion-count union.
expectTypeOf<ArraySplice<[1, ...string[]], 0 | PositiveInfinity, 0, [2]>>().toBe<[2, 1, ...string[]] | [1, ...string[], 2]>();
expectTypeOf<ArraySplice<[1, ...string[]], 0, 0 | PositiveInfinity>>().toBe<[1, ...string[]] | []>();
expectTypeOf<ArraySplice<unknown[], PositiveInfinity, 0, [1]>>().toBe<[...unknown[], 1]>();
expectTypeOf<ArraySplice<unknown[], 0, PositiveInfinity>>().toBe<[]>();
expectTypeOf<ArraySplice<any[], 0, PositiveInfinity>>().toBe<[]>();
expectTypeOf<ArraySplice<never[], 0, PositiveInfinity>>().toBe<[]>();
expectTypeOf<ArraySplice<never, PositiveInfinity, PositiveInfinity>>().toBe<never>();

// Constant enum offsets and delete counts keep the same precise tuple result as their numeric values.
enum SplicePosition {
	BeforeEnd = -1,
	BeforeStart = -4,
	Start = 0,
	Middle = 1,
	End = 2,
	PastEnd = 4,
}
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.Middle, SplicePosition.Middle>>().toBe<[1, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.Middle, 1>>().toBe<[1, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, SplicePosition.Middle>>().toBe<[1, 3]>();

declare enum RuntimeSplicePosition {
	Value,
}
expectTypeOf<ArraySplice<readonly [1, 2, 3], SplicePosition.BeforeEnd, SplicePosition.Middle>>().toBe<readonly [1, 2]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.Start, SplicePosition.Middle>>().toBe<[2, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.BeforeStart, SplicePosition.Middle>>().toBe<[2, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.PastEnd, SplicePosition.Middle, [9]>>().toBe<[1, 2, 3, 9]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.Middle, SplicePosition.PastEnd>>().toBe<[1]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.Middle, SplicePosition.Start, [9]>>().toBe<[1, 9, 2, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.Middle, SplicePosition.BeforeEnd>>().toBe<[1, 2, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], SplicePosition.BeforeEnd | SplicePosition.Middle, 1>>().toBe<[1, 2] | [1, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, SplicePosition.Start | SplicePosition.Middle>>().toBe<[1, 2, 3] | [1, 3]>();
expectTypeOf<ArraySplice<[1, 2?, 3?], SplicePosition.Middle, SplicePosition.Middle>>().toBe<[1, 3?]>();
expectTypeOf<ArraySplice<[1, 2, ...string[]], SplicePosition.Middle, SplicePosition.Middle>>().toBe<[1, ...string[]]>();
expectTypeOf<ArraySplice<[1, 2, 3] | readonly ['a', 'b'], SplicePosition.Middle, SplicePosition.Middle>>().toBe<[1, 3] | readonly ['a']>();
expectTypeOf<ArraySplice<[1, 2, 3], RuntimeSplicePosition.Value, 1>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, RuntimeSplicePosition.Value>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySplice<readonly [1, 2, 3], number, SplicePosition.Middle>>().toBe<ReadonlyArray<1 | 2 | 3>>();
expectTypeOf<ArraySplice<[undefined, any, never, unknown], SplicePosition.Middle, SplicePosition.End>>().toBe<[undefined, unknown]>();
expectTypeOf<ArraySplice<never, SplicePosition.Middle, SplicePosition.Middle>>().toBe<never>();
// @ts-expect-error
expectTypeOf<ArraySplice<[1, 2, 3], unknown, SplicePosition.Middle>>();

// A variadic slice with an omitted end delegates its enum offset to `ArraySplice`.
expectTypeOf<ArraySlice<[1, 2, ...string[]], SplicePosition.Middle>>().toBe<[2, ...string[]]>();
expectTypeOf<ArraySlice<readonly [1, 2, ...string[]], SplicePosition.Middle>>().toBe<readonly [2, ...string[]]>();

// Numeric brands describe the index or count, not the elements of the resulting tuple.
expectTypeOf<ArraySplice<[1, 2?, 3?], 1, Tagged<1, 'Count'>>>().toBe<[1, 3?]>();
expectTypeOf<ArraySplice<[1, 2, 3], Tagged<number, 'Start'>, 1>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, Tagged<number, 'Count'>>>().toBe<Array<1 | 2 | 3>>();

expectTypeOf<ArraySplice<readonly [1, 2?, 3?], Tagged<1, 'Start'>, Tagged<1, 'Count'>>>().toBe<readonly [1, 3?]>();
expectTypeOf<ArraySplice<[1?, 2?, 3?], 0, Opaque<1, 'Count'>>>().toBe<[2?, 3?]>();
expectTypeOf<ArraySplice<[1, 2, 3], Opaque<-1, 'Start'>, Tagged<1, 'Count'>>>().toBe<[1, 2]>();
expectTypeOf<ArraySplice<[1, 2, 3], Tagged<-20, 'Start'>, Tagged<1, 'Count'>>>().toBe<[2, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], Tagged<20, 'Start'>, 1, ['x']>>().toBe<[1, 2, 3, 'x']>();
expectTypeOf<ArraySplice<[1, 2, 3], Tagged<1, 'Start'>, Opaque<20, 'Count'>>>().toBe<[1]>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, Tagged<0, 'Count'>, ['x']>>().toBe<[1, 'x', 2, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, Tagged<-1, 'Count'>, ['x']>>().toBe<[1, 'x', 2, 3]>();
expectTypeOf<ArraySplice<[1, 2?, 3?], 1, Tagged<0 | 1, 'Count'>>>().toBe<[1, 2?, 3?] | [1, 3?]>();
expectTypeOf<ArraySplice<[1, 2, 3], Tagged<-1 | 1, 'Start'>, 1>>().toBe<[1, 2] | [1, 3]>();
expectTypeOf<ArraySplice<[1, 2, 3], Tagged<Tagged<1, 'Start'>, 'Validated'>, 1>>().toBe<[1, 3]>();
expectTypeOf<ArraySplice<[1, 2?, 3?], 1, 1 & {readonly __brand: unique symbol}>>().toBe<[1, 3?]>();
expectTypeOf<ArraySplice<[1, ...string[]], Tagged<1, 'Start'>, Tagged<PositiveInfinity, 'Count'>>>().toBe<[1]>();
expectTypeOf<ArraySplice<[1, ...string[]], Tagged<PositiveInfinity, 'Start'>, 0, [2]>>().toBe<[1, ...string[], 2]>();
expectTypeOf<ArraySplice<[1, 2, 3], Tagged<SplicePosition.Middle, 'Start'>, Opaque<SplicePosition.Middle, 'Count'>>>().toBe<[1, 3]>();
expectTypeOf<ArraySplice<readonly [1, 2, 3], Opaque<number, 'Start'>, 1, ['x']>>().toBe<ReadonlyArray<1 | 2 | 3 | 'x'>>();
expectTypeOf<ArraySplice<readonly [1, 2, 3], 1, Tagged<Tagged<number, 'Count'>, 'Validated'>>>().toBe<ReadonlyArray<1 | 2 | 3>>();
expectTypeOf<ArraySplice<[Tagged<1, 'Item'>, 2?, 3?], 1, Tagged<1, 'Count'>>>().toBe<[Tagged<1, 'Item'>, 3?]>();
expectTypeOf<ArraySplice<[1, 2?, 3?] | readonly ['a', 'b'?], 1, Tagged<1, 'Count'>>>().toBe<[1, 3?] | readonly ['a']>();
expectTypeOf<ArraySplice<[unknown, any, never], Tagged<1, 'Start'>, Tagged<1, 'Count'>>>().toBe<[unknown, never]>();
expectTypeOf<ArraySplice<never, Tagged<1, 'Start'>, Tagged<1, 'Count'>>>().toBe<never>();
// @ts-expect-error A deletion count must be numeric.
expectTypeOf<ArraySplice<[1, 2, 3], 1, unknown>>();

// Splicing a tagged original reads its positions. Inserted items follow tuple spread rules.
type TaggedSpliceRow = Tagged<readonly ['key', 'old', 'last'?], 'Row'>;
expectTypeOf<ArraySplice<TaggedSpliceRow, 1, 1>>().toBe<readonly ['key', 'last'?]>();
expectTypeOf<ArraySplice<readonly [1, 4], 1, 0, Tagged<readonly [2, 3], 'Row'>>>().toBe<readonly [1, ...Array<2 | 3>, 4]>();
expectTypeOf<ArraySplice<[1, 4], 1, 0, Tagged<readonly [2, 3], 'Row'> | readonly [5]>>().toBe<[1, ...Array<2 | 3>, 4] | [1, 5, 4]>();
expectTypeOf<ArraySplice<Tagged<readonly [1, ...string[]], 'Row'>, 0, 1, [9]>>().toBe<readonly [9, ...string[]]>();
expectTypeOf<ArraySplice<TaggedSpliceRow, number, 0>>().toBe<readonly ['key', 'old', 'last'?]>();

// The public boundary preserves inference when an index or count comes from a branded parameter.
declare function spliceTuple<Array_ extends readonly unknown[], Start extends number, Count extends number>(array: Array_, start: Start, count: Count): ArraySplice<Array_, Start, Count>;
expectTypeOf(spliceTuple([1, 2, 3] as const, 1 as Tagged<1, 'Start'>, 1 as Tagged<1, 'Count'>)).toBe<readonly [1, 3]>();

// Autocomplete number unions keep the same accepted outputs without relying on redundant union members in the displayed type.
expectTypeOf<ArraySplice<[1, 2, 3], LiteralUnion<1, number>, 1>>().toBeAssignableTo<Array<1 | 2 | 3>>();
expectTypeOf<Array<1 | 2 | 3>>().toBeAssignableTo<ArraySplice<[1, 2, 3], LiteralUnion<1, number>, 1>>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, LiteralUnion<1, number>>>().toBeAssignableTo<Array<1 | 2 | 3>>();
expectTypeOf<ArraySplice<[1, 2, 3], any, 1>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySplice<[1, 2, 3], 1, any>>().toBe<Array<1 | 2 | 3>>();
expectTypeOf<ArraySplice<[1, 2, 3], never, 1>>().toBe<never>();

// Deleting a declared optional position before a rest element must not leave that position in the result.
expectTypeOf<ArraySplice<[1?, ...string[]], 0, 1, [2]>>().toBe<[2, ...string[]]>();
expectTypeOf<ArraySplice<readonly [1, 2?, ...string[]], 1, 1, [3]>>().toBe<readonly [1, 3, ...string[]]>();
expectTypeOf<[2, 'tail']>().toBeAssignableTo<ArraySplice<[1?, ...string[]], 0, 1, [2]>>();

// Removing an optional fixed prefix keeps later optional values and the independent rest element.
expectTypeOf<ArraySplice<[1?, 2?, ...string[]], 0, 1, [9]>>().toBe<[9, 2?, ...string[]]>();
expectTypeOf<ArraySplice<[1, 2?, ...string[]], 1, 1>>().toBe<[1, ...string[]]>();
expectTypeOf<ArraySplice<[1?, (2 | undefined)?, ...string[]], 0, 1, [9]>>().toBe<[9, (2 | undefined)?, ...string[]]>();
expectTypeOf<ArraySplice<[1?, 2?, ...string[]], 0, 1 | 2, [9]>>().toBe<[9, 2?, ...string[]] | [9, ...string[]]>();
expectTypeOf<ArraySplice<[1?, 2?, ...string[]], 0 | 1, 1, [9]>>().toBe<[9, 2?, ...string[]] | [1 | undefined, 9, ...string[]]>();
expectTypeOf<ArraySplice<readonly [1?, ...string[]] | [true, false?, ...number[]], 0, 1, [9]>>().toBe<readonly [9, ...string[]] | [9, false?, ...number[]]>();

// Inferred readonly inputs retain both the fixed position and the cleaned tail.
declare const optionalRestInput: readonly [1, 2?, ...string[]];
const inferredOptionalRest = spliceTuple(optionalRestInput, 1, 1);
expectTypeOf(inferredOptionalRest).toBe<readonly [1, ...string[]]>();
expectTypeOf(inferredOptionalRest[0]).toBe<1>();
// @ts-expect-error The original optional value was removed, so it cannot occupy the rest.
const staleOptionalRest: typeof inferredOptionalRest = [1, 2, 'tail'];
// @ts-expect-error A valid fixed element still cannot be written through a readonly result.
inferredOptionalRest[0] = 1;

// Every finite start clamps to the only insertion point in an empty tuple, and no deletion count can remove the inserted items.
expectTypeOf<ArraySplice<[], -3 | 0 | 3, -2 | 0 | 2, ['first', 'second']>>().toBe<['first', 'second']>();
expectTypeOf<ArraySplice<[], -3 | 0 | 3, -2 | 0 | 2>>().toBe<[]>();
declare const insertedIntoReadonlyEmpty: ArraySplice<readonly [], 3, 2, ['first', 'second']>;
expectTypeOf(insertedIntoReadonlyEmpty).toBe<readonly ['first', 'second']>();
expectTypeOf(insertedIntoReadonlyEmpty[1]).toBe<'second'>();
// @ts-expect-error A valid inserted value cannot be reassigned through the readonly result.
insertedIntoReadonlyEmpty[1] = 'second';

// Only starts beyond the fixed prefix materialize rest positions.
expectTypeOf<ArraySplice<[1, 2, ...boolean[]], 4, 1, [9]>>().toBe<[1, 2, boolean, boolean, 9, ...boolean[]]>();
expectTypeOf<ArraySplice<readonly [1, 2?, ...boolean[]], 2, 0, [3]>>().toBe<readonly [1, 2 | undefined, 3, ...boolean[]]>();

function replaceFixedValue<Value>(value: Value, flags: boolean[]): ArraySplice<readonly [Value, number, ...boolean[]], 1, 1, ['updated']> {
	return [value, 'updated', ...flags];
}

function _readRetainedFixedValue<Value>(values: ArraySplice<readonly [Value, number, ...boolean[]], 1, 1, ['updated']>): Value {
	return values[0];
}

const replacedFixedValue = replaceFixedValue({id: 'kept'}, [true]);
expectTypeOf(replacedFixedValue[0].id).toBe<string>();
expectTypeOf(replacedFixedValue[1]).toBe<'updated'>();
// @ts-expect-error A variadic readonly input keeps its readonly result.
replacedFixedValue[1] = 'updated';

// An impossible deletion count has no splice result, just like an impossible start index.
expectTypeOf<ArraySplice<[1, 2, 3], 1, never>>().toBe<never>();
expectTypeOf<ArraySplice<readonly [1, ...string[]], 0, never, [2]>>().toBe<never>();
expectTypeOf<ArraySplice<[1, 2], number, never>>().toBe<never>();
expectTypeOf<ArraySplice<any, any, never>>().toBe<never>();
expectTypeOf<['old', 0]>().toBeAssignableTo<ArraySplice<any, 3, 0, [0]>>();
expectTypeOf<ArraySplice<readonly [1, 2, 3, 4], 1, 0 | 2>>().toBe<readonly [1, 2, 3, 4] | readonly [1, 4]>();
expectTypeOf<ArraySplice<readonly [1, 2, 3], -2, any>>().toBe<ReadonlyArray<1 | 2 | 3>>();

// Inserted items do not decide the result's access; only the original array does.
expectTypeOf<ArraySplice<[1, 2], 1, 0, readonly ['x']>>().toBe<[1, 'x', 2]>();
expectTypeOf<ArraySplice<readonly [1, 2] | [3, 4], number, 0, readonly ['x']>>().toBe<ReadonlyArray<1 | 2 | 'x'> | Array<3 | 4 | 'x'>>();
expectTypeOf<ArraySplice<readonly [] | [1, 2?], 0, 1, readonly [3]>>().toBe<readonly [3] | [3, 2?]>();

// Splitting deep in optional padding keeps the declared values and the untouched tail.
type OptionalSlots = Partial<TupleOf<1100, 'option'>>;
type OptionalArguments = readonly [key: 'row', first?: 2 | undefined, ...options: OptionalSlots, final?: 'final'];
expectTypeOf<ArraySplice<OptionalArguments, 1100, 2, [9]>>()
	.toBe<readonly [key: 'row', first: 2 | undefined, ...options: TupleOf<1098, 'option' | undefined>, inserted: 9, final?: 'final']>();

// Negative infinity clamps to index zero even when the input length is unknown.
expectTypeOf<ArraySplice<readonly [1, ...string[]], NegativeInfinity, 1, [2]>>().toBe<readonly [2, ...string[]]>();
expectTypeOf<ArraySplice<string[], Tagged<NegativeInfinity, 'Start'>, 0, ['insert']>>().toBe<['insert', ...string[]]>();
expectTypeOf<ArraySplice<readonly [1, ...string[]], NegativeInfinity | PositiveInfinity, 1, [2]>>().toBe<readonly [2, ...string[]] | readonly [1, ...string[], 2]>();
expectTypeOf<ArraySplice<readonly [1, ...string[]], 1, NegativeInfinity, [2]>>().toBe<readonly [1, 2, ...string[]]>();

// A deletion can reach a fixed suffix when the preceding rest is short.
expectTypeOf<ArraySplice<[...string[], 1], NegativeInfinity, 1>>().toBe<Array<string | 1>>();
expectTypeOf<ArraySplice<readonly [...string[], 1], 0, 1, [2]>>().toBe<readonly [2, ...Array<string | 1>]>();
expectTypeOf<ArraySplice<readonly [...string[], 1], NegativeInfinity, -1 | PositiveInfinity>>().toBe<readonly [...string[], 1] | readonly []>();
expectTypeOf<ArraySplice<[1, ...string[], 2], 1, 1>>().toBe<[1, ...Array<string | 2>]>();

// Keep required suffix items beyond the furthest position the deletion can reach.
expectTypeOf<ArraySplice<[...string[], 1, 2], 0, 1>>().toBe<[...Array<string | 1>, 2]>();
expectTypeOf<ArraySplice<[0, ...string[], 1, 2], 0, 2>>().toBe<[...Array<string | 1>, 2]>();
expectTypeOf<ArraySplice<[...string[], 1, 2, 3], 1, 1>>().toBeAssignableTo<[unknown, ...unknown[], 3]>();
expectTypeOf<[1]>().toBeAssignableTo<ArraySplice<[...string[], 1, 2], 1, 1>>();
expectTypeOf<ArraySplice<[...string[], 1, 2], 0, 1 | PositiveInfinity>>().toBe<[...Array<string | 1>, 2] | []>();
expectTypeOf<[0, 1, 2]>().toBeAssignableTo<ArraySplice<[0, ...string[], 1, 2], 0, 0 | 2>>();

// With neither deletions nor insertions, an unknown position leaves fixed and variadic tuples intact.
expectTypeOf<ArraySplice<readonly [1, 2], number, 0>>().toBe<readonly [1, 2]>();
expectTypeOf<ArraySplice<readonly [1, ...string[], 2], number, 0>>().toBe<readonly [1, ...string[], 2]>();
expectTypeOf<ArraySplice<readonly [1, ...string[], 2], -1, 0, readonly []>>().toBe<readonly [1, ...string[], 2]>();
expectTypeOf<ArraySplice<[1, ...string[], 2], number, 0, [3]>>().toBe<Array<1 | 2 | 3 | string>>();

// A numeric enum zero is the same no-op delete count as the plain zero.
enum SpliceDeleteCount {
	None = 0,
}
expectTypeOf<ArraySplice<readonly [1, 2], number, SpliceDeleteCount.None>>().toBe<readonly [1, 2]>();

// Nonpositive counts leave every element in place, even when the start is unknown.
expectTypeOf<ArraySplice<readonly [1, 2?], number, -1>>().toBe<readonly [1, 2?]>();
expectTypeOf<ArraySplice<[1, ...string[], 2], -1, NegativeInfinity | -2 | 0>>().toBe<[1, ...string[], 2]>();
expectTypeOf<ArraySplice<readonly [1, 2], number, -1 | 1>>().toBe<ReadonlyArray<1 | 2>>();
expectTypeOf<ArraySplice<[1, 2], number, -1, ['new']>>().toBe<Array<1 | 2 | 'new'>>();
expectTypeOf<ArraySplice<readonly [1, 2], number, any>>().toBe<ReadonlyArray<1 | 2>>();

// A missing insertion tuple cannot perform a splice at any position.
expectTypeOf<ArraySplice<readonly [1, 2], number, 1, never>>().toBe<never>();
expectTypeOf<ArraySplice<[1, ...string[]], -1, 1, never>>().toBe<never>();
expectTypeOf<ArraySplice<[1, 2], 1, number, never>>().toBe<never>();
expectTypeOf<ArraySplice<[1, 2], 1, 1, never>>().toBe<never>();
expectTypeOf<ArraySplice<any, any, any, never>>().toBe<never>();

// A known start inside a rest element leaves every position intact when there is no edit.
expectTypeOf<ArraySplice<readonly [1, ...string[]], 3, 0>>().toBe<readonly [1, ...string[]]>();
expectTypeOf<ArraySplice<readonly [...string[], 'end'], 3, -2>>().toBe<readonly [...string[], 'end']>();
expectTypeOf<ArraySplice<[1, ...number[]], 2, -2 | 0>>().toBe<[1, ...number[]]>();
expectTypeOf<ArraySplice<[1, ...number[]], 2, 0, ['new']>>().toBe<[1, number, 'new', ...number[]]>();
expectTypeOf<[1]>().toBeAssignableTo<ArraySplice<[1, ...Array<2>], 3, 0 | 1>>();
expectTypeOf<[1]>().toBeAssignableTo<ArraySplice<[1, ...Array<2>], 3, 0, [3?]>>();
expectTypeOf<[1, 2, 2, 3]>().toBeAssignableTo<ArraySplice<[1, ...Array<2>], 3, 0, [3?]>>();

// Read the original fixed array by position, and read the inserted values when widening the result.
expectTypeOf<ArraySplice<FixedLengthArray<'field', 3>, 1, 1, ['note']>>().toBe<readonly ['field', 'note', 'field']>();
expectTypeOf<ArraySplice<readonly [1, 2], 1, 0, FixedLengthArray<'detail', 2>>>().toBe<readonly [1, ...unknown[], 2]>();
expectTypeOf<ArraySplice<readonly [1, 2], number, 0, FixedLengthArray<'detail', 2>>>().toBe<ReadonlyArray<1 | 2 | 'detail'>>();
expectTypeOf<ArraySplice<[1, ...Array<2>], 3, 0, [] | [3]>>().toBe<[1, ...Array<2>] | [1, 2, 2, 3, ...Array<2>]>();

// Generic inserted items can be spread into and read back from a fixed tuple.
function _writeInsertedItems<Items extends readonly unknown[]>(value: ['left', ...Items, 'right']): ArraySplice<['left', 'right'], 1, 0, Items> {
	return value;
}

function _readInsertedItems<Items extends readonly unknown[]>(value: ArraySplice<['left', 'right'], 1, 0, Items>): ['left', ...Items, 'right'] {
	return value;
}

function _insertIntoEmpty<Items extends readonly unknown[]>(value: [...Items]): ArraySplice<[], 0, 0, Items> {
	return value;
}

// A variadic remainder is also compatible with generic insertion before its rest positions.
function _insertBeforeRest<Items extends readonly unknown[]>(value: ['left', ...Items, 'right', ...number[]]): ArraySplice<['left', 'right', ...number[]], 1, 0, Items> {
	return value;
}
