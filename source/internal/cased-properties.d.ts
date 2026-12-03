import type {CamelCase} from '../camel-case.d.ts';
import type {DelimiterCase} from '../delimiter-case.d.ts';
import type {PascalCase} from '../pascal-case.d.ts';
import type {ScreamingSnakeCase} from '../screaming-snake-case.d.ts';
import type {UnknownArray} from '../unknown-array.d.ts';
import type {WordsOptions} from '../words.d.ts';
import type {IsArrayOfUnknownLength} from './array.d.ts';
import type {FunctionValue} from './function.d.ts';
import type {NonRecursiveType} from './type.d.ts';

/**
The casing applied to property keys. Accepts camel case, pascal case, screaming snake case, or a delimiter case such as `{delimiter: '-'}`.
*/
export type PropertyCasing = 'camel' | 'pascal' | 'screamingSnake' | {delimiter: string};

/**
Converts one key to the given casing.
*/
type CaseKey<Key, Casing extends PropertyCasing, Options extends WordsOptions> =
	Casing extends 'camel'
		? CamelCase<Key, Options>
		: Casing extends 'pascal'
			? PascalCase<Key, Options>
			: Casing extends 'screamingSnake'
				? ScreamingSnakeCase<Key, Options>
				: Casing extends {delimiter: infer Delimiter extends string}
					? DelimiterCase<Key, Delimiter, Options>
					: never;

/**
Converts top-level property keys while preserving their values. Functions, arrays, and objects with no public keys pass through unchanged.
*/
export type CasedProperties<Value, Casing extends PropertyCasing, Options extends WordsOptions> =
	Value extends FunctionValue | UnknownArray
		? Value
		// An object with no public keys passes through. Anything else goes through the homomorphic map, which also returns `null` and `undefined` as they are.
		: (Value extends object ? [keyof Value] extends [never] ? true : false : false) extends true
			? Value
			// The mapped type is inline so that hovers and errors show the converted keys, not a helper name.
			: {[Key in keyof Value as CaseKey<Key, Casing, Options>]: Value[Key]};

/**
The shared walker behind `CamelCasedPropertiesDeep`, `PascalCasedPropertiesDeep`, `ScreamingSnakeCasedPropertiesDeep` and `DelimiterCasedPropertiesDeep`. Converts the keys of every object it finds, and rebuilds arrays, tuples, maps and sets around their converted contents.

Options are forwarded to the scalar casing types, which resolve their own defaults.
*/
export type CasedPropertiesDeep<Value, Casing extends PropertyCasing, Options extends WordsOptions> =
	Value extends NonRecursiveType
		? Value
		: Value extends UnknownArray
			? IsArrayOfUnknownLength<Value> extends false
				// A homomorphic mapped type keeps the length, the optional elements, the rest element and `readonly`, without a recursion step per element.
				? {[Key in keyof Value]: CasedPropertiesDeep<Value[Key], Casing, Options>}
				// An array of unknown length is rebuilt directly, because mapping it makes a recursive element type, such as `JsonValue`, infinitely deep.
				: Value extends unknown[]
					? Array<CasedPropertiesDeep<Value[number], Casing, Options>>
					: ReadonlyArray<CasedPropertiesDeep<Value[number], Casing, Options>>
			: Value extends Map<infer KeyType, infer ValueType>
				? Map<CasedPropertiesDeep<KeyType, Casing, Options>, CasedPropertiesDeep<ValueType, Casing, Options>>
				: Value extends ReadonlyMap<infer KeyType, infer ValueType>
					? ReadonlyMap<CasedPropertiesDeep<KeyType, Casing, Options>, CasedPropertiesDeep<ValueType, Casing, Options>>
					: Value extends WeakMap<infer KeyType, infer ValueType>
						? WeakMap<CasedPropertiesDeep<KeyType, Casing, Options>, CasedPropertiesDeep<ValueType, Casing, Options>>
						: Value extends Set<infer Item>
							? Set<CasedPropertiesDeep<Item, Casing, Options>>
							: Value extends ReadonlySet<infer Item>
								? ReadonlySet<CasedPropertiesDeep<Item, Casing, Options>>
								: Value extends WeakSet<infer Item>
									? WeakSet<CasedPropertiesDeep<Item, Casing, Options>>
									: Value extends object
										? keyof Value extends never
											// A mapped type would erase non-public members on a class with no public keys.
											? Value
											: {[Key in keyof Value as CaseKey<Key, Casing, Options>]: CasedPropertiesDeep<Value[Key], Casing, Options>}
										: Value;

export {};
