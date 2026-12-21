#!/bin/bash
# LOCAL APACHE 2.4 ONLY (not LiteSpeed/Hostinger). Reproduces the Hostinger layout: public_html (apex + www vhost) with staging/ nested inside it and a second vhost
# staging.hellopixelmedia.com whose docroot is public_html/staging. Real TLS (self-signed) on 8443, plain HTTP on 8089. Hosts are chosen with curl --resolve / Host headers.
# Phase A = today (a WordPress-style parent .htaccess exists), phase B = after WordPress removal (the production .htaccess is the parent).
# Usage (project root, after npm run build:static and npm run build:staging): nested_apache_test.sh <scratch dir>
set -u; RUN=${1:?scratch dir}; rm -rf "$RUN"; mkdir -p "$RUN/logs"; PASS=0; FAIL=0
openssl req -x509 -newkey rsa:2048 -nodes -days 2 -subj "/CN=hellopixelmedia.com" -addext "subjectAltName=DNS:hellopixelmedia.com,DNS:www.hellopixelmedia.com,DNS:staging.hellopixelmedia.com" -keyout "$RUN/k.pem" -out "$RUN/c.pem" 2>/dev/null
cat > "$RUN/httpd.conf" <<C
ServerRoot "/usr"
Listen 127.0.0.1:8089
Listen 127.0.0.1:8443
PidFile "$RUN/httpd.pid"
Mutex file:$RUN/logs default
ErrorLog "$RUN/logs/error.log"
LogLevel warn
$(for m in mpm_prefork authz_core mime dir autoindex alias rewrite headers env unixd log_config setenvif deflate ssl socache_shmcb filter; do echo "LoadModule ${m}_module libexec/apache2/mod_$m.so"; done)
TypesConfig "/private/etc/apache2/mime.types"
SSLSessionCache none
ServerName localhost
<VirtualHost *:8089>
  ServerName hellopixelmedia.com
  ServerAlias www.hellopixelmedia.com
  DocumentRoot "$RUN/public_html"
</VirtualHost>
<VirtualHost *:8089>
  ServerName staging.hellopixelmedia.com
  DocumentRoot "$RUN/public_html/staging"
</VirtualHost>
<VirtualHost *:8443>
  ServerName hellopixelmedia.com
  ServerAlias www.hellopixelmedia.com
  DocumentRoot "$RUN/public_html"
  SSLEngine on
  SSLCertificateFile "$RUN/c.pem"
  SSLCertificateKeyFile "$RUN/k.pem"
</VirtualHost>
<VirtualHost *:8443>
  ServerName staging.hellopixelmedia.com
  DocumentRoot "$RUN/public_html/staging"
  SSLEngine on
  SSLCertificateFile "$RUN/c.pem"
  SSLCertificateKeyFile "$RUN/k.pem"
</VirtualHost>
<Directory "$RUN/public_html">
  AllowOverride All
  Require all granted
  Options Indexes FollowSymLinks
</Directory>
C
mkdir -p "$RUN/public_html"
setup() { rm -rf "$RUN/public_html"; mkdir -p "$RUN/public_html"; cp -R dist-staging "$RUN/public_html/staging"; echo '<?php // default' > "$RUN/public_html/staging/index.php.default-test"; }
wp_parent() { printf 'RewriteEngine On\nRewriteBase /\nRewriteRule ^index\\.php$ - [L]\nRewriteCond %%{REQUEST_FILENAME} !-f\nRewriteCond %%{REQUEST_FILENAME} !-d\nRewriteRule . /index.php [L]\n' > "$RUN/public_html/.htaccess"; echo 'wordpress placeholder' > "$RUN/public_html/index.html"; }
prod_parent() { cp -R dist/. "$RUN/public_html/"; }
start() { /usr/sbin/httpd -f "$RUN/httpd.conf" -k start 2>&1 | head -3; sleep 1.5; }
stop() { /usr/sbin/httpd -f "$RUN/httpd.conf" -k stop; sleep 1; }
# t <label> <expected status> <expected Location or -> <curl args...>
t() { local l=$1 es=$2 el=$3; shift 3; local o; o=$(curl -sk -o /dev/null -D - "$@" | tr -d '\r'); local st=$(echo "$o" | sed -n 1p | awk '{print $2}') lo=$(echo "$o" | grep -i '^location:' | cut -d' ' -f2-)
  [ -z "$lo" ] && lo=-; if [ "$st" = "$es" ] && [ "$lo" = "$el" ]; then PASS=$((PASS+1)); r=PASS; else FAIL=$((FAIL+1)); r=FAIL; fi; printf '%-4s %-62s got %s %s (want %s %s)\n' $r "$l" "$st" "$lo" "$es" "$el"; }
