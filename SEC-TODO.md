# Security Hotspots Remediation Plan

Source of truth: SonarCloud project `Acsigen_nis2check` on 2026-02-13.
Current state: **9 security hotspots**, all in generated file `frontend/playwright-report/index.html`.

## Scope Summary

- Total hotspots: `9`
- File impacted: `frontend/playwright-report/index.html`
- Rule distribution:
1. `javascript:S2245` (pseudo-random generator): `4`
2. `javascript:S5852` (regex backtracking / DoS risk): `3`
3. `javascript:S1523` (`javascript:` URI / eval-like behavior): `2`

## Hotspot Inventory

1. `AZxW640NcQQoFaYX5tSj` - `javascript:S5852` - `frontend/playwright-report/index.html:18`
2. `AZxW640NcQQoFaYX5tSw` - `javascript:S5852` - `frontend/playwright-report/index.html:18`
3. `AZxW640ZcQQoFaYX5uHm` - `javascript:S5852` - `frontend/playwright-report/index.html:74`
4. `AZxW640PcQQoFaYX5tbk` - `javascript:S1523` - `frontend/playwright-report/index.html:57`
5. `AZxW640XcQQoFaYX5t9o` - `javascript:S1523` - `frontend/playwright-report/index.html:58`
6. `AZxW640McQQoFaYX5tO7` - `javascript:S2245` - `frontend/playwright-report/index.html:18`
7. `AZxW640McQQoFaYX5tO8` - `javascript:S2245` - `frontend/playwright-report/index.html:18`
8. `AZxW640PcQQoFaYX5tZ4` - `javascript:S2245` - `frontend/playwright-report/index.html:57`
9. `AZxW640WcQQoFaYX5t7s` - `javascript:S2245` - `frontend/playwright-report/index.html:57`

## Root Cause

`frontend/playwright-report/index.html` is a generated Playwright artifact and should not be part of the secure code baseline. Sonar is analyzing this generated bundle as product code, producing recurring hotspots unrelated to application logic.

## Remediation Strategy (Secure by Design + KISS)

### Phase 1: Stop tracking generated report artifacts

1. Add Playwright artifact paths to `.gitignore`:
- `frontend/playwright-report/`
- `frontend/test-results/`
- `frontend/blob-report/` (if used)

2. Remove tracked generated files from git index (keep local copies if needed):
- `git rm -r --cached frontend/playwright-report frontend/test-results`

3. Commit this as a dedicated hardening change.

Expected outcome: generated report files are no longer versioned and cannot be scanned as source.

### Phase 2: Constrain Sonar analysis scope

Use one of these options (prefer A for reproducibility):

1. Option A (recommended): add `sonar-project.properties` in repo root:

```properties
sonar.projectKey=Acsigen_nis2check
sonar.organization=acsigen

# Analyze only real source trees
sonar.sources=backend,frontend/src

# Exclude generated artifacts and dependency trees
sonar.exclusions=**/node_modules/**,**/dist/**,**/playwright-report/**,**/test-results/**,**/blob-report/**,**/coverage/**
```

2. Option B: apply the same exclusions in SonarCloud UI (Project Settings -> Analysis Scope).

Expected outcome: future scans ignore non-production artifacts by policy.

### Phase 3: Re-run analysis and close current hotspots

1. Trigger a fresh SonarCloud analysis after Phase 1 and Phase 2.
2. Verify hotspot count drops from `9` to `0`.
3. For any hotspot that still appears, review and fix only if it is in first-party source code.
4. Mark resolved hotspots in Sonar with rationale: generated artifact excluded from analysis scope.

## Verification Checklist

- [ ] `.gitignore` includes Playwright artifact directories
- [ ] `frontend/playwright-report/index.html` is not tracked by git
- [ ] Sonar scope excludes generated artifacts
- [ ] New Sonar scan completed successfully
- [ ] Security Hotspots = `0`
- [ ] Quality Gate status = pass

## Guardrails to Prevent Regression

1. CI check to fail if generated report files are staged for commit.
2. Keep Sonar exclusions in version control (`sonar-project.properties`) rather than only UI.
3. Generate Playwright reports only in CI artifact storage, not in repository history.

## Priority and Effort

1. Phase 1 (high priority, low effort): 10-15 minutes
2. Phase 2 (high priority, low effort): 10 minutes
3. Phase 3 (high priority, medium effort): 10-20 minutes depending on analysis runtime

Total expected effort: under 1 hour.
