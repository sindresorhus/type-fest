import type {IsAny} from '../is-any.d.ts';
import type {IsReadonlyDeclaredProperty} from './object.d.ts';

type PropertyModifier = 'optional' | 'required' | 'readonly' | 'writable';

/**
Finds keys with the given modifier in each union member. Each mapped key belongs to the member currently being examined.
*/
export type KeysWithModifier<Type extends object, Modifier extends PropertyModifier> =
	IsAny<Type> extends true
		// An any object has every key, and no key is optional or readonly.
		? Modifier extends 'optional' | 'readonly' ? never : keyof Type
		: Type extends unknown
			// Intersect with keyof Type to keep generic results constrained to the member's own keys.
			? (keyof {[Key in keyof Type as SelectKey<Type, Key, Modifier>]: never}) & keyof Type
			: never;

type SelectKey<Type, Key extends keyof Type, Modifier extends PropertyModifier> =
	Modifier extends 'readonly' | 'writable'
		? IsReadonlyDeclaredProperty<Type, Key> extends true
			? Modifier extends 'readonly' ? Key : never
			: Modifier extends 'writable' ? Key : never
		: Type extends Record<Key, Type[Key]>
			? Modifier extends 'required' ? Key : never
			: Modifier extends 'optional' ? Key : never;

export {};
