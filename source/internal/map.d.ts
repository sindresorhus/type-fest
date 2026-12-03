/**
Reads a map's key and value types together, preserving their relationship in a union of maps. Callers handle `any` before projecting one position, so a generic read keeps the type from its constraint.
*/
// ReadonlyMap also matches Map. Check it first because bivariant WeakMap methods can match a regular map and narrow its key to WeakKey.
export type MapEntryTypes<MapType> = MapType extends ReadonlyMap<infer Key, infer Value>
	? [Key, Value]
	: MapType extends WeakMap<infer Key, infer Value>
		? [Key, Value]
		: never;

export {};
