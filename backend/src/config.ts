export const config = {
  region: process.env.AWS_REGION ?? "eu-west-2",
  dynamodbEndpoint: process.env.DYNAMODB_ENDPOINT,
  profileTable: process.env.PROFILE_TABLE ?? "portfolio-profile",
  assetsBucket: process.env.ASSETS_BUCKET,
  cognito: {
    userPoolId: process.env.COGNITO_USER_POOL_ID,
    clientId: process.env.COGNITO_CLIENT_ID,
  },
};
