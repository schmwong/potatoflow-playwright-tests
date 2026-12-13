# Main contractor profiles (mastheads): test coverage plan

**Suite:** E2E (`tests/004_e2e/main-contractor-profiles/`)  **Source:** contract 5.2i (2026-12-13 (b)), with 5.2e and 5.2h for the Customers screen
**Test cases:** 26  **Fixtures:** `manager`, `viewer`  **Updated:** 2026-12-13

A masthead (a main contractor profile) is a heading, address, contact lines and logo that a customer's orders will print instead of the business letterhead. The contract seeds none, so each test makes its own through the form, as a manager, online, on a customer it adds from the Customers screen.

**`customers_masthead-on-a-customer.spec.ts` (10): the Masthead part of a customer's page**

| # | Test | When | Then |
|---|------|------|------|
| 1 | No masthead yet | the customer's page is opened | "No masthead. Orders for this customer use your own letterhead.", Attach a masthead and Make a new masthead, no tag |
| 2 | Make one with a logo | a masthead with a PNG logo is made and saved | "Saved, and attached to <customer>.", the name and heading, the logo as a picture, the tag, Choose a different masthead / Edit masthead / Detach masthead |
| 3 | Attach one that exists | a customer with none attaches it from the choice | "<name> is attached to <customer>." and the masthead shown |
| 4 | The choice | the choice is opened on a customer with none | the mastheads A to Z (made out of order), Make a new masthead and Close |
| 5 | Choose a different one | another masthead is chosen | it is attached and shown |
| 6 | Edit makes a new version | the heading is changed and saved | "Saved." and the new heading |
| 7 | The edit form | Edit masthead is pressed | "Edit masthead", the note about saved orders, the name and heading filled in |
| 8 | An edit that changes nothing | Save is pressed unchanged | "Nothing was changed." |
| 9 | Close | the heading is changed and Close is pressed | the form is gone and the old heading stays |
| 10 | Detach | Detach masthead is pressed (no confirmation box) | "<customer> no longer has a masthead." and the part is as in test 1 |

**`customers_masthead-form-and-logo.spec.ts` (8): the form and the logo picker (manager)**

| # | Test | When | Then |
|---|------|------|------|
| 1 | A new form | Make a new masthead is pressed | "New masthead", empty boxes, "Making or changing a masthead needs internet.", the picker's helper line and no logo |
| 2 | No name | Save is pressed | "Please type a name for this masthead." and the form stays |
| 3 | No heading | a name is typed and Save is pressed | "Please type the heading to print." and the name is kept |
| 4 | Over 10 MB | such a file is chosen | the refusal for size and no logo |
| 5 | Not a picture | a text file named like a PNG is chosen | the refusal for what it is and no logo |
| 6 | An SVG that tries to run | an SVG with a script, an `onload` and a reference to a picture outside is chosen | the logo is ready, it is a PNG or JPEG held by the page, and the script did not run |
| 7 | A plain SVG | an SVG is chosen | the logo is ready |
| 8 | A refused picture | a text file is chosen in the edit form of a masthead that has a logo | the refusal is shown and the saved logo is still there |

**`customers_main-contractors-list-and-tags.spec.ts` (8): where a masthead shows**

| # | Test | When | Then |
|---|------|------|------|
| 1 | Main contractors lists | Main contractors is pressed | the customer with a masthead, with its tag; not the one without |
| 2 | Tags on All | All is pressed | the tag on the customer with a masthead and on no other |
| 3 | The Action Centre entry | it is pressed | Main contractors is on, and lists the same |
| 4 | Billed To | the customer's name is typed in Billed To | its option has the "Masthead" tag |
| 5 | Delivery To | the name is typed in Delivery To | the options have no tag |
| 6 | A viewer, list | the viewer presses the entry | the customer is listed with its tag |
| 7 | A viewer, page | the viewer opens the customer's page | the Masthead part with its name and heading and no button |
| 8 | A viewer, no masthead | the viewer opens a seed customer | no Masthead part |

Not covered: the printed delivery order (a later application change); offline attach, choose another and detach (the run is online); a masthead with no logo shown on the page; JPEG, WebP and BMP logos; the sentences for too many pixels, a drawing that is too complicated, a picture that cannot be opened and one that stays over about 100 KB; "Needs internet. Nothing was changed." and "The <box> was not accepted. …" (they need the server to refuse or the network to drop); "Saved. It has not reached this computer yet. …", "This customer has a masthead that has not reached this computer yet. …" and "The masthead could not be attached. Please try again."; that a request is made to an address named in an SVG (only that the script did not run); the phone layout; an account admin on the Customers screen (it has none, covered in `tests/002_sanity/main-contractor-filter/`).
