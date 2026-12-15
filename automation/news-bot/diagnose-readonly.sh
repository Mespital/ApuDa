#!/usr/bin/env bash
# Read-only ApuDa news pipeline diagnostic. Never prints secret values or changes state.
set -u

ENV_FILE="${APUDA_NEWS_ENV_FILE:-$HOME/.config/apuda/news.env}"
if [ -f "$ENV_FILE" ]; then
  set -a
  # shellcheck disable=SC1090
  . "$ENV_FILE"
  set +a
fi

REPO_DIR="${APUDA_REPO_DIR:-$HOME/apuda-repo}"
NEWS_DIR="${APUDA_NEWS_DIR:-$HOME/apuda-news}"
DATA_DIR="$REPO_DIR/public-site/news/data"
LOG_FILE="${APUDA_NEWS_LOG_FILE:-$HOME/.local/state/apuda-news/news.log}"

section() { printf '\\n===== %s =====\\n' "$1"; }

section "TIME / PATHS"
printf 'checked_at_kst=%s\\n' "$(TZ=Asia/Seoul date --iso-8601=seconds)"
printf 'repo_dir=%s\\nnews_dir=%s\\nlog_file=%s\\n' "$REPO_DIR" "$NEWS_DIR" "$LOG_FILE"

section "DEPLOYED SCRIPT FINGERPRINT"
if [ -f "$NEWS_DIR/publish.sh" ]; then
  sha256sum "$NEWS_DIR/publish.sh"
  printf 'collector_calls:\\n'
  grep -nE 'official_data\\.py|official_notices\\.py|hira_updates\\.py|nccn_monitor\\.py|drug_archive\\.py|news_bot\\.py' "$NEWS_DIR/publish.sh" || true
else
  echo "publish.sh=MISSING"
fi

section "CRON ENTRY"
(crontab -l 2>/dev/null | grep -E 'CRON_TZ=|apuda-news|APUDA_NEWS_ENV_FILE' || true)

section "SECRET PRESENCE ONLY"
for name in DATA_GO_KR_SERVICE_KEY MFDS_APPROVAL_SERVICE_KEY MFDS_SUPPLY_SERVICE_KEY HIRA_PRICE_SERVICE_KEY APUDA_GITHUB_TOKEN; do
  if [ -n "${!name:-}" ]; then printf '%s=SET\\n' "$name"; else printf '%s=MISSING\\n' "$name"; fi
done

section "GENERATED DATA FRESHNESS"
python3 - "$DATA_DIR" <<'PY'
import json, sys
from pathlib import Path
from datetime import datetime
from zoneinfo import ZoneInfo
root = Path(sys.argv[1])
for name in ("latest.json", "last-run.json", "official-data.json", "official-notices.json", "hira-updates.json", "nccn-monitor.json", "drug-archive.json"):
    path = root / name
    if not path.is_file():
        print(f"{name}=MISSING")
        continue
    try:
        data = json.loads(path.read_text(encoding="utf-8"))
        generated = data.get("generated_at") or data.get("checked_at") or data.get("latest") or "NO_TIMESTAMP"
        modified = datetime.fromtimestamp(path.stat().st_mtime, ZoneInfo("Asia/Seoul")).isoformat(timespec="seconds")
        print(f"{name}: generated_at={generated} file_mtime={modified}")
    except Exception as exc:
        print(f"{name}=INVALID_JSON ({type(exc).__name__})")
PY

section "LOG MARKER COUNTS (NO RAW LOG LINES)"
if [ -f "$LOG_FILE" ]; then
  for marker in '"official_sources"' '"approval_exported"' '"official_notices"' '"hira_updates"' '"nccn_guides"' 'News data published successfully.' 'Failed to publish news data' 'MFDS approval/supply service keys are required' 'Traceback' 'ERROR'; do
    count=$(grep -F -c "$marker" "$LOG_FILE" 2>/dev/null || true)
    last_line=$(grep -nF "$marker" "$LOG_FILE" 2>/dev/null | tail -n 1 | cut -d: -f1)
    printf '%s count=%s last_line=%s\\n' "$marker" "${count:-0}" "${last_line:-NONE}"
  done
else
  echo "news.log=MISSING"
fi

section "LOCAL REPOSITORY STATE"
if git -C "$REPO_DIR" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
  printf 'head='; git -C "$REPO_DIR" rev-parse --short HEAD
  git -C "$REPO_DIR" status --short -- public-site/news/data public-site/news/downloads
else
  echo "repo_git_worktree=NOT_FOUND"
fi

echo "READ_ONLY_DIAGNOSTIC_COMPLETE"
