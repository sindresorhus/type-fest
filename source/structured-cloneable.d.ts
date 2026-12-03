import type {ReadonlyDate} from './readonly-date.d.ts';
import type {TypedArray} from './typed-array.d.ts';
import type {FindGlobalInstanceType} from './find-global-type.d.ts';

type StructuredCloneablePrimitive =
	| string
	| number
	| bigint
	| boolean
	| null
	| undefined
	| Boolean
	| Number
	| String
	// The algorithm serializes a `[[BigIntData]]` platform object in the same step as the other three wrappers, so `structuredClone` hands one back rather than throwing.
	| BigInt;

// An empty platform declaration would make every object match, including functions.
type SpecificPlatformData<Value> = Value extends unknown ? object extends Value ? never : Value : never;

// Check each global before an opaque instance type can absorb the other members of the union.
type StructuredCloneablePlatformData<Name extends string> = Name extends unknown ? SpecificPlatformData<FindGlobalInstanceType<Name>> : never;

type StructuredCloneableData =
	| ArrayBuffer
	| SharedArrayBuffer
	| DataView
	| Date
	| ReadonlyDate
	| Error
	| RegExp
	| TypedArray
	| StructuredCloneablePlatformData<
	// DOM or Node types
		| 'Blob'
		| 'File'
	// DOM exclusive types
		| 'AudioData'
		| 'CropTarget'
		| 'CryptoKey'
		| 'DOMException'
		| 'DOMMatrix'
		| 'DOMMatrixReadOnly'
		| 'DOMPoint'
		| 'DOMPointReadOnly'
		| 'DOMQuad'
		| 'DOMRect'
		| 'DOMRectReadOnly'
		| 'EncodedAudioChunk'
		| 'EncodedVideoChunk'
		| 'FileList'
		| 'FileSystemDirectoryHandle'
		| 'FileSystemFileHandle'
		| 'FileSystemHandle'
		| 'GPUCompilationInfo'
		| 'GPUCompilationMessage'
		| 'ImageBitmap'
		| 'ImageData'
		| 'RTCCertificate'
		| 'RTCEncodedAudioFrame'
		| 'RTCEncodedVideoFrame'
		| 'VideoFrame'
	>;

type StructuredCloneableCollection =
	| readonly StructuredCloneable[]
	| ReadonlyMap<StructuredCloneable, StructuredCloneable>
	| ReadonlySet<StructuredCloneable>
	| {readonly [key: string]: StructuredCloneable; readonly [key: number]: StructuredCloneable};

/**
Matches a value that can be losslessly cloned using `structuredClone`.

Note:
- Custom error types will be cloned as the base `Error` type
- A cloned `SharedArrayBuffer` shares its backing memory with the original
- A platform type is included only if its declaration distinguishes its instances from arbitrary objects.

@see https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Structured_clone_algorithm

@example
```
import type {StructuredCloneable} from 'type-fest';

class CustomClass {}

const error = {
	custom: new CustomClass(),
	// @ts-expect-error
} satisfies StructuredCloneable;

const good = {
	number: 3,
	date: new Date(),
	map: new Map<string, number>(),
} satisfies StructuredCloneable;

const clonedGood = structuredClone(good);
//=> {number: number; date: Date; map: Map<string, number>}
```

@category Structured clone
*/
export type StructuredCloneable = StructuredCloneablePrimitive | StructuredCloneableData | StructuredCloneableCollection;

export {};
