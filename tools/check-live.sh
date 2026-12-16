#!/bin/bash
# Checks a deployed copy. Stops at the first failure. Changes nothing.
#   bash tools/check-live.sh https://sanyakhurana-site.<subdomain>.workers.dev   (before the domain)
#   bash tools/check-live.sh https://sanyakhurana.com                            (after the domain)
set -uo pipefail
cd "$(dirname "$0")/.."
BASE="${1:-}"; BASE="${BASE%/}"
[[ "$BASE" == https://* ]] || { echo "FAIL: give the address, starting https://"; exit 1; }
pass() { echo "PASS: $1"; }
fail() { echo "FAIL: $1"; exit 1; }
# If this machine still remembers the old address, ask Cloudflare directly: EDGE=<ip from `dig +short sanyakhurana.com @1.1.1.1`>
VIA=()
[ -n "${EDGE:-}" ] && VIA=(--resolve "sanyakhurana.com:443:$EDGE" --resolve "sanyakhurana.com:80:$EDGE" --resolve "www.sanyakhurana.com:443:$EDGE")
get() { curl -sS --max-time 15 ${VIA[@]+"${VIA[@]}"} "$@"; }
code() { get -o /dev/null -w '%{http_code}' "$1"; }

HOME_PAGE="$(get "$BASE/")" || fail "no answer from $BASE"
grep -q "<title>Sanya Khurana:" <<<"$HOME_PAGE" && pass "home page is hers" || fail "home page is not this site (old parking page, or not deployed)"
grep -q "noindex" <<<"$HOME_PAGE" && fail "home page says noindex" || pass "search engines may index it"
for p in /build/ /learn/ /story/ /words/ /research/ /work-with-me/ /privacy/ /sitemap.xml /robots.txt /assets/styles.css /assets/og.png; do
  [ "$(code "$BASE$p")" = 200 ] || fail "$p does not answer 200"
done
pass "main pages and files answer"
grep -q "^Allow: /" <<<"$(get "$BASE/robots.txt")" && pass "robots.txt allows" || fail "robots.txt blocks"
[ "$(code "$BASE/no-such-page-here")" = 404 ] && pass "missing pages give 404" || fail "missing page did not give 404"
grep -qi "^content-security-policy:" <<<"$(get -D - -o /dev/null "$BASE/")" && pass "security headers sent" || fail "security headers missing"
WRITE="$(get "$BASE/work-with-me/")"
if grep -q 'action="/api/enquiry"' <<<"$WRITE"; then echo "NOTE: the form is on. RK or Sanya sends one real note by hand to confirm it arrives."
else grep -q "mailto:" <<<"$WRITE" && pass "contact page offers email and LinkedIn" || fail "contact page has no way to write"; fi

HOST="${BASE#https://}"
if [ "$HOST" = sanyakhurana.com ]; then
  W="$(get -o /dev/null -w '%{http_code} %{redirect_url}' https://www.sanyakhurana.com/story/)"
  [[ "$W" == "301 https://sanyakhurana.com/story/"* ]] && pass "www goes to the main address" || fail "www answered: $W"
  H="$(get -o /dev/null -w '%{http_code} %{redirect_url}' http://sanyakhurana.com/)"
  [[ "$H" == 30[18]" https://sanyakhurana.com/"* ]] && pass "http goes to https" || fail "http answered: $H (turn on Always Use HTTPS)"
  MX="$(dig +short MX sanyakhurana.com | sort -n | tr '\n' ' ')"
  [ "$MX" = "1 aspmx.l.google.com. 5 alt1.aspmx.l.google.com. " ] && pass "mail records unchanged" || fail "mail records are now: $MX"
  node tools/indexnow.mjs && pass "IndexNow step done" || echo "NOTE: IndexNow not accepted; run node tools/indexnow.mjs later."
fi
echo "ALL CHECKS PASSED for $BASE"
