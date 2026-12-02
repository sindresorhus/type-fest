declare global {
	// eslint-disable-next-line @typescript-eslint/consistent-type-definitions -- It has to be an `interface` so that it can be merged.
	interface SymbolConstructor {
		readonly observable: symbol;
	}
}

/**
@remarks
The TC39 observable proposal defines a `closed` property, but some implementations (such as xstream) do not as of 10/08/2021.
As well, some guidance on making an `Observable` to not include `closed` property.

@see https://github.com/tc39/proposal-observable/blob/master/src/Observable.js#L129-L130
@see https://github.com/staltz/xstream/blob/6c22580c1d84d69773ee4b0905df44ad464955b3/src/index.ts#L79-L85
@see https://github.com/benlesh/symbol-observable#making-an-object-observable

@category Observable
*/
// eslint-disable-next-line type-fest/require-exported-types
export type Unsubscribable = {
	unsubscribe(): void;
};

/**
@category Observable
*/
type OnNext<ValueType> = (value: ValueType) => void;

/**
@category Observable
*/
type OnError = (error: unknown) => void;

/**
@category Observable
*/
type OnComplete = () => void;

/**
@category Observable
*/
// eslint-disable-next-line type-fest/require-exported-types
export type Observer<ValueType> = {
	next: OnNext<ValueType>;
	error: OnError;
	complete: OnComplete;
};

// Preserve method assignability for implementations that require an observer.
type SubscribeWithOptionalObserver<ValueType> = {
	subscribe(observer?: Partial<Observer<ValueType>>): Unsubscribable;
}['subscribe'];

/**
Matches a value that is like an [Observable](https://github.com/tc39/proposal-observable).

You must import it as a sub-import:

@example
```
import type {ObservableLike} from 'type-fest/globals';
```

@remarks
The TC39 Observable proposal defines 2 forms of `subscribe()`:
1. Three callback arguments: `subscribe(observer: OnNext<ValueType>, onError?: OnError, onComplete?: OnComplete): Unsubscribable;`
2. A single `observer` argument: (as defined below)

But `Observable` implementations have evolved to preferring case 2 and some implementations choose not to implement case 1. Therefore, an `ObservableLike` cannot be trusted to implement the first case. (xstream and hand built observerables often do not implement case 1)

By default, the type allows `subscribe()` without an observer and accepts implementations that require one. To require an observer at the call site and strictly check the value type of the implementation, use `ObservableLike<ValueType, true>`. The observer's callbacks are optional, so you can pass `{}` when you do not need any callbacks.

@see https://github.com/tc39/proposal-observable#observable
@see https://github.com/tc39/proposal-observable/blob/master/src/Observable.js#L246-L259
@see https://benlesh.com/posts/learning-observable-by-building-observable/

@category Observable
*/
// eslint-disable-next-line type-fest/require-exported-types
export type ObservableLike<out ValueType = unknown, RequiresObserver extends boolean = false> = {
	subscribe: RequiresObserver extends true
		? (observer: Partial<Observer<ValueType>>) => Unsubscribable
		: SubscribeWithOptionalObserver<ValueType>;
	// eslint-disable-next-line unicorn/no-nonstandard-builtin-properties -- `Symbol.observable` is declared globally at the top of this file.
	[Symbol.observable](): ObservableLike<ValueType, RequiresObserver>;
};

export {};
