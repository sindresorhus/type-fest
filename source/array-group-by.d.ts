import type {MatchingKey} from './matching-key.d.ts';
import type {DeduplicatedKeys, WithKeyAliases} from './internal/keys.d.ts';
import type {NonNegativeIntegerSum} from './internal/numeric.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {IsLiteral} from './is-literal.d.ts';
import type {IsUnion} from './is-union.d.ts';

/**
Group an array of objects by a property, preserving the order within each group.

Use-cases:
- Group static route or command definitions by their kind.
- Keep the contents and length of each group as a tuple.

The input must be a fixed tuple of required elements. Arrays and rest tuples give `never`; optional tuple elements are not accepted. Tuples intersected with brands or extra properties are unsupported. The selected property must be a key of every element, so a misspelled or missing key is a compile error. It must hold one literal property key. Optional, union-valued, and non-literal group properties give `never`. Branded group values are unsupported.

Groups are required and preserve the input's readonly modifier. The resulting record is mutable. Numeric and string forms of the selected property and group values are resolved with TypeScript's key rules, so `0` and `'0'` belong to the same group.

Distributes over unions of arrays and keys. The selected property must be a key of the elements of every array in the union. Returns `any` for `any` and `never` for `never`.

@example
```
import type {ArrayGroupBy} from 'type-fest';

type Routes = [
	{method: 'GET'; path: '/users'},
	{method: 'POST'; path: '/users'},
	{method: 'GET'; path: '/health'},
];

type GetRoutes = ArrayGroupBy<Routes, 'method'>['GET'];
//=> [{method: 'GET'; path: '/users'}, {method: 'GET'; path: '/health'}]
```

The group keys are mapped once, and each group collects its items in input order. `MatchingKey` resolves group membership, so numeric and string forms of the same key share one tuple without building nested mapped accumulators.

@category Array
*/
export type ArrayGroupBy<Items extends readonly object[], Key extends keyof Items[number] | keyof WithKeyAliases<Items[number]>> = IfNotAnyOrNever<Items, {
	ifNot: Items extends unknown
		? Key extends unknown
			? GroupBy<Items, Key>
			: never
		: never;
}>;

// Check the tuple copy so a length refinement does not make an array look like a fixed tuple.
type GroupBy<Items extends readonly object[], Key extends PropertyKey, Tuple extends object[] = [...Items]> =
	number extends Tuple['length']
		? never
		: Tuple extends Required<Tuple>
			? HasGroupKeys<Tuple, Key> extends true
				? GroupItems<Tuple, Key> extends infer Groups
					? {[Group in keyof Groups]: Items extends unknown[] ? Groups[Group] : Readonly<Groups[Group]>}
					: never
				: never
			: never;

/**
Checks that each item has one definite group key.
*/
type HasGroupKey<Item extends object, Key extends keyof Item> = [Item] extends [Record<Key, PropertyKey>]
	? [IsLiteral<Item[Key]>, IsUnion<Item[Key]>] extends [true, false] ? true : false
	: false;

/**
Checks required tuple positions in order by index, rejecting the first uncertain group key.
*/
type HasGroupKeys<Items extends readonly object[], Key extends PropertyKey, Index extends number = 0, Item extends object = Items[Index]> =
	Index extends Items['length']
		? true
		: MatchingKey<Item, Key> extends infer ItemKey extends keyof Item
			? HasGroupKey<Item, ItemKey> extends true
				? HasGroupKeys<Items, Key, NonNegativeIntegerSum<Index, 1>>
				: false
			: false;

/**
Maps group keys once, keeping each group's tuple independent of the other groups.

Deduplicate numeric and string aliases first, because TypeScript can drop a remapped property when both spellings are present.
*/
type GroupItems<Items extends readonly object[], Key extends PropertyKey> = {
	[Group in DeduplicatedKeys<GroupKeyValues<Items[number], Key>>]: CollectGroup<Items, Key, Group>
};

/**
Reads the selected property on each item before combining the group values.
*/
type GroupKeyValues<Item extends object, Key extends PropertyKey> = Item extends unknown ? Item[MatchingKey<Item, Key>] & PropertyKey : never;

/**
Appends matching items to one group by index, using the native key resolver for numeric and string aliases.
*/
type CollectGroup<
	Items extends readonly object[],
	Key extends PropertyKey,
	Group extends PropertyKey,
	Index extends number = 0,
	Result extends object[] = [],
	Item extends object = Items[Index],
> = Index extends Items['length']
	? Result
	: CollectGroup<
		Items,
		Key,
		Group,
		NonNegativeIntegerSum<Index, 1>,
		MatchingKey<Record<Group, unknown>, Item[MatchingKey<Item, Key>] & PropertyKey> extends never
			? Result
			: [...Result, Item]
	>;

export {};
