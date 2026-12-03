import type {UnknownCollection} from './unknown-collection.d.ts';
import type {SimplifyObject} from './internal/index.d.ts';
import type {If} from './if.d.ts';
import type {KeyAliases, NormalizedKeys} from './internal/object.d.ts';
import type {IfNotAnyOrNever} from './internal/type.d.ts';
import type {IsNever} from './is-never.d.ts';
import type {_IsStringLiteral} from './is-string-literal.d.ts';
import type {IsOptionalKeyOf} from './is-optional-key-of.d.ts';
import type {OmitIndexSignature} from './omit-index-signature.d.ts';
import type {PickIndexSignature} from './pick-index-signature.d.ts';
import type {RequiredKeysOf} from './required-keys-of.d.ts';
import type {Merge} from './merge.d.ts'; // For `@link`

/**
Merge two object types into a new object type, where keys from the second override keys from the first.

@example
```ts
import type {ObjectMerge} from 'type-fest';

type PartialOverride = ObjectMerge<{foo: string; bar: string}, {foo: number; baz: number}>;
//=> {foo: number; baz: number; bar: string}

type CompleteOverride = ObjectMerge<{foo: string; bar: number}, {foo: number; bar: string; baz: boolean}>;
//=> {foo: number; bar: string; baz: boolean}

type NoOverride = ObjectMerge<{foo: string; bar: number}, {baz: boolean; qux: bigint}>;
//=> {baz: boolean; qux: bigint; foo: string; bar: number}
```

Use-cases:

Can be used to accurately type object spread and `Object.assign`. The built-in inference for these operations can sometimes be unsound, especially when index signatures are involved.

In the following example, both object spread and `Object.assign` produce a type that allows unsafe usage, whereas `ObjectMerge` produces a type that prevents this unsafe access.

@example
```ts
import type {ObjectMerge} from 'type-fest';

const left: {a: string} = {a: '1'};
const right: {[x: string]: number} = {a: 1};

const inferred = {...left, ...right};
//=> {a: string}

inferred.a.toUpperCase(); // No compile time error, but fails at runtime.

const objectAssign = Object.assign(left, right);
//=> {a: string} & {[x: string]: number}

objectAssign.a.toUpperCase(); // No compile time error, but fails at runtime.

declare const objectMerge: ObjectMerge<typeof left, typeof right>;
//=> {[x: string]: string | number; a: string | number}

// @ts-expect-error
objectMerge.a.toUpperCase(); // Correctly errors at compile time.
```

Can be used to merge generic type arguments. TypeScript cannot resolve `ObjectMerge` until the type arguments are known, so a value such as `{...left, ...right}` needs a type assertion.

In the following example, object spread without `ObjectMerge` produces an intersection type that is not particularly usable, whereas `ObjectMerge` produces a correctly merged and usable result.

@example
```ts
import type {ObjectMerge} from 'type-fest';

function withoutObjectMerge<T extends object, U extends object>(left: T, right: U) {
	return {...left, ...right};
}

const result1 = withoutObjectMerge({a: 1}, {a: 'one'});
//=> {a: number} & {a: string}

const {a} = result1;
//=> never

function withObjectMerge<T extends object, U extends object>(left: T, right: U) {
	return {...left, ...right} as unknown as ObjectMerge<T, U>;
}

const result2 = withObjectMerge({b: 1}, {b: 'one'});
//=> {b: string}

const {b} = result2;
//=> string
```

Note: If you want a simple merge where properties from the second object always override properties from the first object without considering runtime implications, refer to the {@link Merge} type.

@see {@link Merge}
@category Object
*/
export type ObjectMerge<First extends object, Second extends object> =
	IfNotAnyOrNever<First, {
		ifNot: IfNotAnyOrNever<Second, {
			ifNot: First extends unknown // For distributing `First`
				? Second extends unknown // For distributing `Second`
					? First extends UnknownCollection
						? unknown
						: Second extends UnknownCollection
							? unknown
							: [keyof PickIndexSignature<First> | keyof PickIndexSignature<Second>] extends [never]
								? MergeDeclaredProperties<First, Second>
								: _ObjectMerge<
									First,
									Second,
									NormalizedLiteralKeys<First>,
									NormalizedLiteralKeys<Second>,
									Required<First>,
									Required<Second>
								>
					: never // Should never happen
				: never; // Should never happen
		}>;
		ifAny: First & Second;
	}>;

// A required source property replaces the destination. An optional source property adds its declared value to an existing destination.
type MergeDeclaredProperties<
	First extends object,
	Second extends object,
	RequiredSecondKeys = KeyAliases<RequiredKeysOf<Second>>,
> = SimplifyObject<{
	-readonly [Key in keyof Second as Key extends KeyAliases<keyof First>
		? Key extends RequiredSecondKeys ? Key : never
		: Key]: Second[Key];
} & {
	-readonly [Key in keyof First as Key extends RequiredSecondKeys ? never : Key]:
	First[Key] | Required<Second>[Extract<keyof Second, KeyAliases<Key>>];
}>;

type _ObjectMerge<
	First extends object,
	Second extends object,
	NormalizedFirstLiteralKeys extends PropertyKey,
	NormalizedSecondLiteralKeys extends PropertyKey,
	NormalizedFirst extends object,
	NormalizedSecond extends object,
