import type {MatchingKey} from '../matching-key.d.ts';
import type {IsEqual} from '../is-equal.d.ts';
import type {IsAny} from '../is-any.d.ts';
import type {Not} from '../not.d.ts';
import type {IsNumericLiteral} from '../is-numeric-literal.d.ts';
import type {KeysOfUnion} from '../keys-of-union.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {IsStringLiteral} from '../is-string-literal.d.ts';
import type {IsUnion} from '../is-union.d.ts';
import type {StringToNumber} from '../string-to-number.d.ts';
import type {OmitIndexSignature} from '../omit-index-signature.d.ts';
import type {PickIndexSignature} from '../pick-index-signature.d.ts';
import type {DefinedKeyFilter, OptionalKeyFilter, WithKeyAliases} from './keys.d.ts';
import type {KeyToString, ObjectSubPaths} from './string.d.ts';

/**
Flatten an object type. This is the plain definition `Simplify` had before it started returning a function, a class constructor, or a branded primitive as is.

Internal types use this instead of `Simplify`, because they only flatten object types they built themselves, where any call signature is already dropped or handled separately and no branded primitive can appear, so they do not need that check. Use `Simplify` if the input can be a function, a class constructor, or a branded primitive. Keeping the check out of them avoids its cost in every type that flattens its result, and avoids the risk of "excessively deep" errors in user code, which a conditional in `Simplify` once caused for types like `SetRequired`. See https://github.com/sindresorhus/type-fest/issues/436.
*/
export type SimplifyObject<Type> = {[KeyType in keyof Type]: Type[KeyType]} & {};

/**
Create an object type with the given key `<Key>` and value `<Value>`.

It will copy the prefix and optional status of the same key from the given object `CopiedFrom` into the result.

@example
```
type A = BuildObject<'a', string>;
//=> {a: string}

// Copy `readonly` and `?` from the key `a` of `{readonly a?: any}`
type B = BuildObject<'a', string, {readonly a?: any}>;
//=> {readonly a?: string}
```
*/
export type BuildObject<Key extends PropertyKey, Value, CopiedFrom extends object = {}> =
	Key extends unknown // Keep separate objects for a union of keys.
		// Look up both forms of a numeric key before copying its modifiers.
		? IsNever<MatchingKey<CopiedFrom, Key>> extends true
			? {[_ in Key]: Value}
			: Pick<{[_ in keyof CopiedFrom]: Value}, MatchingKey<CopiedFrom, Key>>
		: never;

/**
Prepare object properties for `Jsonify` by filtering omitted keys and replacing unions with `undefined` with optional properties.

It also removes the properties that `JSON.stringify` drops: symbol keys, properties that are only `undefined`, required properties that are only a symbol, and properties whose type includes a function. A `never` property is removed too. An `any` or `unknown` property is kept as it is, including whether it is optional.

@example
```
type User = {
	firstName: string;
	lastName: string | undefined;
};

type OptionalizedUser = JsonifyObjectProperties<User>;
//=> {
// 	firstName: string;
// 	lastName?: string;
// }
```
*/
export type JsonifyObjectProperties<T extends object> = SimplifyObject<
	// Each key is filtered on its own in the `as` clause. Filtering `keyof T` as a union would merge a literal key like `foo` into a `string` index signature.
	{
	// Property is not a union with `undefined`, keep it as-is.
		[Key in keyof T as DefinedKeyFilter<T, Key>]: T[Key];
	} & {
	// Property _is_ a union with defined value. Set as optional (via `?`) and remove `undefined` from the union.
		[Key in keyof T as OptionalKeyFilter<T, Key>]?: Exclude<T[Key], undefined>;
	}
>;

// TypeScript's number index signatures also cover the canonical names of non-finite numbers.
type NumberIndexStringKey = `${number}` | 'NaN' | 'Infinity' | '-Infinity';

