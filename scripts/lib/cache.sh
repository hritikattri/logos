# Resolves the Logos build-cache directory. Source this; do not execute it.
#
# The cache holds regenerable bulk: the Cargo target dir, CARGO_HOME, the npm
# cache, the Python venv, and the pinned Ollama weights. It used to live at
# ./.build inside the checkout, which grew to 10 GB and made the project
# directory hostile to backup and sync.
#
# Override with LOGOS_CACHE_DIR. Otherwise it follows the XDG base-directory
# spec: $XDG_CACHE_HOME/logos, falling back to ~/.cache/logos.
#
# Keep this default in sync with the inline resolvers in
# web/scripts/e2e-server.mjs and web/e2e/fixtures.ts.

logos_cache_dir() {
  if [ -n "${LOGOS_CACHE_DIR:-}" ]; then
    printf '%s' "$LOGOS_CACHE_DIR"
  else
    printf '%s' "${XDG_CACHE_HOME:-$HOME/.cache}/logos"
  fi
}
