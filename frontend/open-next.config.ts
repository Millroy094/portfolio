import type { OpenNextConfig } from "@opennextjs/aws/types/open-next.js";

const config = {
  default: {
    override: {
      wrapper: "aws-lambda",
      converter: "aws-apigw-v2",
      incrementalCache: "s3-lite",
      tagCache: "dummy",
      queue: "direct",
    },
  },
} satisfies OpenNextConfig;

export default config;
