import { Arg, Authorized, Mutation, Query, Resolver } from "type-graphql";

import { buildAssetKey, getUploadUrl, signedAssetUrl } from "../../services/asset-storage.js";
import { AssetKind } from "../enums/asset-kind.js";
import { UploadTarget } from "../types/upload-target.type.js";

@Resolver()
export class AssetResolver {
  @Query(() => String, { nullable: true })
  async assetUrl(@Arg("key", () => String) key: string): Promise<string | undefined> {
    return signedAssetUrl(key);
  }

  @Authorized()
  @Mutation(() => UploadTarget)
  async createUploadUrl(
    @Arg("kind", () => AssetKind) kind: AssetKind,
    @Arg("fileName", () => String) fileName: string,
    @Arg("contentType", () => String) contentType: string,
  ): Promise<UploadTarget> {
    if (!/^image\/[\w.+-]+$/.test(contentType)) {
      throw new Error("Only image uploads are allowed");
    }
    const key = buildAssetKey(kind, fileName);
    return { key, url: await getUploadUrl(key, contentType) };
  }
}
