import type {Except} from '../except.d.ts';
import type {If} from '../if.d.ts';
import type {IsAny} from '../is-any.d.ts';
import type {IsNever} from '../is-never.d.ts';
import type {KeysOfUnion} from '../keys-of-union.d.ts';
import type {RequireNone} from '../require-none.d.ts';
import type {DeduplicatedKeys, MatchingNamedNumericKeys, RequireAll} from './keys.d.ts';
import type {KeyAliases} from './object.d.ts';
import type {IfNotAnyOrNever} from './type.d.ts';

type Requirement = 'at-least-one' | 'exactly-one' | 'all-or-none' | 'one-or-none';

/**
Resolve each member's selected keys and apply the requested requirement while keeping unselected properties.
*/
export type RequireKeys<ObjectType, Keys extends PropertyKey, Rule extends Requirement> =
	// Check the owner first so a generic key does not delay an any or never owner.
	IfNotAnyOrNever<ObjectType, {
		ifNot: If<IsNever<Keys>,
			Rule extends `${string}-or-none` ? ObjectType : never,
			RequireKeysByMember<ObjectType, If<IsAny<Keys>, KeysOfUnion<ObjectType>, Keys>, Rule>>;
	}>;

type RequireKeysByMember<ObjectType, Keys extends PropertyKey, Rule extends Requirement> =
	ObjectType extends unknown
		// Intersect the keys after distribution, because keyof a union only has its common keys.
		? RequireMemberKeys<ObjectType, (Keys & keyof ObjectType) | MatchingNamedNumericKeys<ObjectType, Keys>, Keys, Rule>
		: never;

type RequireMemberKeys<ObjectType, MemberKeys extends keyof ObjectType, AllKeys extends PropertyKey, Rule extends Requirement> =
	Rule extends 'all-or-none'
		? (RequireAll<ObjectType, MemberKeys> | RequireNone<MemberKeys>) & Except<ObjectType, MemberKeys>
		: Rule extends 'one-or-none'
			? (ExactlyOneSelected<ObjectType, MemberKeys, MemberKeys> | RequireNone<MemberKeys>)
			& Except<ObjectType, MemberKeys>
			& RequireNone<Exclude<DeduplicatedKeys<AllKeys>, KeyAliases<keyof ObjectType>>>
			// A member without any selected key is left alone when the requirement cannot apply to it.
			: If<IsNever<MemberKeys>, ObjectType,
				Rule extends 'at-least-one'
					? RequireAtLeastOneOfMember<ObjectType, MemberKeys>
					: ExactlyOneSelected<ObjectType, MemberKeys, AllKeys> & Except<ObjectType, MemberKeys>>;

/**
Requires one selected key on a single member and leaves the other selected keys optional.
*/
export type RequireAtLeastOneOfMember<ObjectType, Keys extends keyof ObjectType> = {
	[Key in Keys]-?: RequireAll<ObjectType, Key>;
}[Keys]
& {[Key in Keys]?: ObjectType[Key]} // Keep the other selected properties optional with their original values and modifiers.
& Except<ObjectType, Keys>;

// Forbid keys from other members too when the rule requires exactly one key across the union.
type ExactlyOneSelected<ObjectType, Keys extends keyof ObjectType, ForbiddenKeys extends PropertyKey> =
	{[Key in Keys]: (
		RequireAll<ObjectType, Key>
		// Deduplicate runtime spellings before forbidding the remaining properties.
		& RequireNone<Exclude<DeduplicatedKeys<ForbiddenKeys>, KeyAliases<Key>>>
	)}[Keys];

export {};
