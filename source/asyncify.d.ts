import type {FunctionParameters} from './function-parameters.d.ts';
import type {HasMultipleCallSignatures} from './has-multiple-call-signatures.d.ts';
import type {IsAny} from './is-any.d.ts';
import type {FunctionFromParameters, JoinOverloads, ReturnFromParameters} from './internal/function.d.ts';
import type {Overloads} from './overloads.d.ts';
import type {SetReturnType} from './set-return-type.d.ts';
import type {UnknownArray} from './unknown-array.d.ts';

/**
Create an async version of the given function type, by boxing the return type in `Promise` while keeping the same parameter types.

Use-case: You have two functions, one synchronous and one asynchronous that do the same thing. Instead of having to duplicate the type definition, you can use `Asyncify` to reuse the synchronous type.

Overloads keep their order and the promise result of each signature, subject to the limitations of {@link Overloads}. If TypeScript infers identical signatures for the last two generic overloads, only the last signature is transformed. See {@link HasMultipleCallSignatures}.

@example
```
import type {Asyncify} from 'type-fest';

// Synchronous function
type Config = {featureFlags: Record<string, boolean>};

declare function loadConfigSync(path: string): Config;

type LoadConfigAsync = Asyncify<typeof loadConfigSync>;
//=> (path: string) => Promise<Config>
```

@category Async
*/
// Distribute before extracting the return type to preserve each union member's signature.
export type Asyncify<Function_ extends (...arguments_: any[]) => any> = Function_ extends unknown
	? HasMultipleCallSignatures<Function_> extends true
		? JoinOverloads<AsyncifyOverloads<Overloads<Function_>>>
		: AsyncifySingleSignature<Function_>
	: never;

type AsyncifySingleSignature<Function_ extends (...arguments_: any[]) => any> = IsAny<Function_> extends true
	? SetReturnType<Function_, Promise<any>>
	: Function_ extends (this: infer Receiver, ...arguments_: infer Arguments extends UnknownArray) => infer Result
		? FunctionFromParameters<Receiver, Arguments, Promise<Awaited<Result>>>
		: never;

type AsyncifyOverloads<Signatures extends UnknownArray> = {
	[Key in keyof Signatures]: Signatures[Key] extends (...arguments_: any) => any
		? AsyncifyOverload<Signatures[Key]>
		: never;
};

// Give receiver-free overloads `this: unknown` explicitly so equal awaited results keep distinct receiver types.
type AsyncifyOverload<Signature extends (...arguments_: any) => any> =
	(this: ThisParameterType<Signature>, ...arguments_: FunctionParameters<Signature>) => Promise<Awaited<ReturnFromParameters<Signature>>>;

export {};
