# 0.1.4 verification

Read-only WG reconciliation; existing candidate status and member-sync logic, send path, Scout algorithms, data, and workflow untouched. Known portal structure and genuine pending/processed receipt patterns were inspected in the logged-in WG site; fixture tests use those structure facts. Expired and declined receipt phrases are conservative fixtures, not a confirmed live test. The per-browser cache is independent of the shared candidate database. Existing native WoT mod local presence is not verifiable from the web without a new bridge; global compatibility and the browser extension's actual installed version are shown separately.

- PASS: correct receipt
- PASS: bad identity blocked
- PASS: unknown state blocked
- PASS: pending
- PASS: missing never inferred declined
- PASS: stale pending not counted live
- PASS: older invitation never overwrites newer
- PASS: same invitation later status
- PASS: existing recruiter total preserved
- PASS: quality audit counts and nonmutation
- PASS: missing scout nonfatal
- PASS: roster membership is not proof of invite acceptance
- PASS: pending receipt
- PASS: accepted receipt
- PASS: expired explicit
- PASS: declined explicit
- PASS: unrecognized status
- PASS: wrong account
- PASS: wrong inviter clan
- PASS: not logged in
- PASS: empty list
- PASS: page 2 exact row
- PASS: only valid IDs/name; no message text passed
- PASS: reject other origins
- PASS: read-only route opens inactive portal, invokes reader and closes only own tab
- PASS: scout loading exact except final protected diagnostic
- PASS: existing Tomato/quality gate unchanged
- PASS: scout progress code unchanged
- PASS: membership sync unchanged
- PASS: invitation form unchanged
- PASS: invitation send worker unchanged

ZIP integrity checked; all JS syntax checked. New end-to-end read-only scan still requires live check. No real invites sent in these tests.
