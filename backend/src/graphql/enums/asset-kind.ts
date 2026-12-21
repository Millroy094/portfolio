import { registerEnumType } from "type-graphql";

export enum AssetKind {
  AVATAR = "avatars",
  BADGE = "badges",
}

registerEnumType(AssetKind, { name: "AssetKind" });