H() { echo "--resolve $1:$2:127.0.0.1 -H Host:$1"; }   # Host header without the test port, as a browser sends it on 443
A=hellopixelmedia.com; W=www.hellopixelmedia.com; S=staging.hellopixelmedia.com
ST_H="https://$S"; AP="https://$A"
runstaging() {
  echo "--- staging checks ($1)"
  t "HTTP staging host -> HTTPS staging" 301 "$ST_H/services/seo" -H "Host: $S" "http://127.0.0.1:8089/services/seo"
  t "HTTP staging + query keeps query" 301 "$ST_H/about?a=1&b=2" -H "Host: $S" "http://127.0.0.1:8089/about?a=1&b=2"
  t "HTTP apex /staging/x -> staging host (302, prefix removed)" 302 "$ST_H/services/seo" -H "Host: $A" "http://127.0.0.1:8089/staging/services/seo"
  t "HTTPS apex /staging/ -> staging host root" 302 "$ST_H/" $(H $A 8443) "https://$A:8443/staging/"
  t "HTTPS apex /staging (bare, no slash) = 403, never content" 403 - $(H $A 8443) "https://$A:8443/staging"
  t "HTTPS www /staging/blog -> staging host" 302 "$ST_H/blog" $(H $W 8443) "https://$W:8443/staging/blog"
  t "HTTPS staging / (200, no redirect to production)" 200 - $(H $S 8443) "https://$S:8443/"
  for r in / /services /services/seo /services/social-media-marketing /services/web-development /services/google-ads /services/meta-ads /services/google-business-profile-management /services/mobile-app-development /services/video-production /services/tv-commercials-digital-ads /about /blog /blog/osj-aesthetic-solutions-social-media-marketing /blog/steel-group-corporate-video-storytelling /blog/future-kart-solutions-ecommerce-brand-storytelling /blog/why-social-media-marketing-is-important-2027; do
    t "HTTPS staging $r" 200 - $(H $S 8443) "https://$S:8443$r"; done
  t "HTTPS staging /404.html direct (served as a file)" 200 - $(H $S 8443) "https://$S:8443/404.html"
  t "HTTPS staging unknown route = real 404" 404 - $(H $S 8443) "https://$S:8443/nope"
  t "HTTPS staging unknown deep route = 404" 404 - $(H $S 8443) "https://$S:8443/nope/deep/path"
  t "HTTPS staging /assets/ no directory listing" 403 - $(H $S 8443) "https://$S:8443/assets/"
  t "HTTPS staging /images/ no directory listing" 403 - $(H $S 8443) "https://$S:8443/images/"
}
hdr() { curl -sk -o /dev/null -D - "$@" | tr -d '\r'; }
chk() { local l=$1 want=$2; shift 2; local o; o=$("$@"); if echo "$o" | grep -qiE "$want"; then PASS=$((PASS+1)); echo "PASS $l"; else FAIL=$((FAIL+1)); echo "FAIL $l (want /$want/)"; fi; }
nochk() { local l=$1 want=$2; shift 2; local o; o=$("$@"); if echo "$o" | grep -qiE "$want"; then FAIL=$((FAIL+1)); echo "FAIL $l (must NOT match /$want/)"; else PASS=$((PASS+1)); echo "PASS $l"; fi; }

