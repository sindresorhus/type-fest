import type {ValueOf} from './value-of.d.ts';

/**
Create a union of types that share a common discriminant property.

When `UnionMembers` is a union of dictionaries, the result includes the variants from each dictionary.

Use-case: A shorter way to declare tagged unions with multiple members.

@example
```
import type {TaggedUnion} from 'type-fest';

type Tagged<Fields extends Record<string, Record<string, unknown>>> = TaggedUnion<'type', Fields>;

// The TaggedUnion utility reduces the amount of boilerplate needed to create a tagged union with multiple members, making the code more concise.
type EventMessage = Tagged<{
	OpenExternalUrl: {
		url: string;
		id: number;
		language: string;
	};
	ToggleBackButtonVisibility: {
		visible: boolean;
	};
	PurchaseButtonPressed: {
		price: number;
		time: Date;
	};
	NavigationStateChanged: {
		navigation?: string;
	};
}>;

// Here is the same type created without this utility.
type ManualEventMessage =
	| {
		type: 'OpenExternalUrl';
		url: string;
		id: number;
		language: string;
	}
	| {type: 'ToggleBackButtonVisibility'; visible: boolean}
	| {type: 'PurchaseButtonPressed'; price: number; time: Date}
	| {type: 'NavigationStateChanged'; navigation?: string};
```

@category Utilities
*/
// The direct lookup keeps construction from a generic name and payload assignable. ValueOf adds the variants from keys held by only some dictionaries.
export type TaggedUnion<
	TagKey extends string,
	UnionMembers extends Record<string, Record<string, unknown>>,
> = TaggedMembers<TagKey, UnionMembers>[keyof UnionMembers] | ValueOf<TaggedMembers<TagKey, UnionMembers>>;

type TaggedMembers<TagKey extends string, UnionMembers> = {
	// An optional dictionary entry contributes a variant, not an undefined union member.
	[Name in keyof UnionMembers]-?: {[Key in TagKey]: Name} & UnionMembers[Name];
};

export {};
