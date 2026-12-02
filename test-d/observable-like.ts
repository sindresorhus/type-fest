import {expectTypeOf} from 'nz';
import type {ObservableLike, Observer, Unsubscribable} from '../source/globals/index.d.ts';

// eslint-disable-next-line unicorn/no-nonstandard-builtin-properties -- Tests the global `Symbol.observable` declaration.
expectTypeOf(Symbol.observable).toBeAssignableTo<symbol>();

const observable = (null as any) as ObservableLike;

const subscription = observable.subscribe({
	next() {}, // eslint-disable-line @typescript-eslint/no-empty-function
});
expectTypeOf(subscription).toBe<{unsubscribe(): void}>();

observable.subscribe({
	next(value) {
		expectTypeOf(value).toBe<unknown>();
	},
});

const observable2 = (null as any) as ObservableLike<string>;

observable2.subscribe({
	next() {}, // eslint-disable-line @typescript-eslint/no-empty-function
});
observable2.subscribe({
	next(value) {
		expectTypeOf(value).toBe<string>();
	},
});

// A subscriber can accept more value types than the observable actually sends.
expectTypeOf<ObservableLike<string>>().toBeAssignableTo<ObservableLike<unknown>>();
expectTypeOf<ObservableLike<never>>().toBeAssignableTo<ObservableLike<number>>();
expectTypeOf<ObservableLike<any>>().toBeAssignableTo<ObservableLike<string>>();
expectTypeOf<ObservableLike<unknown>>().not.toBeAssignableTo<ObservableLike<string>>();
expectTypeOf<ObservableLike<string | number>>().not.toBeAssignableTo<ObservableLike<string>>();
expectTypeOf<ObservableLike<string>>().not.toBeAssignableTo<ObservableLike<number>>();

// Functions may still take the observer object through method syntax on a concrete implementation.
declare const stringProducer: Omit<ObservableLike<string>, 'subscribe'> & {
	subscribe(observer?: {next?: (value: string) => void}): {unsubscribe(): void};
};
expectTypeOf(stringProducer).toBeAssignableTo<ObservableLike<string>>();

// A subscribable alone has no observable identity.
declare const onlySubscribable: {subscribe(): {unsubscribe(): void}};
expectTypeOf(onlySubscribable).not.toBeAssignableTo<ObservableLike<number>>();

// Some implementations, including xstream, require an observer when subscribing.
type RequiredObserverStream<Value> = {
	subscribe(observer: Partial<Observer<Value>>): Unsubscribable;
	// eslint-disable-next-line unicorn/no-nonstandard-builtin-properties -- Use the declared observable protocol.
	[Symbol.observable](): RequiredObserverStream<Value>;
};
expectTypeOf<RequiredObserverStream<number>>().toBeAssignableTo<ObservableLike<number, true>>();
expectTypeOf<RequiredObserverStream<unknown>>().toBeAssignableTo<ObservableLike<unknown, true>>();
expectTypeOf<RequiredObserverStream<number>>().toBeAssignableTo<ObservableLike<number>>();
expectTypeOf<RequiredObserverStream<string | number>>().not.toBeAssignableTo<ObservableLike<string, true>>();
expectTypeOf<RequiredObserverStream<unknown>>().not.toBeAssignableTo<ObservableLike<string, true>>();
expectTypeOf<ObservableLike<string>>().toBeAssignableTo<ObservableLike<string, true>>();
declare const withRequiredObserver: ObservableLike<string, true>;
expectTypeOf(withRequiredObserver.subscribe({})).toBe<Unsubscribable>();
// @ts-expect-error This observable requires an observer.
withRequiredObserver.subscribe();
expectTypeOf(observable2.subscribe({})).toBe<Unsubscribable>();
expectTypeOf(observable2.subscribe()).toBe<Unsubscribable>();
