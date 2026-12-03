import type {IsIndexSignatureKey} from './internal/index-signature.d.ts';
import type {MatchingKey} from './matching-key.d.ts';
import type {OmitIndexSignature} from './omit-index-signature.d.ts';
import type {TupleOf} from './tuple-of.d.ts';
import type {ExcludeRestElement} from './exclude-rest-element.d.ts';
import type {BuildObject, NonRecursiveType, SimplifyObject, KeyToString, ObjectSubPaths, UnwrapPathBrand} from './internal/index.d.ts';
import type {IsNever} from './is-never.d.ts';
import type {IsStringLiteral} from './is-string-literal.d.ts';
import type {PickIndexSignature} from './pick-index-signature.d.ts';
import type {IsUnion} from './is-union.d.ts';
import type {LiteralUnion} from './literal-union.d.ts';
import type {Paths} from './paths.d.ts';
import type {UnionToIntersection} from './union-to-intersection.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';
import type {UnknownCollection} from './unknown-collection.d.ts';
import type {SimplifyDeep} from './simplify-deep.d.ts';

/**
Pick properties from a deeply-nested object.

It supports recursing into arrays.

Use-case: Distill complex objects down to the components you need to target.

If an object property holds a union and a path matches another member, a map or set member without a match keeps its original type. Explicit paths can still pick properties on maps and sets.

Known limitations:
- A path that goes through an array or tuple element drops the element's members that the path cannot go into, like `null` or `string`, and a tuple element's `?` modifier.
- Picking several indices of the same tuple builds it one element at a time, so an index above about 900 hits TypeScript's recursion limit. A single index works at any size.
- A path that does not exist is not a type error, so that paths deeper than `Paths` lists can be picked. A missing path is ignored, and if no path exists, the result is `never`.

Use [`Pick<T>`](https://www.typescriptlang.org/docs/handbook/utility-types.html#picktype-keys) if you only need one level deep.

@example
```
import type {PickDeep, PartialDeep} from 'type-fest';

type Configuration = {
	userConfig: {
		name: string;
		age: number;
		address: [
			{
				city1: string;
				street1: string;
			},
			{
				city2: string;
				street2: string;
			},
		];
	};
	otherConfig: any;
};

type NameConfig = PickDeep<Configuration, 'userConfig.name'>;
//=> {userConfig: {name: string}}

// Supports optional properties
type User = PickDeep<PartialDeep<Configuration>, 'userConfig.name' | 'userConfig.age'>;
//=> {userConfig?: {name?: string; age?: number}}

// Keeps union members like `string` or `null` that the path cannot go into
type Author = PickDeep<{author: string | {name: string; age: number}}, 'author.name'>;
//=> {author: string | {name: string}}

// Supports array
type AddressConfig = PickDeep<Configuration, 'userConfig.address.0'>;
//=> {
// 	userConfig: {
// 		address: [{
// 			city1: string;
// 			street1: string;
// 		}];
// 	};
// }

// Supports recurse into array
type Street = PickDeep<Configuration, 'userConfig.address.1.street2'>;
//=> {userConfig: {address: [unknown, {street2: string}]}}
```

@category Object
@category Array
*/
export type PickDeep<
	T,
	// Autocomplete lists paths up to `a.b.c`, because listing deeper paths can take minutes for large union-heavy types. A generic `Paths<T>` can be a `number`, so any `number` is accepted, like any `string`.
	PathUnion extends LiteralUnion<Paths<T, {maxRecursionDepth: 2}>, string | number>,
> = PickDeepWithPath<T, UnwrapPathBrand<PathUnion>>;

// Normalize a path once before grouping its segments or reading tuple indices.
type PickDeepWithPath<Type, Path extends string | number> =
	Type extends NonRecursiveType
		? never
		: Type extends UnknownArray
			// The array helpers match indexes as strings, so a number index is read as its string form.
			? PickDeepArray<Type, KeyToString<Path>>
			: Type extends object
				? SimplifyDeep<PickDeepObject<Type, Path>>
				: never;

