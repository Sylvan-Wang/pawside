#!/usr/bin/env bash
# 官网冒烟检查：请求线上 sitemap 里的每个页面，非 200 就失败；
# 再对照仓库里的指南清单，检查线上 sitemap 有没有跟上（合并后没部署也会报出来）。
# 例程环境连不上官网，所以交给 GitHub Actions 跑（.github/workflows/site-smoke.yml），例程只读结果。
set -uo pipefail

SITE="${SITE_URL:-https://paw-side.com}"
fail=0

check() {
  local url="$1" code
  code=$(curl -sS -L -o /dev/null -w '%{http_code}' --max-time 30 --retry 2 --retry-delay 5 "$url" || echo "000")
  if [ "$code" = "200" ]; then
    echo "ok   $code $url"
  else
    echo "FAIL $code $url"
    fail=1
  fi
}

sitemap=$(curl -sS -L --max-time 30 --retry 2 --retry-delay 5 "$SITE/sitemap.xml") || { echo "FAIL 拿不到 $SITE/sitemap.xml"; exit 1; }
urls=$(printf '%s' "$sitemap" | grep -o '<loc>[^<]*</loc>' | sed -e 's/<loc>//' -e 's/<\/loc>//')
if [ -z "$urls" ]; then
  echo "FAIL sitemap 里没有任何 <loc>。响应开头："
  printf '%s' "$sitemap" | head -c 600
  echo
  curl -sS -L -o /dev/null -D - --max-time 30 "$SITE/sitemap.xml" | grep -iE '^(HTTP|content-type|server|location)' || true
  exit 1
fi

check "$SITE/sitemap.xml"
check "$SITE/robots.txt"
while IFS= read -r url; do
  [ -n "$url" ] && check "$url"
done <<< "$urls"

# 仓库里的每篇指南都应该已经在线上 sitemap 里。
for slug in $(grep -o "slug: '[^']*'" lib/site/guides.ts | sed -e "s/slug: '//" -e "s/'$//"); do
  if printf '%s' "$urls" | grep -q "/$slug\$"; then
    echo "ok   sitemap 有 $slug"
  else
    echo "FAIL 线上 sitemap 缺 $slug（合并了但没部署？）"
    fail=1
  fi
done

exit $fail
