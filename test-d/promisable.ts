import {expectTypeOf} from 'nz';
import type {Promisable} from '../index.d.ts';

declare const promisable: Promisable<string>;
expectTypeOf(promisable).toBe<PromiseLike<string> | string>();

declare function resolve<Value>(value: Promisable<Value>): Promise<Awaited<Value>>;

expectTypeOf(await resolve('cached' as const)).toBe<'cached'>();
expectTypeOf(await resolve(Promise.resolve('loaded' as const))).toBe<'loaded'>();
declare const thenable: PromiseLike<{id: number}>;
expectTypeOf(await resolve(thenable)).toBe<{id: number}>();
expectTypeOf<Promisable<unknown>>().toBe<unknown>();
expectTypeOf<Promisable<any>>().toBe<any>();
expectTypeOf<Promisable<never>>().toBe<PromiseLike<never>>();
