import type {IsAny} from '../is-any.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {IsReadonlyArray} from '../is-readonly-array.d.ts';
import type {UnknownArray} from '../unknown-array.d.ts';
import type {KeySelector, SelectedKeyAlias, SelectedKeys} from './keys.d.ts';
import type {SimplifyObject} from './object.d.ts';
import type {UnwrapPathBrand} from './string.d.ts';
import type {CallSignatureOf} from './type.d.ts';

type KeyModifier = 'optional' | 'required' | 'readonly';

/**
Changes the modifier of selected keys, preserving call signatures and tuple shapes.
*/
export type SetKeyModifier<BaseType, Keys, Modifier extends KeyModifier> =
	// The call signature is rebuilt per member, so a union of callables does not mix their signatures.
	BaseType extends unknown
		? CallSignatureOf<BaseType> & SetMemberKeyModifier<BaseType, UnwrapPathBrand<Keys>, Modifier>
		: never;

type SetMemberKeyModifier<BaseType, Keys, Modifier extends KeyModifier> =
	BaseType extends UnknownArray // To distribute `BaseType` when it is a union type.
		// `any` takes both branches of the array check, so its array branch is dropped to leave just the object branch.
		? IsAny<BaseType> extends true
			? never
			// `readonly` applies to a whole tuple, not to individual elements, so the tuple becomes readonly when any key is given.
			: Modifier extends 'readonly'
				? IsNever<Keys & keyof BaseType> extends true
					? BaseType
					: Readonly<BaseType>
				// Returned as is, since rebuilding the array would drop non-index members, such as the tag of a `Tagged` array.
				: IsNever<Keys> extends true
					? BaseType
					// Only index keys are handled as tuple elements. Other keys, such as an extra property of an augmented array, take the object branch.
					: [Keys] extends [number | `${number}`]
						? IsReadonlyArray<BaseType> extends true
							? Readonly<SetArrayOptionality<BaseType, Keys, Modifier>>
							: SetArrayOptionality<BaseType, Keys, Modifier>
						: SetObjectKeyModifier<BaseType, Keys, Modifier>
		: SetObjectKeyModifier<BaseType, Keys, Modifier>;

/**
Changes the modifier of selected object keys and preserves the remaining keys.
*/
export type SetObjectKeyModifier<
	BaseType,
	Keys,
	Modifier extends KeyModifier | 'writable',
	DirectKeys = SelectedKeys<BaseType, Keys>,
	Aliases = KeySelector<Keys>,
> = SimplifyObject<
	// Pick the keys that keep their existing modifiers.
	{[Key in keyof BaseType as IsSelectedKey<Key, DirectKeys, Aliases> extends true ? never : Key]: BaseType[Key]}
	// Apply the requested modifier to the selected keys.
	& ApplyModifier<{[Key in keyof BaseType as IsSelectedKey<Key, DirectKeys, Aliases> extends true ? Key : never]: BaseType[Key]}, Modifier>
>;

// A numeric selector can name a property declared with the canonical string spelling, or the reverse.
type IsSelectedKey<Key, DirectKeys, Aliases> = Key extends DirectKeys
	? true
	: IsNever<SelectedKeyAlias<Aliases, Key>> extends true ? false : true;

/**
Applies the requested modifier to the selected keys.
*/
type ApplyModifier<ObjectType, Modifier extends KeyModifier | 'writable'> = Modifier extends 'optional'
	? Partial<ObjectType>
	: Modifier extends 'required'
		? Required<ObjectType>
		: Modifier extends 'readonly'
			? Readonly<ObjectType>
			: {-readonly [Key in keyof ObjectType]: ObjectType[Key]};

type SetArrayOptionality<BaseType extends UnknownArray, Keys, Modifier extends KeyModifier> = Modifier extends 'optional'
	? SetArrayOptional<BaseType, Keys>
	: SetArrayRequired<BaseType, Keys>;

/**
Makes the tuple elements at the given indices optional, keeping the other elements as they are.
*/
type SetArrayOptional<
	TArray extends UnknownArray,
	Keys,
	Counter extends any[] = [],
	Accumulator extends UnknownArray = [],
> = TArray extends unknown // To distribute `TArray` when it's a union
	? '0' extends keyof TArray
		? TArray extends readonly [(infer First)?, ...infer Rest]
			// Unlike the other array loops, this one has no `any` guard above it, so the check is wrapped in tuples to stop `any` from matching both branches.
			? [TArray] extends [readonly [unknown, ...unknown[]]]
				? `${Counter['length']}` extends `${Keys & (string | number)}` // If the current index needs to be optional
					? SetArrayOptional<Rest, Keys, [...Counter, any], [...Accumulator, First?]>
					: SetArrayOptional<Rest, Keys, [...Counter, any], [...Accumulator, First]>
				: SetArrayOptional<Rest, Keys, [...Counter, any], [...Accumulator, First?]>
			: never // Should never happen, since `[(infer F)?, ...infer R]` is a top-type for arrays.
		// Exit if `TArray` is empty (e.g., []), or `TArray` contains no non-rest elements preceding the rest element (e.g., `[...string[]]` or `[...string[], string]`).
		: [...Accumulator, ...TArray]
	: never; // Should never happen

/**
Remove the optional modifier from the specified keys in an array.
*/
type SetArrayRequired<
	TArray extends UnknownArray,
	Keys,
	// Only required elements are added, so the accumulated length is the current index.
	Accumulator extends UnknownArray = [],
> = TArray extends unknown // For distributing `TArray` when it's a union
	? '0' extends keyof TArray
		? TArray extends readonly [(infer First)?, ...infer Rest]
			// A tuple allows fewer than one element only when its first element is optional. Written in exactly this shape because equivalent ones, such as `[] extends TArray`, are several times slower.
			// Unlike the other array loops, this one has no `any` guard above it, so the check is wrapped in tuples to stop `any` from matching both branches.
			? [TArray] extends [readonly [unknown, ...unknown[]]]
				? SetArrayRequired<Rest, Keys, [...Accumulator, First]>
				: `${Accumulator['length']}` extends `${Keys & (string | number)}` // If the current index needs to be required
					? SetArrayRequired<Rest, Keys, [...Accumulator, First]>
					// If the current element is optional, but it doesn't need to be required,
					// then we can exit early, since no further elements can now be made required.
					: [...Accumulator, ...TArray]
			: never // Should never happen, since `[(infer F)?, ...infer R]` is a top-type for arrays.
		// Exit if `TArray` is empty (e.g., []), or
		// `TArray` contains no non-rest elements preceding the rest element (e.g., `[...string[]]` or `[...string[], string]`).
		: [...Accumulator, ...TArray]
	: never; // Should never happen

export {};
