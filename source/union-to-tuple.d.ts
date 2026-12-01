import type {ArrayUnique} from './array-unique.d.ts';
import type {IsEqual} from './is-equal.d.ts';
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
	_UnionToTuple<Union> extends infer Result extends UnknownArray ? Result : never; // Nudges the compiler that `UnionToTuple` always yields an array.

type _UnionToTuple<Union, Accumulator extends UnknownArray = []> =
	IsNever<Union> extends true
		? Accumulator
		: LastMembers<Union> extends infer Members extends UnknownArray
			? _UnionToTuple<RemoveMembers<Union, Members>, [...Members, ...Accumulator]>
			: never;

// Give each member its own return signature so the overloads can be inferred separately.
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
