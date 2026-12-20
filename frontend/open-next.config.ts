import type { OpenNextConfig } from "@opennextjs/aws/types/open-next.js";

const config = {
  default: {
    override: {
      wrapper: "aws-lambda",
      converter: "aws-apigw-v2",
      incrementalCache: "s3-lite",
      // No revalidateTag/revalidatePath usage, so there is no tag cache table.
      tagCache: "dummy",
      // Revalidate stale cache entries in the server function instead of via SQS.
      queue: "direct",
    },
  },
} satisfies OpenNextConfig;

export default config;
