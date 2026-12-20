#!/bin/bash
# Tests the proposed canonical redirect block on a throw-away local Apache 2.4 (127.0.0.1:8089). The proxy-header variant is what can be simulated here;
# the HTTPS=on path needs mod_ssl and is not covered. Query string is carried by Apache automatically when the target has no "?".
set -u; ROOT=$(pwd); RUN=${1:?scratch dir}; mkdir -p "$RUN"; rm -rf "$RUN/dist"; cp -R dist "$RUN/dist"
python3 - "$RUN" <<'PY'
import sys,re
run=sys.argv[1]; h=open(run+'/dist/.htaccess').read()
new=open('docs/audit/stage-3b-security-evidence/redirect-canonical.htaccess.proposed').read()
new='\n'.join(l for l in new.splitlines() if not l.startswith('#'))+'\n'
h2=re.sub(r'# HTTPS\nRewriteCond %\{HTTPS\}.*?\[L,R=301\]\n',new,h,flags=re.S); assert h2!=h
open(run+'/dist/.htaccess','w').write(h2)
PY
sed -e "s#__DIST__#$RUN/dist#g" -e "s#__RUN__#$RUN#g" docs/audit/stage-3b-security-evidence/apache-test.conf.template > "$RUN/httpd.conf"
/usr/sbin/httpd -f "$RUN/httpd.conf" -k start 2>&1 | head -3; sleep 1.5
t() { desc=$1; shift; out=$(curl -s -o /dev/null -D - "$@" | tr -d '\r' | grep -iE '^(HTTP|location)' | tr '\n' ' '); printf '%-58s %s\n' "$desc" "$out"; }
B=http://127.0.0.1:8089; C='Host: hellopixelmedia.com'; P='X-Forwarded-Proto: https'
t 'HTTP apex /services/seo'                         -H "$C" $B/services/seo
t 'HTTP apex + query'                               -H "$C" "$B/services/seo?a=1&b=two"
t 'HTTP apex unknown route'                         -H "$C" $B/nope
t 'HTTP www'                                        -H 'Host: www.hellopixelmedia.com' $B/about
t 'HTTP unexpected host (evil.example)'             -H 'Host: evil.example' $B/services/seo
t 'proxy-HTTPS apex (must be 200, no loop)'         -H "$C" -H "$P" $B/services/seo
t 'proxy-HTTPS apex + query (200)'                  -H "$C" -H "$P" "$B/services/seo?x=1"
t 'proxy-HTTPS apex unknown route (404, no loop)'   -H "$C" -H "$P" $B/nope
t 'proxy-HTTPS apex home (200)'                     -H "$C" -H "$P" $B/
t 'proxy-HTTPS www -> apex'                         -H 'Host: www.hellopixelmedia.com' -H "$P" "$B/blog?z=1"
t 'proxy-HTTPS unexpected host -> fixed apex'       -H 'Host: evil.example' -H "$P" $B/services/seo
t 'proxy-HTTPS host with port 443 (200)'            -H 'Host: hellopixelmedia.com:443' -H "$P" $B/about
t 'proxy-HTTPS lookalike host'                      -H 'Host: hellopixelmedia.com.evil.example' -H "$P" $B/about
t 'spoofed X-Forwarded-Proto: http'                 -H "$C" -H 'X-Forwarded-Proto: http' $B/about
t 'CRLF/odd path'                                   -H "$C" "$B/%0d%0aSet-Cookie:x=1"
/usr/sbin/httpd -f "$RUN/httpd.conf" -k stop >/dev/null 2>&1; sleep 1; lsof -iTCP:8089 -sTCP:LISTEN >/dev/null && echo "WARNING: still listening" || echo "apache stopped"
