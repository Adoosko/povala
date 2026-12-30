#!/bin/sh
# Zostavenie na Verceli. S platným produkčným kľúčom nasadí aj Convex, inak len web bez rebríčka.
# Kľúč sa očistí od medzier, úvodzoviek a názvu premennej, čo sa pri kopírovaní prilepia. Jeho hodnota sa nikdy nevypisuje.
raw=$CONVEX_DEPLOY_KEY
key=$(printf '%s' "$raw" | tr -d ' \t\r\n"'"'"'`' | sed 's/^CONVEX_DEPLOY_KEY=//')
case "$key" in
  prod:*"|"?*)
    [ "$key" = "$raw" ] || echo 'Kľúč Convexu mal navyše medzery, úvodzovky alebo názov premennej, očistil som ho.'
    export CONVEX_DEPLOY_KEY="$key"
    exec npx convex deploy --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL --cmd 'npm run build' ;;
  '') echo 'CONVEX_DEPLOY_KEY nie je nastavený, web sa zostaví bez rebríčka.' ;;
  *)
    case "$key" in prod:*) t='začína sa na prod:' ;; dev:*) t='je to vývojový kľúč (dev)' ;; preview:*) t='je to kľúč pre náhľady (preview)' ;; project:*) t='je to projektový kľúč (project)' ;; http*) t='je to webová adresa, nie kľúč' ;; *) t='nemá na začiatku druh kľúča' ;; esac
    case "$key" in *"|"*) z='znak | tam je' ;; *) z='chýba znak |' ;; esac
    echo "POZOR: CONVEX_DEPLOY_KEY nemá tvar prod:nazov|kluc. Zistené: $t, $z, dĺžka ${#key}. Web sa zostaví bez rebríčka." >&2 ;;
esac
exec env -u CONVEX_DEPLOY_KEY npm run build
