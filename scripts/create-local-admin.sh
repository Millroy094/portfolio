#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."
if [[ ! -t 0 ]]; then
  echo "Run this command in an interactive terminal." >&2
  exit 1
fi

pool_id="$(terraform -chdir=infra/local output -raw cognito_user_pool_id)"
read -r -p "Local admin email: " email
read -r -s -p "Local admin password: " password
printf '\n'

if [[ -z "$email" || -z "$password" ]]; then
  echo "Email and password are required." >&2
  exit 1
fi

printf '%s' "$password" | node -e '
const fs = require("node:fs");
const [poolId, email] = process.argv.slice(1);
const password = fs.readFileSync(0, "utf8");

async function request(action, body) {
  const response = await fetch("http://localhost:4566/", {
    method: "POST",
    headers: {
      "content-type": "application/x-amz-json-1.1",
      "x-amz-target": `AWSCognitoIdentityProviderService.${action}`,
    },
    body: JSON.stringify({ UserPoolId: poolId, Username: email, ...body }),
  });
  const result = await response.json();
  if (!response.ok && !(action === "AdminCreateUser" && result.__type === "UsernameExistsException")) {
    throw new Error(`${action} failed: ${result.message ?? response.status}`);
  }
}

request("AdminCreateUser", {
  MessageAction: "SUPPRESS",
  UserAttributes: [{ Name: "email", Value: email }],
}).then(() => request("AdminSetUserPassword", {
  Password: password,
  Permanent: true,
})).then(() => console.log("Local admin is ready. Sign in at http://localhost:3000/login"))
  .catch((error) => { console.error(error); process.exitCode = 1; });
' "$pool_id" "$email"
unset password
