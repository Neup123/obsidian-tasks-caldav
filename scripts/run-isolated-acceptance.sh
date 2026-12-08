#!/bin/sh
# Use only the synthetic services on the compose network. Do not publish ports.
set -u
failed=0
run() {
  name="$1"
  shift
  "$@" > "/tmp/$name.log" 2>&1
  result=$?
  printf '\n%s EXIT=%s\n' "$name" "$result"
  grep -E '^Test Suites:|^Tests:|^Time:|^FAIL |^Jest:|src/(sync|tasks|caldav) +[|]' "/tmp/$name.log" || true
  if [ "$result" -ne 0 ]; then
    failed=1
    tail -100 "/tmp/$name.log"
  fi
}
run BUILD npm run build
run LINT npm run lint
run UNIT npm run test:unit -- --runInBand
wait_ready() {
  node --input-type=module - "$1" <<'JS'
const url = process.argv[2];
for (let i=0; i<120; i++) {
  try {
    const response = await fetch(url, {signal: AbortSignal.timeout(3000)});
    if (response.ok && (!url.endsWith('status.php') || (await response.json()).installed)) {
      console.log('READY', url);
      process.exit(0);
    }
  } catch {}
  await new Promise(resolve => setTimeout(resolve, 2000));
}
console.error('NOT READY', url);
process.exit(1);
JS
}
wait_ready "$CALDAV_TEST_RADICALE_URL/.web/" && run RADICALE npm run test:e2e:radicale || failed=1
wait_ready "$CALDAV_TEST_VIKUNJA_URL/api/v1/info" && run VIKUNJA npm run test:e2e:vikunja || failed=1
wait_ready "$CALDAV_TEST_NEXTCLOUD_URL/status.php" && run NEXTCLOUD npm run test:e2e:nextcloud || failed=1
wait_ready "$CALDAV_TEST_BAIKAL_URL/admin/" && run BAIKAL npm run test:e2e:baikal || failed=1
run FULL npm test -- --runInBand
echo ACCEPTANCE_FINISHED_STATUS=$failed
# Keep the synthetic runner available briefly to retrieve terminal evidence.
exec sleep 3600
