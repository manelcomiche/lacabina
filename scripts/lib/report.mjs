// Pass/fail bookkeeping for the check scripts: every failure is printed as it happens, and
// finish() prints the summary and exits with 1 if anything failed.
//
//   const { check, finish } = checklist({ quiet: true });
//   check(value > 0, "value is positive");   // ✗ when it fails; ✓ too unless quiet
//   finish();                                 // "All 12 checks passed", or "2 of 12 checks failed" and exit 1
export function checklist({ quiet = false, indent = "" } = {}) {
  let checks = 0;
  let failures = 0;
  const ok = (what) => {
    checks++;
    if (!quiet) console.log(`${indent}✓ ${what}`);
  };
  const fail = (what) => {
    checks++;
    failures++;
    console.log(`${indent}✗ ${what}`);
  };
  const check = (passed, what) => {
    if (passed) ok(what);
    else fail(what);
    return passed;
  };
  /** Counts one check made of several steps, whose failures were already reported with fail(). */
  const counted = () => void checks++;
  const finish = () => {
    console.log(failures ? `\n${failures} of ${checks} checks failed` : `\nAll ${checks} checks passed`);
    process.exit(failures ? 1 : 0);
  };
  return { check, ok, fail, counted, finish };
}
