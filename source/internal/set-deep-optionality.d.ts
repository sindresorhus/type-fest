import type {KeysOfUnion} from '../keys-of-union.d.ts';
import type {SetOptional} from '../set-optional.d.ts';
import type {SetRequired} from '../set-required.d.ts';
import type {DeepSubPaths, DeepTerminalKeys} from './object.d.ts';
import type {NonRecursiveType} from './type.d.ts';

/**
Transforms descendants before applying all terminal keys together at each level, so the order of paths cannot affect tuple optionality.
*/
export type SetDeepOptionality<BaseType, KeyPaths, Modifier extends 'optional' | 'required'> =
	[KeyPaths] extends [never]
		? BaseType
		: BaseType extends NonRecursiveType
			? BaseType
			: keyof BaseType extends never
				? BaseType
				: SetOptionality<
					{[Key in keyof BaseType]: SetDeepOptionality<BaseType[Key], DeepSubPaths<KeyPaths, Key, BaseType>, Modifier>},
					DeepTerminalKeys<KeyPaths, BaseType>,
					Modifier
				>;

type SetOptionality<BaseType, Keys extends KeysOfUnion<BaseType>, Modifier extends 'optional' | 'required'> =
	// Intermediate nodes only need their descendants transformed, so skip the no-op shallow setter.
	[Keys] extends [never]
		? BaseType
		: Modifier extends 'optional'
			? SetOptional<BaseType, Keys>
			: SetRequired<BaseType, Keys>;

export {};
