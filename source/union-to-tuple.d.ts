import type {ArrayUnique} from './array-unique.d.ts';
import type {IsEqual} from './is-equal.d.ts';
import type {IsStringLiteral} from './is-string-literal.d.ts';
import type {IsUnion} from './is-union.d.ts';
import type {IsNever} from './is-never.d.ts';
import type {LiteralList} from './literal-list.d.ts'; // For `@link`
import type {TupleToUnion} from './tuple-to-union.d.ts'; // For `@link`
import type {UnknownArray} from './unknown-array.d.ts';

/**
Convert a union type into an unordered tuple type of its elements.

"Unordered" means the elements of the tuple are not guaranteed to be in the same order as in the union type. The arrangement can appear random and may change at any time.

Because of this, it cannot be used to make sure a hand-written array lists every member of the union. For that, check the array with {@link LiteralList}, define the array first and derive the union with {@link TupleToUnion}, or list the members as object keys with `satisfies Record<Union, true>` and use `Object.keys()`.

This can be useful when you have objects with a finite set of keys and want a type defining only the allowed keys, but do not want to repeat yourself.

@example
```
import type {UnionToTuple} from 'type-fest';

type Numbers = 1 | 2 | 3;
type NumbersTuple = UnionToTuple<Numbers>;
//=> [1, 2, 3]
```

@example
```
import type {UnionToTuple} from 'type-fest';

const pets = {
	dog: '🐶',
	cat: '🐱',
	snake: '🐍',
};

type Pet = keyof typeof pets;
//=> 'dog' | 'cat' | 'snake'

const petList = Object.keys(pets) as UnionToTuple<Pet>;
//=> ['dog', 'cat', 'snake']
```

The tuple order also does not correspond to the runtime order of `Object.keys()`, which puts integer-like keys first and omits symbol keys.

@see {@link TupleToUnion}

@category Array
*/
export type UnionToTuple<Union> =
	CollectUnion<Union> extends infer Result extends UnknownArray ? Result : never; // Nudges the compiler that `UnionToTuple` always yields an array.

// A full batch of literal strings can be split into disjoint buckets before inferring their overloads again.
type CollectUnion<Union> = [Union] extends [string]
	? '7' extends keyof LastMembers<Union>
		? IsStringLiteral<Union> extends true ? PartitionStringUnion<Union & string> : _UnionToTuple<Union>
		: _UnionToTuple<Union>
	: _UnionToTuple<Union>;

type PartitionStringUnion<
	Union extends string,
	Prefix extends string = '',
	Steps extends unknown[] = [],
	Groups = {[Member in Union as Member extends `${Prefix}${infer Next}${string}` ? Next : '']: Member},
> = IsUnion<keyof Groups> extends true
	? CollectStringGroups<Groups, _UnionToTuple<keyof Groups>>
	// With no early difference, let the general traversal handle arbitrarily long shared prefixes.
	: Steps['length'] extends 16
		? _UnionToTuple<Union>
		: PartitionStringUnion<Union, `${Prefix}${keyof Groups & string}`, [...Steps, unknown]>;

type CollectStringGroups<Groups, Keys extends UnknownArray, Result extends UnknownArray = []> =
	Keys extends readonly [infer First extends keyof Groups, ...infer Rest]
		? CollectStringGroups<Groups, Rest, [...Result, ..._UnionToTuple<Groups[First]>]>
		: Result;

type _UnionToTuple<Union, Accumulator extends UnknownArray = []> =
	IsNever<Union> extends true
		? Accumulator
		: LastMembers<Union> extends infer Members extends UnknownArray
			? _UnionToTuple<RemoveMembers<Union, Members>, [...Members, ...Accumulator]>
			: never;

// Give each member its own return signature so the overloads can be inferred separately.
// Sharing this helper with `UnionMember` makes the compiler instantiate many more types when it checks generic declarations.
type MemberSignatures<Union> =
	(Union extends unknown ? (callback: () => Union) => void : never) extends (callback: infer Signatures) => void ? Signatures : never;

// TypeScript repeats the first signature when there are fewer than eight. In that case, taking the last member is cheaper than deduplicating the batch.
type LastMembers<Union> = MemberSignatures<Union> extends {
	(): infer First;
	(): infer Second;
	(): infer Third;
	(): infer Fourth;
	(): infer Fifth;
	(): infer Sixth;
	(): infer Seventh;
	(): infer Eighth;
} ? IsEqual<First, Second> extends true
		? [Eighth]
		: ArrayUnique<[First, Second, Third, Fourth, Fifth, Sixth, Seventh, Eighth]>
	: never;

// Exact comparison keeps structurally covering members distinct.
type RemoveMembers<Union, Members extends UnknownArray> = Union extends unknown
	? [Union] extends [Members[number]]
		? true extends {[Index in keyof Members]: IsEqual<Union, Members[Index]>}[number] ? never : Union
		: Union
	: never;

export {};