/**
Returns whether the given key of `ObjectType` has the `readonly` modifier.

The key belongs to the object, so no distribution or `any` handling is needed.
*/
export type IsReadonlyProperty<ObjectType, Key extends keyof ObjectType> =
	(
		// An index signature does not satisfy a required property, so this only matches a declared key. `Required` keeps optional declared keys, and `Record` treats `0` and `'0'` as the same property.
		Required<ObjectType> extends Record<Key, unknown>
			? Key
			// A mapped type over a literal key copies only the modifier of a declared property, so map over the index signatures that cover the key instead. Like in TypeScript, a `number` index signature also covers numeric string keys, and a `string` index signature applies only when no other index signature covers the key. The mapped type visits each index signature on its own, while `keyof` would merge a template literal signature into `string`.
			: keyof {[Property in keyof ObjectType as Key extends Property | (number extends Property ? NumberIndexStringKey : never) ? (string extends Property ? never : Property) : never]: never} extends infer SpecificKey
				? [SpecificKey] extends [never] ? string : SpecificKey
				: never
	) extends infer MappedKey extends keyof ObjectType
		? IsReadonlyDeclaredProperty<ObjectType, MappedKey>
		: never;

/**
Checks whether a key has the readonly or writable modifier, including keys covered by an index signature.
*/
export type IsKeyOfWithReadonly<Type extends object, Key extends keyof Type, Readonly extends boolean> =
	// Check `any` before `never` so inference preserves a generic result. An `any` object has every key, and all are writable.
	IsAny<Type | Key> extends true
		? [Type, Key] extends [never, unknown] | [unknown, never] ? false : IsAny<Type> extends true ? Not<Readonly> : boolean
		: [Type, Key] extends [never, unknown] | [unknown, never] ? false
			: Key extends unknown // For distributing `Key`
				// Check for `never` before negating, so an impossible input does not become writable.
				? Readonly extends true ? IsReadonlyInEachMember<Type, Key> : Not<IsReadonlyInEachMember<Type, Key>>
				: never;

// A key common to every member can have a different modifier in each one.
type IsReadonlyInEachMember<Type, Key extends keyof Type> = Type extends unknown ? IsReadonlyProperty<Type, Key> : never;

/**
Checks the readonly modifier of a mapped key. An enumerated key already names its property or index signature, so no alias or signature lookup is needed.
*/
export type IsReadonlyDeclaredProperty<ObjectType, Key extends keyof ObjectType> = IsEqual<
	{[Property in Key]: ObjectType[Property]},
	{readonly [Property in Key]: ObjectType[Property]}
>;

/**
Normalize keys by including string and number representations wherever applicable.

@example
```ts
type A = NormalizedKeys<0 | '1'>;
//=> 0 | '0' | 1 | '1'

type B = NormalizedKeys<string>;
//=> string | number

type C = NormalizedKeys<number>;
//=> number | `${number}`

type D = NormalizedKeys<symbol | 'foo'>;
//=> symbol | 'foo'
```
*/
export type NormalizedKeys<Keys extends PropertyKey> =
	| Keys
	| (string extends Keys ? number : never)
	| StringToNumber<Keys & string>
	| KeyToString<Keys & number>;

/**
Get the given keys with their numeric and string aliases, including the runtime string spelling of enum keys.

@example
```ts
enum Color {
	Red = 'red',
}

type A = KeyAliases<0 | Color.Red>;
//=> 0 | '0' | Color.Red | 'red'
```
*/
export type KeyAliases<Keys extends PropertyKey> = NormalizedKeys<Keys | KeyToString<Keys>>;

/**
Checks whether a key has the specified optionality. Both inputs distribute, so an absent key contributes `false`.
*/
export type IsKeyOfWithOptionality<Type extends object, Key, Optional extends boolean> =
	// Handle `any` before `never` so generic code can still resolve the wrapped result after instantiation.
	IsAny<Type | Key> extends true
		? [Type, Key] extends [never, unknown] | [unknown, never]
			? false
			: IsAny<Type> extends true ? IsKeyOfWithOptionality<Record<PropertyKey, any>, Key, Optional> : boolean
		: [Type, Key] extends [never, unknown] | [unknown, never]
			? false
			// Check each object member before testing `keyof`, which would otherwise keep only common keys.
			: Type extends unknown
				? Key extends keyof Type
					// A mapped type avoids comparison of two `Record` references by their type arguments, which treats literal index accesses as required.
					? Type extends {[Property in Key]: Type[Property]} ? Optional extends true ? false : true : Optional
					: false
				: never;

