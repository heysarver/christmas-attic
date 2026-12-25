#!/usr/bin/env bash
# Builds the single-file game: inlines three.js and the four source parts into index.html.
set -euo pipefail
cd "$(dirname "$0")"
{
  cat src/head.html
  echo '<script>'
  cat three149.min.js
  echo '</script>'
  echo '<script>'
  cat src/p1.js src/p2.js src/p3.js src/p4.js
  echo '</script>'
  echo '</body>'
  echo '</html>'
} > index.html
echo "built index.html ($(wc -c < index.html) bytes)"
