# Logo picker in the Letterhead editor: test implementation

**Suite:** Sanity (`tests/002_sanity/logo-picker/`)  **Status:** Complete; runs against browsers signed in through the enrolment helper  **Updated:** 2026-12-13

**Files:**
- `letterhead_logo-picker.spec.ts` (4 tests, tags `@sanity`, `@needs-identity`, `@letterhead`, fixture `admin`).

**Notes:**
- The pictures are made in memory (`screenplay/support/data/pictures.ts`): a PNG built from bytes, two SVGs, a text file named like a PNG and a file just over 10 MB. No picture file is kept in the repository.
- `ChooseFile` puts a file in the file box. `ChooseALogo` chooses it and waits until the picker has either a logo or a refusal; if the refusal is "took too long to prepare" (the picker gives a picture about half a second, so a busy computer can trip it) it chooses the same picture again, up to three times in all. Every other refusal is left for the test.
- Questions: `TheLogoPicker('letterhead')`. The locators for both places the picker is used are in `screenplay/ui/locators/logo-picker.ts`.
