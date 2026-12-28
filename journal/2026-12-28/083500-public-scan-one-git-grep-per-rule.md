# Journal — The public-repo scan is one git grep per rule, with --staged and --all

**Date**: 2026-12-28
**Task**: Make `scripts/check-public.sh` fast enough for every commit on Windows Git Bash, without weakening any check
**Branch**: chore/check-public-git-grep
**Reporter**: E2E testing session
**Target environment**: no application run; the scan and the hook were tried on this repository and on throw-away test repositories

## Summary

The scan no longer starts a process for each file and each rule. It runs one `git grep` per rule (11) and one pass for the file sizes. The pre-commit hook now runs `--staged`; the script's default (no flag) and `--all` scan every file. The old scan and the new scan gave the same findings, byte for byte, on a test repository with a hit for every rule. On this repository (444 files) the scan went from 12 minutes to about 5 seconds.

## Findings

- **Why it was slow:** the old scan started about 5,000 short processes (a few per file, for each of 11 rules plus the size check). On this Windows machine a process start took 70 to 190 ms, and far longer while memory was short, so one scan took 12 minutes when the machine was calm and more than three hours when it was not.
- **Time, same 444 files:** old scan 725 s; new scan `--all` 5.0 to 5.4 s over three runs; new scan `--staged` with two staged files 4.3 to 4.9 s over three runs. The old run overlapped with other work on the machine, so treat 725 s as typical, not as a best case.
- **Same checks:** the 11 content rules (private key, GitHub tokens, cloud resource id, public IPv4, private repository names, sibling-repository paths, schema statements, `upload-artifact`, `pull_request_target`, `set -x`, environment dumps), the file-type list, and the 1 MB limit are unchanged. The skipped files are unchanged (the script itself, `package-lock.json`, pictures and fonts), and so are binary files. A rule that looks only at workflows still looks only at `.github/workflows/`.
- **Modes:** `--all` (also the default) scans tracked files and untracked files git does not ignore, as before, so a new rule still catches an older leak. `--staged` scans the staged content (what would be committed), not the files on disk. When this script or a hook is staged, `--staged` scans every file, so a changed rule is tried on the whole repository. A bad flag exits 2.
- **Hook:** `.githooks/pre-commit` calls `sh scripts/check-public.sh --staged`. The guard against commits on `main` is untouched and still comes first. An older copy of the script ignores the flag and scans every file, so a repository with an older script is still protected.
- **A gap closed:** the old scan silently skipped any file whose name has a non-ASCII character, because git prints such names quoted and the old loop then did not find the file. A test file with an accented name and a token was reported clean by the old scan and is reported by the new one.
- **Kept as it was, on purpose:** `.env` and `.env.*` are flagged only at the top of the repository (the old patterns had no leading `*`); a nested `.env` is not flagged. This is a possible later tightening, not part of this change.
- **Small differences, none weaker:** `git grep -I` decides "binary" by its own rule, so it scans a few files (for example a Latin-1 text file) that the old `grep -I` skipped. Findings are put in the same order as the file list, so the output matches the old one exactly.
- **Not tried:** BSD `stat` (macOS) and the `wc` fallback for the file sizes are written but were not run here; Linux CI has GNU `stat`.
- **Managed copy:** both files say they are copies of a master kept in the maintainer's workspace. This change must be made in that master too, or the next sync will put the old scan back.

## Verification

| Run | Result |
|-----|--------|
| Old scan against new scan, test repository with a hit for each of the 11 rules, each file type, both size edge cases, skipped files, untracked, ignored, deleted and modified files | same findings, same count (62), same exit code, same order |
| The same test repository without git (find and grep) | same, byte for byte |
| `--staged`: staged leak while the file on disk is clean; unstaged leak; staged big file; staged key file; accented and spaced names; script or hook staged | as designed in each case |
| Hook in a throw-away repository: clean commit, leak, `commit -o`, `commit -a`, leak left unstaged, direct commit on `main`, older script with the new hook | each as expected |
| `sh scripts/check-public.sh --all` on this repository | no findings |

## Next steps

- Make the same change in the master copy in the maintainer's workspace, then sync, so the two stay the same.
- Run `sh scripts/check-public.sh --all` in CI if a workflow is ever added for it.
- Optionally tighten `.env` to any depth.
