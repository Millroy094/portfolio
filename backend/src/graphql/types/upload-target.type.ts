import { Field, ObjectType } from "type-graphql";

@ObjectType("UploadTarget")
export class UploadTarget {
  @Field(() => String)
  key!: string;

  @Field(() => String)
  url!: string;
}
