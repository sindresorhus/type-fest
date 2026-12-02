import type {MatchingKey} from './matching-key.d.ts';
import type {KeyToString} from './internal/string.d.ts';
import type {PickIndexSignature} from './pick-index-signature.d.ts';
import type {IsAny} from './is-any.d.ts';
import type {TupleToObject} from './tuple-to-object.d.ts'; // For `@link`

/**
Convert an object with consecutive numeric keys starting at zero into a tuple.

Useful for recovering ordered parameter or schema types after transforming the properties of an object created with {@link TupleToObject}.

The object must have a finite set of required, consecutive keys, with no extra properties. Non-negative integer keys and their canonical string forms (such as `0` and `'0'`) are accepted. Unsupported objects, including arrays and objects with index signatures or optional properties, produce `never`. An object type with no known keys produces `[]`, including the broad `object` type.

The result is mutable, even for readonly properties. Property value types are preserved without recursive conversion. Distributes over object unions, discarding unsupported members; `any` produces `any` and `never` produces `never`.

@example
```
import type {ObjectToTuple} from 'type-fest';

type ParameterSchema = {0: {type: string}; 1: {type: number}};
type ParameterTypes = {[Key in keyof ParameterSchema]: ParameterSchema[Key]['type']};
type Arguments = ObjectToTuple<ParameterTypes>;
//=> [string, number]

type ReadonlyProperties = ObjectToTuple<{readonly '0': string; readonly '1': boolean}>;
//=> [string, boolean]

type MissingPosition = ObjectToTuple<{0: string; 2: boolean}>;
//=> never
```

@category Object
@category Array
*/
export type ObjectToTuple<ObjectType extends object> = IsAny<ObjectType> extends true
	? any
	: ObjectType extends unknown
		// An index signature does not guarantee a required position. Reject index signatures and optional properties before traversal.
		? [keyof PickIndexSignature<ObjectType>, ObjectType] extends [never, Required<ObjectType>]
			? ObjectToTupleHelper<ObjectType>
			: never
		: never;

// Read consecutive required positions, then reject any keys that the result did not cover.
// This keeps the original object available without rebuilding it at each step.
type ObjectToTupleHelper<ObjectType extends object, Result extends unknown[] = [], Key extends keyof ObjectType = MatchingKey<ObjectType, Result['length']>> =
	[Key] extends [never]
		? [keyof ObjectType, KeyToString<keyof ObjectType>] extends [string | number, keyof Result & `${number}`] ? Result : never
		: ObjectToTupleHelper<ObjectType, [...Result, ObjectType[Key]]>;

export {};
