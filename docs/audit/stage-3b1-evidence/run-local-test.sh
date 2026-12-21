#!/bin/bash
# Local Apache 2.4 (127.0.0.1:8089) test of the PROPOSED header/MIME additions only, on a scratch copy of dist/. Usage: run-local-test.sh <scratch dir>  (run from the project root after npm run build:static)
set -u; RUN=${1:?scratch dir}; mkdir -p "$RUN"; rm -rf "$RUN/dist"; cp -R dist "$RUN/dist"
cat docs/audit/stage-3b1-evidence/htaccess-hosting.proposed >> "$RUN/dist/.htaccess"
sed -e "s#__DIST__#$RUN/dist#g" -e "s#__RUN__#$RUN#g" docs/audit/stage-3b-security-evidence/apache-test.conf.template > "$RUN/httpd.conf"
/usr/sbin/httpd -f "$RUN/httpd.conf" -k start 2>&1 | head -3; sleep 1.5
B=http://127.0.0.1:8089; H='X-Forwarded-Proto: https'
f=$(cd dist/assets && ls *.js | head -1); c=$(cd dist/assets && ls *.css | head -1)
show() { printf '\n## %s\n' "$*"; }
for p in / /services/seo /assets/$f /assets/$c /fonts/cinzel-latin-wght-normal.woff2 /brand/hpm-logo-robot.webp /videos/atlas/atlas-a.mp4 /brand/hpm-animated-logo-240.webm /sitemap.xml /robots.txt /nope; do
  show GET $p; curl -s -o /dev/null -D - -H "$H" "$B$p" | tr -d '\r' | grep -iE '^(HTTP|content-type|cache-control|accept-ranges|content-length|x-content-type)'; done
show 'Range 0-99 on mp4'; curl -s -o /dev/null -D - -H "$H" -r 0-99 $B/videos/atlas/atlas-a.mp4 | tr -d '\r' | grep -iE '^(HTTP|content-range|content-length|accept-ranges)'
show 'Range 0-99 on webm'; curl -s -o /dev/null -D - -H "$H" -r 0-99 $B/brand/hpm-animated-logo-240.webm | tr -d '\r' | grep -iE '^(HTTP|content-range|content-length)'
show 'Range past end (mp4)'; curl -s -o /dev/null -D - -H "$H" -r 999999999- $B/videos/atlas/atlas-a.mp4 | tr -d '\r' | grep -iE '^(HTTP|content-range)'
/usr/sbin/httpd -f "$RUN/httpd.conf" -k stop; echo apache stopped
