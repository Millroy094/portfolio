import { Field, ObjectType } from "type-graphql";

@ObjectType("Badge")
export class BadgeType {
  @Field(() => String)
  key!: string;

  @Field(() => String)
  label!: string;

  @Field(() => String, { nullable: true })
  url?: string;
}