echo "===== PHASE A: WordPress-style parent .htaccess present ====="
setup; wp_parent; start
runstaging "phase A"
chk "staging X-Robots-Tag noindex, nofollow on HTML" '^x-robots-tag: noindex, nofollow' hdr $(H $S 8443) "https://$S:8443/services/seo"
chk "staging X-Robots-Tag on 404 too" '^x-robots-tag: noindex, nofollow' hdr $(H $S 8443) "https://$S:8443/nope"
chk "staging X-Robots-Tag on a static asset" '^x-robots-tag: noindex, nofollow' hdr $(H $S 8443) "https://$S:8443/brand/hpm-logo-robot.webp"
chk "staging CSP is ENFORCED" '^content-security-policy: default-src' hdr $(H $S 8443) "https://$S:8443/"
nochk "staging has no report-only CSP" '^content-security-policy-report-only' hdr $(H $S 8443) "https://$S:8443/"
nochk "staging robots.txt does not block crawlers" 'Disallow: /' curl -sk $(H $S 8443) "https://$S:8443/robots.txt"
chk "staging 404 body is the site's 404 page (not WordPress)" 'Page not found' curl -sk $(H $S 8443) "https://$S:8443/nope"
chk "staging home has meta robots noindex" 'name="robots" content="noindex"' curl -sk $(H $S 8443) "https://$S:8443/"
nochk "staging home has no canonical" 'rel="canonical"' curl -sk $(H $S 8443) "https://$S:8443/"
chk "apex-path /staging/ HTML also carries noindex header (before redirect target)" '^x-robots-tag: noindex' hdr $(H $A 8443) "https://$A:8443/staging/"
t "Parent WordPress still serves apex / (unaffected)" 200 - $(H $A 8443) "https://$A:8443/"
stop
echo "===== PHASE B: production build as parent, staging nested ====="
setup; prod_parent; start
runstaging "phase B"
echo "--- production redirects (fixed host, real HTTPS)"
t "HTTP apex -> HTTPS apex" 301 "$AP/services/seo" -H "Host: $A" "http://127.0.0.1:8089/services/seo"
t "HTTP apex + query" 301 "$AP/services/seo?a=1&b=two" -H "Host: $A" "http://127.0.0.1:8089/services/seo?a=1&b=two"
t "HTTP www -> HTTPS apex" 301 "$AP/about" -H "Host: $W" "http://127.0.0.1:8089/about"
t "HTTP unexpected host -> fixed apex" 301 "$AP/services/seo" -H "Host: evil.example" "http://127.0.0.1:8089/services/seo"
t "HTTPS www -> apex" 301 "$AP/blog?z=1" $(H $W 8443) "https://$W:8443/blog?z=1"
t "HTTPS apex / = 200 (no loop)" 200 - $(H $A 8443) "https://$A:8443/"
t "HTTPS apex /services/seo = 200" 200 - $(H $A 8443) "https://$A:8443/services/seo"
t "HTTPS apex unknown = 404 (no loop)" 404 - $(H $A 8443) "https://$A:8443/nope"
t "HTTPS lookalike host -> apex" 301 "$AP/about" -H "Host: hellopixelmedia.com.evil.example" "https://127.0.0.1:8443/about"
t "HTTPS spoofed X-Forwarded-Proto: http still 200 on real HTTPS" 200 - $(H $A 8443) -H "X-Forwarded-Proto: http" "https://$A:8443/about"
t "HTTP spoofed X-Forwarded-Proto: https is NOT trusted" 301 "$AP/about" -H "Host: $A" -H "X-Forwarded-Proto: https" "http://127.0.0.1:8089/about"
t "CRLF path is encoded in Location" 301 "$AP/%0d%0aSet-Cookie:x=1" -H "Host: $A" "http://127.0.0.1:8089/%0d%0aSet-Cookie:x=1"
echo "--- production SEO, headers, assets"
chk "prod / has no noindex header" 'HTTP/' hdr $(H $A 8443) "https://$A:8443/"
nochk "prod / no X-Robots-Tag" '^x-robots-tag' hdr $(H $A 8443) "https://$A:8443/"
nochk "prod /services/seo no X-Robots-Tag" '^x-robots-tag' hdr $(H $A 8443) "https://$A:8443/services/seo"
chk "prod /about draft noindex header" '^x-robots-tag: noindex' hdr $(H $A 8443) "https://$A:8443/about"
chk "prod /services draft noindex header" '^x-robots-tag: noindex' hdr $(H $A 8443) "https://$A:8443/services"
chk "prod CSP is REPORT-ONLY" '^content-security-policy-report-only: default-src' hdr $(H $A 8443) "https://$A:8443/"
nochk "prod CSP not enforced" '^content-security-policy: ' hdr $(H $A 8443) "https://$A:8443/"
nochk "prod has NO HSTS" '^strict-transport-security' hdr $(H $A 8443) "https://$A:8443/"
nochk "staging has NO HSTS" '^strict-transport-security' hdr $(H $S 8443) "https://$S:8443/"
for h in 'x-content-type-options: nosniff' 'x-frame-options: DENY' 'referrer-policy: strict-origin' 'permissions-policy: camera'; do chk "prod header $h" "^$h" hdr $(H $A 8443) "https://$A:8443/"; done
chk "prod robots.txt allows + sitemap" 'Sitemap: https://hellopixelmedia.com/sitemap.xml' curl -sk $(H $A 8443) "https://$A:8443/robots.txt"
chk "staging robots.txt allows crawling (noindex must be readable)" 'Allow: /' curl -sk $(H $S 8443) "https://$S:8443/robots.txt"
chk "prod no listing at /assets/" '403' hdr $(H $A 8443) "https://$A:8443/assets/"
f=$(cd dist/assets && ls *.js | head -1); c=$(cd dist/assets && ls *.css | head -1)
chk "MIME js" '^content-type: text/javascript' hdr $(H $A 8443) "https://$A:8443/assets/$f"
chk "MIME css" '^content-type: text/css' hdr $(H $A 8443) "https://$A:8443/assets/$c"
chk "MIME woff2" '^content-type: font/woff2' hdr $(H $A 8443) "https://$A:8443/fonts/cinzel-latin-wght-normal.woff2"
chk "MIME webp" '^content-type: image/webp' hdr $(H $A 8443) "https://$A:8443/brand/hpm-logo-robot.webp"
chk "MIME mp4" '^content-type: video/mp4' hdr $(H $A 8443) "https://$A:8443/videos/atlas/atlas-a.mp4"
chk "MIME webm" '^content-type: video/webm' hdr $(H $A 8443) "https://$A:8443/brand/hpm-animated-logo-240.webm"
chk "MIME mov" '^content-type: video/quicktime' hdr $(H $A 8443) "https://$A:8443/brand/hpm-animated-logo.mov"
chk "MIME html charset" '^content-type: text/html; charset=UTF-8' hdr $(H $A 8443) "https://$A:8443/"
chk "cache js immutable 1y" '^cache-control: public, max-age=31536000, immutable' hdr $(H $A 8443) "https://$A:8443/assets/$f"
chk "cache css immutable 1y" '^cache-control: public, max-age=31536000, immutable' hdr $(H $A 8443) "https://$A:8443/assets/$c"
chk "cache image 30d" '^cache-control: public, max-age=2592000' hdr $(H $A 8443) "https://$A:8443/brand/hpm-logo-robot.webp"
chk "cache html no-cache" '^cache-control: no-cache' hdr $(H $A 8443) "https://$A:8443/services/seo"
chk "cache sitemap 1h" '^cache-control: public, max-age=3600' hdr $(H $A 8443) "https://$A:8443/sitemap.xml"
chk "gzip on js" '^content-encoding: gzip' hdr $(H $A 8443) -H 'Accept-Encoding: gzip' "https://$A:8443/assets/$f"
chk "gzip on html" '^content-encoding: gzip' hdr $(H $A 8443) -H 'Accept-Encoding: gzip' "https://$A:8443/"
nochk "no compression on mp4" '^content-encoding' hdr $(H $A 8443) -H 'Accept-Encoding: gzip' "https://$A:8443/videos/atlas/atlas-a.mp4"
nochk "no compression on webp" '^content-encoding' hdr $(H $A 8443) -H 'Accept-Encoding: gzip' "https://$A:8443/brand/hpm-logo-robot.webp"
chk "range mp4 -> 206" '^HTTP/[0-9.]+ 206' hdr $(H $A 8443) -r 0-99 "https://$A:8443/videos/atlas/atlas-a.mp4"
chk "range mp4 content-range" '^content-range: bytes 0-99/1350279' hdr $(H $A 8443) -r 0-99 "https://$A:8443/videos/atlas/atlas-a.mp4"
chk "range webm -> 206" '^HTTP/[0-9.]+ 206' hdr $(H $A 8443) -r 0-99 "https://$A:8443/brand/hpm-animated-logo-240.webm"
chk "range mov -> 206" '^HTTP/[0-9.]+ 206' hdr $(H $A 8443) -r 0-99 "https://$A:8443/brand/hpm-animated-logo.mov"
chk "range via staging -> 206" '^HTTP/[0-9.]+ 206' hdr $(H $S 8443) -r 0-99 "https://$S:8443/videos/atlas/atlas-a.mp4"
stop
echo; echo "RESULT: $PASS passed, $FAIL failed"
