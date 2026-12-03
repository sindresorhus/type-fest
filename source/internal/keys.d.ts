import type {IsNever} from '../is-never.d.ts';
import type {OmitIndexSignature} from '../omit-index-signature.d.ts';
import type {PickIndexSignature} from '../pick-index-signature.d.ts';
import type {UnknownArray} from '../unknown-array.d.ts';
import type {IsIndexSignatureKey} from './index-signature.d.ts';
import type {KeyToString} from './string.d.ts';

/**
Resolves a key for an unconstrained base type, including the primitives supported by `PropertyValue`.
*/
export type MatchingKeyOf<ObjectType, Key extends PropertyKey> =
	Key extends keyof ObjectType
		? Key
		: KeyToString<Key> extends keyof ObjectType
			? KeyToString<Key>
			: Key extends `${infer NumberKey extends number}`
				// A numeric-looking string names a number key only when its spelling survives the conversion.
				? `${NumberKey}` extends Key
					? NumberKey extends keyof ObjectType
						? NumberKey
						: never
					: never
				: never;

// Returns `never` if the key or property is not jsonable without testing whether the property is required or optional otherwise return the key.
type BaseKeyFilter<Type, Key extends keyof Type> = Key extends symbol
	? never
	: Type[Key] extends symbol
		? never
		/*
		An object with only a `name` property can accept a function without being callable itself.
		Check for actual functions in the property's type instead of whether a function fits that type, so optional records and interfaces are kept while unions containing functions are still omitted.
		See: https://github.com/sindresorhus/type-fest/issues/657
		*/
		: Extract<Type[Key], Function> extends never
			? Key
			: never;

/**
Returns the key if its property is JSON-able and cannot be `undefined`, otherwise `never`. An `any` or `unknown` property is kept.
*/
export type DefinedKeyFilter<Type, Key extends keyof Type> = Key extends symbol
	// A symbol key is checked first, because the `any` and `unknown` branch returns the key without `BaseKeyFilter`.
	? never
	// `unknown` is only assignable to `any` and `unknown`.
	: unknown extends Type[Key]
		? Key
		: undefined extends Type[Key]
			? never
			// Only `never` gets here.
			: Type[Key] extends undefined
				? never
				: BaseKeyFilter<Type, Key>;

/**
Returns the key if its property is JSON-able and can be `undefined`, but is not only `undefined`, otherwise `never`. An `any` or `unknown` property is not included, because `DefinedKeyFilter` keeps it.
*/
export type OptionalKeyFilter<Type, Key extends keyof Type> = unknown extends Type[Key]
	? never
	: undefined extends Type[Key]
		? Type[Key] extends undefined
			? never
			: BaseKeyFilter<Type, Key>
		: never;

/**
Projects the selected keys as required properties, preserving readonly modifiers.
*/
export type RequireAll<ObjectType, KeysType extends keyof ObjectType> = {[Key in KeysType]-?: ObjectType[Key]};

/**
Keep one spelling of each property in the given keys, because a mapped type drops a property that two different key types name. A string enum key becomes its string value, and the string spelling of a numeric key is removed when the numeric key is present.

@example
```
enum Field {
	Name = 'name',
}

type Keys = DeduplicatedKeys<0 | '0' | Field.Name | 'name'>;
//=> 0 | 'name'
```
*/
export type DeduplicatedKeys<Keys extends PropertyKey> = Exclude<KeyToString<Keys & string> | Exclude<Keys, string>, `${Keys & number}`>;

/**
Returns the keys of `Type` that are not in `Keys`.

For an array, only the indices of its elements are returned, so that the type stays an array instead of becoming an object with its methods as keys.

@example
```
type Object = KeysExcept<{a: 1; b: 2; c: 3}, 'a'>;
//=> 'b' | 'c'

type Tuple = KeysExcept<[string, number, boolean], 0>;
//=> '1' | '2'
```
*/
export type KeysExcept<Type, Keys> = Type extends UnknownArray
	? Exclude<keyof Type & `${number}`, `${Keys & (string | number)}`>
	// Normalize numeric enum keys to their literal values, because `number` is assignable to an enum and must not remove the entire index signature.
	: Exclude<keyof Type, KeySelector<Keys> | MatchingNamedNumericKeys<Type, KeySelector<Keys>>>;

/**
Resolves numeric selectors to a named property, including the canonical alternate spelling. A covering index signature cannot hide the declared key.
*/
export type MatchingNamedNumericKeys<Type, Keys> = MatchingKeyOf<OmitIndexSignature<Type>, Extract<Keys, number | `${number}`>> & keyof Type;

