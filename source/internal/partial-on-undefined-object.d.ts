import type {IsUnknown} from '../is-unknown.d.ts';
import type {OmitIndexSignature} from '../omit-index-signature.d.ts';
import type {SimplifyObject} from './object.d.ts';

/**
Makes the source's properties that accept undefined optional. The deep variant supplies already transformed values.
*/
export type PartialOnUndefinedObject<Source, Values extends {[Key in keyof Source]: unknown} = Source> =
	keyof Source extends never
		? Source
		: {[Key in keyof Source as undefined extends Source[Key] ? IsUnknown<Source[Key]> extends true ? never : Key : never]?: Values[Key]} extends infer OptionalProperties
			? keyof OptionalProperties extends never
				// Check the source for nominal members before materializing the potentially recursive values.
				? SimplifyObject<Source> extends Source ? SimplifyObject<Values> : Values
				// Intersect the two parts directly so checking a merge does not eagerly expand recursive values.
				: SimplifyObject<{[Key in keyof Source as Key extends keyof OmitIndexSignature<OptionalProperties> ? never : Key]: Values[Key]} & OptionalProperties>
			: never;

export {};
