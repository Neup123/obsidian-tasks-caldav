#!/bin/bash
# Candidate branch only: reuse the prior verified Abyss binary, build this fork,
# seed real project notes, verify a disposable copy and create a clean archive.
set -euo pipefail
cd "$(dirname "$0")/.."
vault="demo-vault/CalDAV Demo Vault"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git show 247075f3ccc24421a47e8e31e4f5c63a00c13b1d:demo-vault/CalDAV-Demo-Vault.zip > "$tmp/previous.zip" 2>/dev/null || {
  git fetch origin candidate/69aaadc
  git show FETCH_HEAD:demo-vault/CalDAV-Demo-Vault.zip > "$tmp/previous.zip"
}
unzip -q "$tmp/previous.zip" 'CalDAV Demo Vault/.obsidian/plugins/abyss-tasks/*' -d "$tmp"
mkdir -p "$vault/.obsidian/plugins/abyss-tasks" "$vault/.obsidian/plugins/tasks-caldav-sync"
cp -a "$tmp/CalDAV Demo Vault/.obsidian/plugins/abyss-tasks/." "$vault/.obsidian/plugins/abyss-tasks/"
(cd "$vault/.obsidian/plugins/abyss-tasks" && sha256sum -c SHA256SUMS)
npm run build
cp main.js manifest.json styles.css LICENSE "$vault/.obsidian/plugins/tasks-caldav-sync/"
(cd "$vault/.obsidian/plugins/tasks-caldav-sync" && sha256sum main.js manifest.json styles.css > SHA256SUMS)
export CALDAV_TEST_EXTERNAL_SERVERS=1 CALDAV_TEST_RADICALE_URL=http://127.0.0.1:5232
radicale="${RADICALE_BIN:-/tmp/radicale-venv/bin/radicale}"
"$radicale" --server-hosts 127.0.0.1:5232 --auth-type none --rights-type owner_only --storage-filesystem-folder "$tmp/storage" > "$tmp/server.log" 2>&1 &
pid=$!
trap 'kill "$pid" 2>/dev/null || true; rm -rf "$tmp"' EXIT
for i in {1..20}; do if curl -fsS "$CALDAV_TEST_RADICALE_URL/.web/" >/dev/null 2>&1; then break; fi; sleep 1; done
curl -fsS "$CALDAV_TEST_RADICALE_URL/.web/" >/dev/null
DEMO_SEED_PROJECTS=1 xvfb-run -a npx --no-install wdio run wdio.demo-acceptance.conf.mts
# WDIO operates on a disposable vault copy; source is never to be shipped with
# test calendar credentials or state. Assert this before packaging.
python3 - <<'PY'
import json,pathlib,zipfile,re
root=pathlib.Path('demo-vault')
vault=root/'CalDAV Demo Vault'
settings=json.loads((vault/'.obsidian/plugins/tasks-caldav-sync/data.json').read_text())
assert settings['calendars']==[], 'Refusing to package configured calendar'
assert settings['taskSource']=='abyss'
assert settings['includeAbyssProjectFields'] is True
files=[p for p in vault.rglob('*') if p.is_file() and (p.suffix=='.md' or p.relative_to(vault).as_posix() in ['.obsidian/app.json','.obsidian/community-plugins.json','.obsidian/plugins/tasks-caldav-sync/data.json'] or (p.parent.name in ['abyss-tasks','tasks-caldav-sync'] and p.name in ['main.js','manifest.json','styles.css','LICENSE','SHA256SUMS']))]
assert any('P01 Move to project B' in p.read_text() for p in files if p.suffix=='.md')
assert any('P03 Task in project B' in p.read_text() for p in files if p.suffix=='.md')
count=sum(len(re.findall(r'^\s*- \[.\] ',p.read_text(),re.M)) for p in files if p.suffix=='.md')
with zipfile.ZipFile(root/'CalDAV-Demo-Vault.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=9) as z:
    for p in sorted(files): z.write(p,p.relative_to(root))
with zipfile.ZipFile(root/'CalDAV-Demo-Vault.zip') as z:
    assert z.testzip() is None
    print('DEMO_ZIP_VERIFIED entries=%d task_lines=%d'%(len(z.namelist()),count))
PY
(cd demo-vault && sha256sum CalDAV-Demo-Vault.zip > SHA256SUMS && cat SHA256SUMS)