> = SimplifyObject<{
	// Map over literal keys of `Second`, except those that are optional and also present in `First`.
	-readonly [P in keyof Second as P extends NormalizedSecondLiteralKeys
		? P extends NormalizedFirstLiteralKeys
			? If<IsOptionalKeyOf<Second, P>, never, P>
			: P
		: never]:
			| Second[P]
			| ([Extract<IndexKeyAliases<P>, keyof PickIndexSignature<First>>] extends [never]
				? never
				: If<IsOptionalKeyOf<Second, P>, PickIndexSignature<First>[IndexKeyAliases<P> & keyof PickIndexSignature<First>], never>)
} & {
	// Map over literal keys of `First`, except those that are present in `Second`.
	-readonly [P in keyof First as P extends NormalizedFirstLiteralKeys
		? P extends NormalizedSecondLiteralKeys
			? never
			: P
		: never]:
			| First[P]
				// If there's a matching index signature in `Second`, then add the type for it as well,
				// for example, in `ObjectMerge<{a: string}, {[x: string]: number}>`, `a` is of type `string | number`.
			| ([Extract<IndexKeyAliases<P>, keyof PickIndexSignature<Second>>] extends [never]
				? never
				: PickIndexSignature<Second>[IndexKeyAliases<P> & keyof PickIndexSignature<Second>]);
} & {
	// Map over non-literal keys of `Second`.
	-readonly [P in keyof Second as P extends NormalizedSecondLiteralKeys ? never : P]:
		| Second[P]
			// If there's a matching key in `First`, then add the type for it as well,
			// for example, in `ObjectMerge<{a: number}, {[x: string]: string}>`,
			// the resulting type is `{[x: string]: number | string; a: number | string}`.
			// But, exclude keys from `First` that would surely get overwritten,
			// for example, in `ObjectMerge<{a: number}, {[x: string]: string; a: string}>`,
			// `a` from `First` would get overwritten by `a` from `Second`, so don't add type for it.
		| (Exclude<OverlappingIndexKeys<First, P>, KeyAliases<RequiredKeysOf<OmitIndexSignature<Second>>>> extends infer NonOverwrittenKeysOfFirst
			? If<IsNever<NonOverwrittenKeysOfFirst>, // This check is required because indexing with `never` doesn't always yield `never`, for example, `{[x: string]: number}[never]` results in `number`.
				never,
				NormalizedFirst[NonOverwrittenKeysOfFirst & keyof NormalizedFirst]>
			: never); // Should never happen
} & {
	// Map over non-literal keys of `First`.
	-readonly [P in keyof First as P extends NormalizedFirstLiteralKeys ? never : P]:
		| First[P]
		| If<IsNever<OverlappingIndexKeys<Second, P>>, // This check is required because indexing with `never` doesn't always yield `never`, for example, `{[x: string]: number}[never]` results in `number`.
			never,
			NormalizedSecond[OverlappingIndexKeys<Second, P> & keyof NormalizedSecond]>;
} & {
	// Handle optional keys of `Second` that are also present in `First`.
	// Map over `First` instead of `Second` because the modifier is in accordance with `First`.
	-readonly [P in keyof First as P extends NormalizedFirstLiteralKeys
		? P extends NormalizedSecondLiteralKeys
			? If<IsOptionalKeyOf<Second, Extract<keyof OmitIndexSignature<Second>, KeyAliases<P>>>, P, never>
			: never
		: never]:
			| First[P]
			| NormalizedSecond[Extract<keyof OmitIndexSignature<NormalizedSecond>, KeyAliases<P>>]
}>;

/**
Returns the keys of `Type` that the index key `IndexKey` covers: declared keys through their canonical numeric aliases, and index-signature keys through their normalized forms.
*/
type OverlappingIndexKeys<Type extends object, IndexKey extends PropertyKey> =
	| keyof {[Key in keyof OmitIndexSignature<Type> as [Extract<IndexKeyAliases<Key>, IndexKey>] extends [never] ? never : Key]: never}
	| OverlappingSignatureKey<keyof PickIndexSignature<Type>, IndexKey>;

type OverlappingSignatureKey<Key, IndexKey extends PropertyKey> = Key extends unknown
	? HaveDisjointIndexPrefixes<Key, IndexKey> extends true ? never : NormalizedKeys<IndexKey> & Key
	: never;

// Different fixed prefix characters rule out overlap. Leave the intersection in place once a placeholder is reached.
type HaveDisjointIndexPrefixes<Left, Right> = [Left, Right] extends [string, string]
	? Left extends `${infer LeftFirst}${infer LeftRest}`
		? Right extends `${infer RightFirst}${infer RightRest}`
			? _IsStringLiteral<LeftFirst | RightFirst> extends true
				? LeftFirst extends RightFirst ? HaveDisjointIndexPrefixes<LeftRest, RightRest> : true
				: false
			: false
		: false
	: false;

/**
Get the aliases of a declared key that can match an index signature. TypeScript and the runtime treat a `'NaN'` key as numeric, but there is no `NaN` literal type, so it matches `number`.
*/
type IndexKeyAliases<Key extends PropertyKey> = Key extends 'NaN' ? 'NaN' | number : KeyAliases<Key>;

/**
Get literal keys of a type, including numeric aliases and the runtime string spellings of enum keys.

@example
```ts
type A = NormalizedLiteralKeys<{0: string; '1'?: number; foo: boolean}>;
//=> 0 | '0' | 1 | '1' | 'foo'

type B = NormalizedLiteralKeys<{[x: string]: string | number; 0: string; '1'?: number}>;
//=> 0 | '0' | 1 | '1'

type C = NormalizedLiteralKeys<{[x: string]: unknown}>;
//=> never
```
*/
type NormalizedLiteralKeys<Type> = Type extends unknown // For distributing `Type`
	? KeyAliases<keyof OmitIndexSignature<Type>>
	: never; // Should never happen

export {};
