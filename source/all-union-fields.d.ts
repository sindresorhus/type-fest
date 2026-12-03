import type {IsIndexSignatureKey} from './internal/index-signature.d.ts';
import type {MatchingKeyOf} from './internal/keys.d.ts';
import type {UnknownCollection} from './unknown-collection.d.ts';
import type {OmitIndexSignature} from './omit-index-signature.d.ts';
import type {PickIndexSignature} from './pick-index-signature.d.ts';
import type {NonRecursiveType, SimplifyObject} from './internal/index.d.ts';
import type {ReadonlyKeysOf} from './readonly-keys-of.d.ts';
import type {KeysOfUnion} from './keys-of-union.d.ts';
import type {SharedUnionFields} from './shared-union-fields.d.ts';
import type {ValueOf} from './value-of.d.ts'; // For `@link`
import type {IsReadonlyProperty, KeyAliases, NormalizeNumericKeys} from './internal/object.d.ts';

/**
Create a type with all fields from a union of object types.

If a named field has a value that conflicts with another member's index signature, a union member with that value is not assignable to the result. For example, `{mode: 'auto'}` is not assignable to `AllUnionFields<Record<string, number> | {mode: 'auto'}>` because the string index still requires numeric values.

Use-cases:
- You want a safe object type where each key exists in the union object.
- You want to merge the values of an object into one object type.

@example
```
import type {AllUnionFields} from 'type-fest';

type Cat = {
	name: string;
	type: 'cat';
	catType: string;
};

type Dog = {
	name: string;
	type: 'dog';
	dogType: string;
};

function displayPetInfo(petInfo: Cat | Dog) {
	// typeof petInfo =>
	// {
	// 	name: string;
	// 	type: 'cat';
	// 	catType: string;
	// } | {
	// 	name: string;
	// 	type: 'dog';
	// 	dogType: string;
	// }

	console.log('name:', petInfo.name);
	console.log('type:', petInfo.type);

	// TypeScript complains about `catType` and `dogType` not existing on type `Cat | Dog`.
	// @ts-expect-error
	console.log('animal type:', petInfo.catType ?? petInfo.dogType);
}

function displayPetInfoWithAllUnionFields(petInfo: AllUnionFields<Cat | Dog>) {
	// typeof petInfo =>
	// {
	// 	name: string;
	// 	type: 'cat' | 'dog';
	// 	catType?: string;
	// 	dogType?: string;
	// }

	console.log('name:', petInfo.name);
	console.log('type:', petInfo.type);

	// No TypeScript error.
	console.log('animal type:', petInfo.catType ?? petInfo.dogType);
}
```

Combine it with {@link ValueOf} to merge the values of an object. A key that is in every value is required, and a key that is in only some of the values is optional.

@example
```
import type {AllUnionFields, ValueOf} from 'type-fest';

const steps = {
	install: {title: 'Install the app'},
	login: {title: 'Log in', description: 'Use your GitHub account'},
	finish: {title: 'Done'},
};

type Step = AllUnionFields<ValueOf<typeof steps>>;
//=> {title: string; description?: string}
```

Note: If one union member has a string enum key and another member has a plain string key with the same value, that field is left out of the result. Use the same spelling in every member.

@see {@link SharedUnionFields}

@category Object
@category Union
*/
export type AllUnionFields<Union> =
	Extract<Union, NonRecursiveType | UnknownCollection> extends infer SkippedMembers
		? SkippedMembers | IncludeObjectFields<Exclude<Union, SkippedMembers>>
		: never;

// Shared fields already carry the combined modifiers. Only fields that some members lack need another pass.
type IncludeObjectFields<
	OriginalUnion,
	Union = NormalizeNumericKeys<OriginalUnion>,
	Keys = KeysOfUnion<Union>,
	IndexKeys = KeysOfUnion<PickIndexSignature<Union>>,
	ReadonlyKeys = ReadonlyKeysOf<Extract<Union, object>>,
> =
	[Keys, IndexKeys] extends [keyof Union, never]
		? SharedUnionFields<OriginalUnion>
		: SimplifyObject<
			// Include fields that are common in all union members.
			SharedUnionFields<OriginalUnion>
			// Include readonly fields present in any union member.
			& {readonly [Key in ReadonlyKeys & PropertyKey]?: FieldValue<Union, Key>}
			// Include remaining fields that are neither common nor readonly.
			& {[Key in Exclude<Keys, ReadonlyKeys | keyof Union> & PropertyKey]?: FieldValue<Union, Key>}
			& ([IndexKeys] extends [never] ? unknown : NonSharedDeclaredFields<Union>)
		>;

/**
Preserve named fields that disappeared from `KeysOfUnion` under an index signature and are not shared by every member.
*/
type NonSharedDeclaredFields<Union, Keys extends PropertyKey = Exclude<KeysOfUnion<OmitIndexSignature<Union>>, KeyAliases<keyof Union>>> =
	{readonly [Key in Keys as true extends ReadonlyFieldInUnion<Union, Key> ? Key : never]?: DeclaredFieldValue<Union, Key>}
	& {[Key in Keys as true extends ReadonlyFieldInUnion<Union, Key> ? never : Key]?: DeclaredFieldValue<Union, Key>};

// Read the actual modifier of each contributor before an index signature can absorb a named key.
type ReadonlyFieldInUnion<Union, Key extends PropertyKey> = Union extends unknown
	? IsReadonlyAtKey<Union, FieldKey<Union, Key>>
	: never;

type IsReadonlyAtKey<Type, Key extends keyof Type> = Key extends unknown ? IsReadonlyProperty<Type, Key> : never;

// Read declared values so an optional contributor does not make an explicit `undefined` valid by itself.
type DeclaredFieldValue<Union, Key extends PropertyKey> = Union extends unknown
	? ReadField<Required<Union>, FieldKey<Union, Key>>
	: never;

/**
Get the values of the members that have the given key. Unlike `ValueOf`, a broad key, like `string`, reads only the members whose index signatures cover it and not the named properties it covers, so each index signature of the result keeps the values of its own index domain.
*/
type FieldValue<Union, Key extends PropertyKey> = Union extends unknown
	? ReadField<Union, FieldKey<Union, Key>>
	: never;

type ReadField<Type, Key extends keyof Type> = Key extends unknown ? Type[Key] : never;

// A named numeric key can also read a contributor through its other spelling. Broad domains keep their own index values.
type FieldKey<Type, Key extends PropertyKey> = Key extends keyof Type
	? Key
	: Key extends number | `${number}`
		? IsIndexSignatureKey<Key> extends true ? never : MatchingKeyOf<Type, Key>
		: never;

export {};