/**
Pick an object/array from the given object/array by all the paths together.
*/
type InternalPickDeep<T, PathUnion extends string | number> =
	T extends NonRecursiveType
		? never
		: T extends UnknownArray ? PickDeepArray<T, PathUnion>
			: T extends object ? SimplifyObject<PickDeepObject<T, PathUnion>>
				: never;

/**
The first segment of the path.
*/
type FirstKey<Path extends string | number> = Path extends `${infer Key}.${string}` ? Key : Path;

/**
The rest of each path that starts with exactly the given key. The key must match exactly, so that a literal key and a non-literal key such as `${string}` are picked separately.
*/
type SubPaths<PathUnion extends string | number, Key extends string | number> =
	PathUnion extends `${infer Head}.${infer Rest}`
		? [Head, Key] extends [Key, Head]
			? Rest
			: never
		: never;

type PickedObjectSubPaths<PathUnion extends string | number, Key extends string | number> =
	// An indexed lookup can resolve overlapping patterns through their broader signatures, so match those heads exactly.
	IsIndexSignatureKey<Key> extends true
		? SubPaths<PathUnion, Key>
		: ObjectSubPaths<PathUnion>[Key & keyof ObjectSubPaths<PathUnion>] & string;

/**
Pick an object from the given object by all the paths together, so that the paths under the same key are picked from that key's value at once.
*/
type PickDeepObject<
	RecordType extends object,
	PathUnion extends string | number,
	// Heads through index signatures need the individual lookup. A known head can be grouped with other declared keys.
	UnresolvedHeads = [keyof PickIndexSignature<RecordType>] extends [never]
		? never
		: Exclude<FirstKey<PathUnion>, keyof OmitIndexSignature<RecordType>>,
> =
	[IsUnion<PathUnion>, IsStringLiteral<PathUnion>, keyof RecordType, UnresolvedHeads] extends [true, true, string | number, never]
		? [PathUnion, Extract<PathUnion, `${string}.${string}`>] extends [keyof RecordType, never]
			? Pick<RecordType, PathUnion & keyof RecordType>
			: PickDeepDeclaredObject<RecordType, PathUnion>
		: [IsUnion<PathUnion>, IsStringLiteral<PathUnion>, Extract<PathUnion, `${string}.${string}`>] extends [true, true, never]
			? PickDeepTerminalObject<RecordType, PathUnion>
			: PickDeepIntersectedObject<RecordType, PathUnion>;

// Resolve the same keys as the general path logic, then pick them together to avoid intersecting one object per terminal.
type PickDeepTerminalObject<
	RecordType extends object,
	PathUnion extends string | number,
	Keys extends keyof RecordType = {[Path in PathUnion]: PickedKey<RecordType, Path>}[PathUnion],
> = [Keys] extends [never] ? never : Pick<RecordType, Keys>;

// Keep declared modifiers and read, select, and build each field without intersecting every selected object.
type PickDeepDeclaredObject<
	RecordType extends object,
	PathUnion extends string | number,
	PathsByKey = ObjectSubPaths<PathUnion>,
	TerminalPaths = KeyToString<Exclude<PathUnion, `${string}.${string}`>>,
	Picked = {
		[Key in keyof RecordType as KeyToString<Key> extends TerminalPaths
			? Key
			: KeyToString<Key> extends keyof PathsByKey
				? IsNever<InternalPickDeep<NonNullable<RecordType[Key]>, PathsByKey[KeyToString<Key> & keyof PathsByKey] & string>> extends true ? never : Key
				: never
		]: KeyToString<Key> extends TerminalPaths
			? RecordType[Key]
			: InternalPickDeep<NonNullable<RecordType[Key]>, PathsByKey[KeyToString<Key> & keyof PathsByKey] & string>
				| UnpickedLeaf<Required<RecordType>[Key], PathsByKey[KeyToString<Key> & keyof PathsByKey] & string>;
	},
> = keyof Picked extends never ? never : Picked;

type PickDeepIntersectedObject<RecordType extends object, PathUnion extends string | number> = UnionToIntersection<{
	[Path in PathUnion]: PickDeepObjectKey<RecordType, FirstKey<Path>, PathUnion>;
}[PathUnion]>;

