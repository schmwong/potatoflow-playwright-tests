# Logo picker in the Letterhead editor: test coverage plan

**Suite:** Sanity (`tests/002_sanity/logo-picker/`)  **Source:** contract 5.2i (2026-12-13 (b))
**Test cases:** 4  **Fixtures:** `admin`  **Updated:** 2026-12-13

The Letterhead editor and the masthead form share one logo picker. These tests look at it in the Letterhead editor, which the account admin has. They never press Save: a saved letterhead stays for the rest of the run.

| # | Test | When | Then |
|---|------|------|------|
| 1 | The helper line and the file box | the Letterhead editor is opened | the helper line reads "PNG, JPG, WebP, or SVG · Auto-resizes to fit header · Max 10 MB input, ~100 KB saved", the file box accepts PNG, JPEG, WebP, SVG and BMP, "There is no logo." and no logo |
| 2 | A file that is not a picture | a text file named like a PNG is chosen | the refusal "That file is not a picture we can use. Please choose a PNG, JPG, WebP or SVG picture." and no logo |
| 3 | A file over 10 MB | a file just over 10 MB is chosen | the refusal "That file is bigger than 10 MB. Please choose a smaller picture." and no logo |
| 4 | A PNG | a small PNG is chosen | the logo is shown, with Remove the logo, and no refusal |

No existing Letterhead test asserted the old helper copy or the old file list, so none needed changing.

Not covered: JPEG, WebP and BMP pictures; the sentences for too many pixels, a drawing that is too complicated, a picture that cannot be opened and one that stays over about 100 KB; "Getting the picture ready…" (it is gone before it can be read); saving the letterhead with a logo and the refusal after Save ("The logo was not accepted. Please choose another picture.").
