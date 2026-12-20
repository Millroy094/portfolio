import type { Config } from 'open-next/types';

export default {
  default: {
    override: {
      wrapper: 'aws-lambda-wrapper',
      converter: 'aws-lambda-converter',
      incrementalCache: 'dynamodb',
      tagCache: 'dynamodb',
      queue: 'sqs',
      incrementalCacheProps: {
        tableName: process.env.NEXT_CACHE_TABLE || 'NextJSCache',
      },
      queueProps: {
        queueName: process.env.NEXT_QUEUE_NAME || 'NextJSQueue',
      },
    },
  },
  middleware: {
    external: true,
    override: {
      wrapper: 'aws-lambda-wrapper',
      converter: 'aws-lambda-converter',
    },
  },
  imageOptimization: {
    external: true,
    override: {
      wrapper: 'aws-lambda-wrapper',
      converter: 'aws-lambda-converter',
    },
  },
  staticGeneration: {
    override: {
      incrementalCache: 'dynamodb',
      tagCache: 'dynamodb',
      queue: 'sqs',
      incrementalCacheProps: {
        tableName: process.env.NEXT_CACHE_TABLE || 'NextJSCache',
      },
      queueProps: {
        queueName: process.env.NEXT_QUEUE_NAME || 'NextJSQueue',
      },
    },
  },
} satisfies Config;
