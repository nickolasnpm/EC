#!/usr/bin/env bash
# Runs the full local stack in Docker and cleans up what it replaces.
#   stack.sh up     build, start, wait until healthy, clean up, then open both frontends
#   stack.sh down   stop and remove the containers, then clean up (data is kept)
set -euo pipefail
cd "$(dirname "$0")"

compose() { docker compose --profile full "$@"; }

cleanup() {
  # Only images built by this project that a newer build has replaced.
  docker image prune --force --filter label=com.docker.compose.project=educationcentre
  # The build cache is shared by all projects on this machine. Keep the newest 3 GB so builds stay fast.
  docker builder prune --force --max-used-space 3GB | tail -n 1
}

open_frontends() {
  # Only when a person runs this in a terminal, not from a script or an agent.
  [ -t 1 ] || return 0
  local opener url
  case "$(uname -s)" in
    Darwin) opener=open ;;
    Linux) opener=xdg-open ;;
    *) opener=explorer.exe ;;
  esac
  for url in http://localhost:4200 http://localhost:5173; do
    "$opener" "$url" >/dev/null 2>&1 || echo "Open $url in your browser."
  done
}

case "${1:-}" in
  up)
    compose up --build --detach --wait --remove-orphans
    cleanup
    compose ps
    open_frontends
    ;;
  down)
    compose down --remove-orphans
    cleanup
    ;;
  *)
    echo "Usage: $0 up|down" >&2
    exit 1
    ;;
esac
