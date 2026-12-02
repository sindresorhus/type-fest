/**
Checks whether a key describes an index signature instead of a named property. A signature permits an object with no properties, while a named property must exist in the record.
*/
export type IsIndexSignatureKey<Key extends PropertyKey> = {} extends Record<Key, never> ? true : false;

export {};
