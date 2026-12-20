#!/bin/bash
# Starts a throw-away Apache 2.4 on 127.0.0.1:8089 serving dist/ with its generated .htaccess, prints the security-relevant response of representative URLs, stops Apache.
# The server config deliberately enables "Options Indexes" so that the .htaccess "-Indexes" is what is being tested. Local Apache only: this is NOT a LiteSpeed or Hostinger test.
set -u; ROOT=$(pwd); RUN=${1:?scratch dir}; mkdir -p "$RUN"
rm -rf "$RUN/dist"; cp -R dist "$RUN/dist"   # copied: Apache cannot read ~/Desktop
sed -e "s#__DIST__#$RUN/dist#g" -e "s#__RUN__#$RUN#g" docs/audit/stage-3b-security-evidence/apache-test.conf.template > "$RUN/httpd.conf"
/usr/sbin/httpd -f "$RUN/httpd.conf" -k start 2>&1 | head -3; sleep 1.5
B=http://127.0.0.1:8089
show() { printf '\n## %s %s\n' "$1" "$2"; curl -s -o /dev/null -D - -H 'X-Forwarded-Proto: https' ${3:-} "$B$2" | tr -d '\r' | grep -iE '^(HTTP|location|content-type|x-content-type|x-frame|referrer|permissions|content-security|x-robots)' | sed -E "s/(Content-Security-Policy-Report-Only: .{60}).*/\1…/I"; }
show GET /; show GET /services/seo; show GET /services/google-ads; show GET /about; show GET /blog/osj-aesthetic-solutions-social-media-marketing
show GET /assets/ ; show GET /images/; show GET /services/ ; show GET /nope; show GET /nope/deep/path; show GET /brand/hpm-logo.webp; show GET /videos/atlas/atlas-a.mp4 '-r 0-10'
show GET /sitemap.xml; show GET /robots.txt; show GET /404.html
echo; echo "## duplicate-header check (count of each security header on /services/seo)"; curl -s -o /dev/null -D - -H 'X-Forwarded-Proto: https' $B/services/seo | tr -d '\r' | grep -iE '^(x-content-type|x-frame|referrer|permissions|content-security|x-robots)' | cut -d: -f1 | sort | uniq -c
echo "## redirect (plain HTTP, no X-Forwarded-Proto: current rule redirects to https on the request Host)"; for u in /services/seo '/services/seo?a=1&b=2' /nope; do printf '%s -> ' "$u"; curl -s -o /dev/null -D - "$B$u" | tr -d '\r' | grep -iE '^(HTTP|location)' | tr '\n' ' '; echo; done; echo "Host: evil.example ->"; curl -s -o /dev/null -D - -H 'Host: evil.example' "$B/services/seo" | tr -d '\r' | grep -iE '^location'
/usr/sbin/httpd -f "$RUN/httpd.conf" -k stop >/dev/null 2>&1; sleep 1; lsof -iTCP:8089 -sTCP:LISTEN >/dev/null && echo "WARNING: still listening" || echo "apache stopped"
