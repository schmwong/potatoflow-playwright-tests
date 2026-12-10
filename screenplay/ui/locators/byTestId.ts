/**
 * @fileoverview Builds a Target from a `data-testid`. Used only by the locator files.
 * @module ui/locators/byTestId
 *
 * LOCATOR POLICY: every selector expression lives in `screenplay/ui/locators/` and nowhere else. Tasks,
 * checks, questions and specs receive a `Target`. Audit: `npm run check`.
 */
import type { Target } from '../../core/Target';

export const byTestId =
  (testId: string): Target =>
  (page) =>
    page.getByTestId(testId);