/**
Resolves an alternate spelling of a literal numeric key covered by an index signature. Broad selectors keep their own domains.
*/
type MatchingIndexedNumericKeys<Type, Keys> = Keys extends number | `${number}`
	? IsIndexSignatureKey<Keys> extends false
		? MatchingKeyOf<PickIndexSignature<Type>, Exclude<Keys, keyof Type>> & keyof Type
		: never
	: never;

/**
Resolves selected properties for checks that require or forbid their presence.
*/
export type KeysForPresenceCheck<Type, Keys> =
	| (Keys & keyof Type)
	| MatchingNamedNumericKeys<Type, Keys>
	| MatchingIndexedNumericKeys<Type, Keys>;

/**
Returns the canonical numeric spelling of the mapped `Key` when the selector `Keys` names it, or `never`.

A mapped type hands tuple elements over under their string form, so `'0'` must match a selector of `0`. Index signatures keep their own domains. Other numeric-looking names, such as `'01'`, stay distinct.
*/
export type SelectedKeyAlias<Keys, Key> = Key extends number | `${number}`
	? IsIndexSignatureKey<Key> extends true
		? never
		: MatchingKeyOf<Record<Keys & PropertyKey, never>, Key>
	: never;

// A numeric selector can name a property declared with the canonical string spelling, or the reverse.
export type IsSelectedKey<Key, DirectKeys, Aliases> = Key extends DirectKeys
	? true
	: IsNever<SelectedKeyAlias<Aliases, Key>> extends true ? false : true;

/**
Returns the keys of `Type` that the given `Keys` select.

A string enum member also selects the declared key with its value's name. A numeric enum member selects the declared key with its value, but not a `number` index signature. It is matched by its value, because `number` is assignable to a numeric enum.

@example
```
enum Index {
	Zero,
	One,
}

type Keys = SelectedKeys<{[key: number]: string; 0: string; 1: string}, Index.One>;
//=> 1
```
*/
export type SelectedKeys<Type, Keys> =
	| (KeySelector<Keys> & keyof Type)
	// Match declared numeric keys by their values as well. The values are compared instead of the enum members, because `number` is assignable to a numeric enum.
	// The `keyof Type` filter is on the `Type` side, because nesting it around the `Keys` side makes type-checking run out of memory when `Keys` is an unresolved generic.
	| Extract<KeySelector<Keys>, Extract<KeySelector<keyof Type & number>, keyof Type>>;

/**
Preserves a declared string key when a selection also contains an enum member with the same value. Mapped types that add properties to `Type` would otherwise include both key types.
*/
export type PreferDeclaredStringKeys<Type, Keys extends keyof Type> = Keys extends string
	? `${Keys}` extends keyof Type & keyof OmitIndexSignature<Type>
		? `${Keys}`
		: Keys
	: Keys;

/**
Replaces a numeric enum member with its value, and adds the value's name of a string enum member.
*/
export type KeySelector<Key> =
	Key extends unknown // To distribute `Key`
		// A wide key, such as `number` or `string & {}`, is kept as is.
		? IsIndexSignatureKey<Key & PropertyKey> extends true
			? Key
			: Key extends number
				? `${Key}` extends `${infer Value extends number}` ? Value : Key
				: Key | KeyToString<Key & string>
		: never;

/**
Adds numeric key aliases to each element before finding the common keys of their union.
*/
export type WithKeyAliases<Item extends object> = Item extends unknown
	? {[Key in keyof Item | `${keyof Item & number}` | MatchingKeyOf<Record<number, unknown>, keyof Item & string>]: unknown}
	: never;

// Only broad selectors can hide the spelling of a named property in `keyof`.
type SignatureKeys<Keys extends PropertyKey> = Keys extends unknown
	? IsIndexSignatureKey<Keys> extends true ? Keys : never
	: never;

/**
Read named properties covered by the selected index signatures, so their declared values and optionality are not lost when indexing with the broad key.
*/
export type IndexCoveredNamedValues<ObjectType, Keys extends PropertyKey, Signatures = SignatureKeys<Keys>> = [Signatures] extends [never]
	? never
	: ObjectType extends unknown
		? DeclaredValues<OmitIndexSignature<ObjectType>, Signatures>
		: never;

type DeclaredValues<ObjectType, Keys, NumericKeys = Extract<Keys, number | `${number}`>> = ObjectType[
	keyof {[Key in keyof ObjectType as IsSelectedKey<Key, Keys, NumericKeys> extends true ? Key : never]: never}
];

export {};
