#!/usr/bin/env bash
# 官网冒烟检查：请求线上 sitemap 里的每个页面，非 200 就失败；
# 再对照仓库里的指南清单（中文和英文），检查线上 sitemap 有没有跟上（合并后没部署也会报出来）；
# 英文页还要检查标了 lang="en"。
# 例程环境连不上官网，所以交给 GitHub Actions 跑（.github/workflows/site-smoke.yml），例程只读结果。
set -uo pipefail

# 公开域名 paw-side.com 前面有 Cloudflare，会给 GitHub Actions 回人机验证页（403 "Just a moment..."），
# 所以页面检查直接请求 Netlify 源站；公开域名只记录状态码，不算失败。
PUBLIC="https://paw-side.com"
SITE="${SITE_URL:-https://pawside.netlify.app}"
fail=0

public_code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 30 "$PUBLIC/sitemap.xml" || true)
echo "info 公开域名 $PUBLIC/sitemap.xml 返回 $public_code（Cloudflare 挡机器时是 403，不算失败）"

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
urls=$(printf '%s' "$sitemap" | grep -o '<loc>[^<]*</loc>' | sed -e 's/<loc>//' -e 's/<\/loc>//' -e "s#^$PUBLIC#$SITE#")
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

# 英文页：/en 落地页和仓库里的每篇英文指南，都应该已经在线上 sitemap 里（页面本身上面已逐个请求过）。
if printf '%s' "$urls" | grep -q "/en\$"; then
  echo "ok   sitemap 有 /en"
else
  echo "FAIL 线上 sitemap 缺 /en（合并了但没部署？）"
  fail=1
fi
for slug in $(grep -o "slug: '[^']*'" lib/site/guides-en.ts | sed -e "s/slug: '//" -e "s/'$//"); do
  if printf '%s' "$urls" | grep -q "/en/guides/$slug\$"; then
    echo "ok   sitemap 有 en/$slug"
  else
    echo "FAIL 线上 sitemap 缺 /en/guides/$slug（合并了但没部署？）"
    fail=1
  fi
done

# 英文页要真的标成英文：根布局是 <html lang="zh-CN">，/en 下由 app/en/layout.tsx 包一层 lang="en"。
# 这一层丢了（搜索引擎会把英文页当中文页）时这里会报出来。
check_lang() {
  local url="$1" html
  html=$(curl -sS -L --max-time 30 --retry 2 --retry-delay 5 "$url") || { echo "FAIL 拿不到 $url"; fail=1; return; }
  if printf '%s' "$html" | grep -q 'lang="en"'; then
    echo "ok   lang=en $url"
  else
    echo "FAIL $url 里没有 lang=\"en\""
    fail=1
  fi
}
check_lang "$SITE/en"
for slug in $(grep -o "slug: '[^']*'" lib/site/guides-en.ts | sed -e "s/slug: '//" -e "s/'$//"); do
  check_lang "$SITE/en/guides/$slug"
done

exit $fail