/**
Pick one key from the given object: the whole value when a path ends at the key, otherwise the paths under it.
*/
type PickDeepObjectKey<RecordType extends object, Key extends string | number, PathUnion extends string | number> =
	Key extends PathUnion
		? RecordType[PickedKey<RecordType, Key>] extends infer ObjectV
			// A present property can itself have type `never`, so check whether the key exists instead of using its value as the missing-path marker.
			? IsNever<PickedKey<RecordType, Key>> extends false
				? BuildObject<PickedKey<RecordType, Key>, ObjectV, RecordType>
				: never
			: never
		: RecordType[PickedKey<RecordType, Key>] extends infer ObjectV
			? IsNever<ObjectV> extends false
				? PickDeepUnderKey<RecordType, Key, ObjectV, PickedObjectSubPaths<PathUnion, Key>>
				: never
			: never;

/**
Build the picked member under its key. A key covered by an index signature is written as that literal key, like `Pick` does, and a non-literal path segment such as the `${string}` that `Paths` emits for a signature keeps the signature.
*/
type PickDeepUnderKey<RecordType extends object, Key extends string | number, ObjectV, SubPathUnion extends string | number> =
	// A missing path under the key resolves to `never`, so the whole path is missing.
	IsNever<InternalPickDeep<NonNullable<ObjectV>, SubPathUnion>> extends true
		? never
		: BuildObject<PickedKey<RecordType, Key>, PickedDeepValue<RecordType, Key, ObjectV, SubPathUnion>, RecordType>;

/**
The member the pick produces: the recursion drops the members that it cannot go into (and needs `NonNullable` to typecheck), so the explicitly declared ones, like `string` or `null`, are put back, because the member can still be one of them when the picked value is read. An optional member keeps the `?` that already covers absence.
*/
type PickedDeepValue<RecordType extends object, Key extends string | number, ObjectV, SubPathUnion extends string | number> =
	InternalPickDeep<NonNullable<ObjectV>, SubPathUnion> | NonRecursivePartOfMember<RecordType, Key, SubPathUnion>;

/**
The part of the member under the key that the path cannot go into, like `string` or `null`.
*/
type NonRecursivePartOfMember<RecordType extends object, Key extends string | number, Path extends string | number> =
	PickedKey<RecordType, Key> extends infer Exact extends keyof RecordType
		// `Required` removes implicit absence from optional members while preserving explicitly declared `undefined` with `exactOptionalPropertyTypes`.
		? UnpickedLeaf<Required<RecordType>[Exact], Path>
		: never;

// Collections can have explicit paths. Only keep a whole collection when none of the requested paths match it.
type UnpickedLeaf<Value, Path extends string | number> = Value extends NonRecursiveType
	? Value
	: Value extends Exclude<UnknownCollection, UnknownArray>
		? IsNever<InternalPickDeep<Value, Path>> extends true ? Value : never
		: never;

/**
Pick an array from the given array by all the paths together. The paths for every index (`${number}`) keep the array, and the paths for literal indices are picked into one tuple.
*/
type PickDeepArray<ArrayType extends UnknownArray, PathUnion extends string | number> = UnionToIntersection<
	| {[Path in PathUnion]: PickDeepEveryIndex<ArrayType, FirstKey<Path>, PathUnion>}[PathUnion]
	| PickDeepTuple<ArrayType, PathUnion, {[Path in PathUnion]: PickedIndex<ArrayType, FirstKey<Path>, PathUnion>}[PathUnion]>
>;

/**
Pick every element of the given array when the key is `${number}`.

Only the wide index matches every element. Other numeric spellings, such as `01`, also infer as `number` but do not name array indices.
*/
type PickDeepEveryIndex<ArrayType extends UnknownArray, Key extends string | number, PathUnion extends string | number> =
	`${Key}` extends `${number}`
		? `${number}` extends `${Key}`
			? Key extends PathUnion
				? ArrayType
				: InternalPickDeep<NonNullable<ArrayType[number]>, SubPaths<PathUnion, Key>> extends infer Picked
					// A missing path under the elements resolves to `never`, so the whole path is missing.
					? IsNever<Picked> extends true
						? never
						: ArrayType extends unknown[]
							? Picked[]
							: readonly Picked[]
					: never
			: never
		: never;

