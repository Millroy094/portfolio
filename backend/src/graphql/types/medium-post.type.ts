import { Field, InputType, ObjectType } from "type-graphql";

@ObjectType("MediumPost")
@InputType("MediumPostInput")
export class MediumPostType {
  @Field(() => String)
  title!: string;

  @Field(() => String)
  link!: string;

  @Field(() => String, { nullable: true })
  description?: string;

  @Field(() => String, { nullable: true })
  imageUrl?: string;

  @Field(() => String, { nullable: true })
  publishedAt?: string;
}
