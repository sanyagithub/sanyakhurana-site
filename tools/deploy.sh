#!/bin/bash
# Publishes the site. Uses the token in cloudflare.env (then masks it), or else the
# browser sign-in from `npx wrangler login` (then signs out).
# Stops at the first failure. Run from anywhere: bash tools/deploy.sh
set -euo pipefail
cd "$(dirname "$0")/.."
step() { echo "== $1"; }
fail() { echo "FAIL: $1"; exit 1; }

WR=(npx --yes wrangler@4)
step "Launch switch"
node -e 'const s=JSON.parse(require("fs").readFileSync("content/site.json"));process.exit(s.approved===true||s.launch===true?0:1)' \
  || fail "content/site.json has launch: false and approved: false."
step "Credentials"
TOKEN=""
[ -f cloudflare.env ] && TOKEN="$(sed -n 's/^CLOUDFLARE_API_TOKEN=//p' cloudflare.env)"
if [[ "$TOKEN" =~ ^[A-Za-z0-9_-]{20,}$ && "$TOKEN" != masked* ]]; then
  MODE=token
  set -a; . ./cloudflare.env; set +a
  [[ "${CLOUDFLARE_ACCOUNT_ID:-}" =~ ^[a-f0-9]{32}$ ]] || fail "paste the account ID into cloudflare.env"
else
  MODE=login
  WHO="$("${WR[@]}" whoami 2>&1)" || fail "could not check the Cloudflare sign-in"
  if grep -qi "not authenticated" <<<"$WHO"; then fail "not signed in. Run: npx --yes wrangler@4 login"; fi
  grep -q 1d7a06a8d00d2879ea6d7edfa5947c4e <<<"$WHO" \
    || fail "this sign-in is not Sanya's account. Run: npx --yes wrangler@4 logout, then login with hers"
  echo "PASS: signed in with access to Sanya's account"
fi
step "Checks"
node test.mjs || fail "tests"
node build.mjs || fail "build"
step "Deploy"
"${WR[@]}" deploy || fail "deploy (sign-in left in place so you can retry)"
if [ "$MODE" = token ]; then
  step "Mask"
  sed -i.tmp -E "s/^(CLOUDFLARE_API_TOKEN|CLOUDFLARE_ACCOUNT_ID)=.*/\1=masked-after-use-$(date +%F)/" cloudflare.env
  : > cloudflare.env.tmp && rm cloudflare.env.tmp   # the temporary copy holds the token, so empty it first
  grep -q "^CLOUDFLARE_API_TOKEN=masked" cloudflare.env || fail "token was not masked, edit cloudflare.env by hand"
  echo "PASS: deployed and token masked. If the token is no longer needed, delete it in Cloudflare too."
else
  step "Sign out"
  "${WR[@]}" logout || fail "deployed, but sign-out failed. Run: npx --yes wrangler@4 logout"
  echo "PASS: deployed and signed out of Cloudflare."
  echo "Next: see GO-LIVE.md step 3 (check the workers.dev address)."
fi