/**
The literal index the key picks, or `never` when the array cannot have that index or nothing exists under it.
*/
type PickedIndex<ArrayType extends UnknownArray, Key extends string | number, PathUnion extends string | number> =
	`${Key}` extends `${infer ArrayIndex extends number}`
		? number extends ArrayIndex
			? never
			: IsMissingArrayIndex<ArrayType, ArrayIndex> extends true
				? never
				: IsNever<PickedElement<ArrayType, ArrayIndex, PathUnion>> extends true
					? never
					: ArrayIndex
		: never;

/**
Whether the array cannot have the index: a negative index, or an index past the end of a tuple without a rest element.
*/
type IsMissingArrayIndex<ArrayType extends UnknownArray, ArrayIndex extends number> =
	`${ArrayIndex}` extends `-${string}`
		? true
		// A tuple has a key for each of its elements, including the optional ones, and an array of unknown length can have any other index.
		: `${ArrayIndex}` extends keyof ArrayType
			? false
			: number extends ArrayType['length']
				? false
				: true;

/**
The picked element at the index, as a one-element tuple to spread: the whole element when a path ends at the index, otherwise the paths under it.
*/
type PickedElement<ArrayType extends UnknownArray, ArrayIndex extends number, PathUnion extends string | number> =
	`${ArrayIndex}` extends PathUnion
		// A tuple allows fewer than one element only when its first element is optional, so a picked element that was optional in the source must keep its `?` modifier.
		? ExcludeRestElement<ArrayType> extends readonly [...TupleOf<ArrayIndex>, unknown, ...unknown[]]
			? [ArrayType[ArrayIndex]]
			: [ArrayType[ArrayIndex]?]
		: InternalPickDeep<NonNullable<ArrayType[ArrayIndex]>, SubPaths<PathUnion, `${ArrayIndex}`>> extends infer Picked
			// A missing path under the element resolves to `never`, so the whole path is missing.
			? IsNever<Picked> extends true
				? never
				: [Picked]
			: never;

/**
Build one tuple from the picked indices, with `unknown` for the indices in between.
*/
type PickDeepTuple<ArrayType extends UnknownArray, PathUnion extends string | number, Indices extends number> =
	[Indices] extends [never]
		? never
		: ArrayType extends unknown[]
			? PickedTuple<ArrayType, PathUnion, Indices>
			: Readonly<PickedTuple<ArrayType, PathUnion, Indices>>;

/**
The tuple for the picked indices. A single index is padded in one step, because building the tuple one element at a time hits the recursion limit for an index near 1000.
*/
type PickedTuple<ArrayType extends UnknownArray, PathUnion extends string | number, Indices extends number> =
	IsUnion<Indices> extends true
		? BuildPickedTuple<ArrayType, PathUnion, Indices>
		: [...TupleOf<Indices>, ...PickedElement<ArrayType, Indices, PathUnion>];

/**
Append the picked element or an `unknown` placeholder for each index until every picked index is in the tuple. A spread optional element that ends up before a required one becomes required with `| undefined`, because a required element cannot follow an optional one.
*/
type BuildPickedTuple<ArrayType extends UnknownArray, PathUnion extends string | number, Indices extends number, Result extends UnknownArray = []> =
	[Indices] extends [never]
		? Result
		// `Required` gives the index of the next element, because the `length` of a tuple with optional elements is a union.
		: Required<Result>['length'] extends infer ArrayIndex extends number
			? BuildPickedTuple<ArrayType, PathUnion, Exclude<Indices, ArrayIndex>, [
				...Result,
				...(ArrayIndex extends Indices ? PickedElement<ArrayType, ArrayIndex, PathUnion> : [unknown]),
			]>
			: never;

/**
Use a named property's declared key when its spelling matches, otherwise retain index-signature lookup.
*/
type PickedKey<RecordType extends object, Key extends string | number, Named extends object = OmitIndexSignature<RecordType>> =
	Extract<keyof Named, Extract<Key, KeyToString<keyof Named>>> extends infer Actual extends keyof RecordType
		? [Actual] extends [never] ? MatchingKey<RecordType, Key> : Actual
		: never;

export {};