/**
Finds the keys of `BaseType` that the terminal paths name for deep setters, matching numeric, string, and enum spellings, and keeping a numeric key such as `1.2` distinct from a dotted string path such as `'1.2'`.
*/
export type DeepTerminalKeys<KeyPaths, BaseType> = KeyPaths extends `${string}.${string}`
	? never
	: KeyAliases<KeyPaths & PropertyKey> extends infer Keys
		// An enum key and its literal spelling do not intersect, so declared keys are also matched by assignability. A key that an index signature covers is left to the intersection, because `number` is assignable to a numeric enum.
		? (Keys & keyof BaseType) | Extract<keyof OmitIndexSignature<BaseType>, Exclude<Keys, keyof PickIndexSignature<BaseType>>>
		: never;

// Group multiple literal paths once on objects with only declared properties. Index signatures need the original matching rules.
type DescendantPathGroups<BaseType, KeyPaths, StringPaths extends string = Extract<KeyPaths, string>> =
	[IsUnion<StringPaths>, IsStringLiteral<StringPaths>, keyof PickIndexSignature<BaseType>] extends [true, true, never]
		? ObjectSubPaths<StringPaths>
		: never;

/**
Finds the subpaths whose first property matches `Key` in `BaseType`. A declared property is selected on its own, without also changing its covering index signature.
*/
export type DeepSubPaths<KeyPaths, Key, BaseType, Groups = DescendantPathGroups<BaseType, KeyPaths>> =
	[Groups] extends [never] ? MatchDeepSubPaths<KeyPaths, Key, BaseType> : Groups[KeyToString<Key> & keyof Groups];

type MatchDeepSubPaths<KeyPaths, Key, BaseType> = KeyPaths extends `${infer Property}.${infer RestPath}`
	// A noncanonical numeric segment, such as `01`, does not name a number key or an array index.
	? Property extends KeyToString<(Key & string) | MatchingKey<Record<Key & number, unknown>, Property>>
		? Property extends `${keyof OmitIndexSignature<BaseType> & (string | number)}`
			? `${Key & (string | number)}` extends Property
				? RestPath
				: never
			: RestPath
		// A non-literal segment also selects each key assignable to its native template pattern.
		: Extract<KeyToString<Key>, Property> extends never
			? never
			: RestPath
	: never;

/**
Builds the non-distributive view of fields shared by all union members. When an index signature supplies a named field without declaring it, the field stays optional.
*/
export type SharedFieldShape<OriginalUnion, Union = NormalizeNumericKeys<OriginalUnion>> = [KeysOfUnion<PickIndexSignature<OriginalUnion>>] extends [never]
	? Pick<Union, keyof Union>
	: SharedIndexedFieldShape<OriginalUnion, Union, KeysOfUnion<OmitIndexSignature<Union>> & keyof Union>;

type SharedIndexedFieldShape<
	OriginalUnion,
	Union,
	RevealedKeys extends keyof Union,
	// Check original declarations because normalizing a numeric template index can synthesize a named position.
	OptionalKeys extends keyof Union = Exclude<RevealedKeys, keyof WithKeyAliases<OmitIndexSignature<OriginalUnion>>>,
> =
	// An index signature can supply a value for a named field without guaranteeing its presence.
	Pick<Union, Exclude<keyof Union, OptionalKeys>>
	& Pick<Union, Exclude<RevealedKeys, OptionalKeys>>
	& Partial<Pick<Union, OptionalKeys>>;

/**
Use an existing numeric key for its exact canonical string spelling, so merging cannot drop duplicate aliases. Leave other unions as is to preserve index signatures.
*/
export type NormalizeNumericKeys<
	Union,
	Keys extends PropertyKey = KeysOfUnion<Union>,
	// Look at the declared keys when a broad string index can hide a literal alias.
	AllKeys extends PropertyKey = string extends Keys ? KeysOfUnion<OmitIndexSignature<Union>> : Keys,
> =
	IsNumericLiteral<ExistingNumericKey<AllKeys, AllKeys>> extends true
		? Union extends unknown
			? {[Key in keyof Union as
				ExistingNumericKey<Key, AllKeys> extends infer NumericKey extends number
					? NumericKey | Exclude<Key, `${NumericKey}`>
					: never
				]: Union[Key]}
			: never
		: Union;

/**
Get the key in `AllKeys` that the numeric string spelling `Key` names. A `number` index signature covers every numeric key.
*/
type ExistingNumericKey<Key, AllKeys> =
	StringToNumber<Extract<Key, `${number}`>> extends infer NumberKey
		// Compare the string spellings, because `number` is assignable to a numeric enum.
		? `${number}` extends `${AllKeys & number}` ? NumberKey : Extract<AllKeys, NumberKey>
		: never;

export {};
