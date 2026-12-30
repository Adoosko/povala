#!/bin/sh
# Zostavenie na Verceli. S platným produkčným kľúčom nasadí aj Convex, inak len web bez rebríčka.
case "$CONVEX_DEPLOY_KEY" in
  prod:*"|"*) exec npx convex deploy --cmd-url-env-var-name NEXT_PUBLIC_CONVEX_URL --cmd 'npm run build' ;;
  '') ;;
  *) echo 'POZOR: CONVEX_DEPLOY_KEY nemá tvar prod:nazov|kluc. Web sa zostaví bez rebríčka.' >&2 ;;
esac
exec npm run build
