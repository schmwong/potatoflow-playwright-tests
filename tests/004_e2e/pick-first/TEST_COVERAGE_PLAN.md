# Picking a seed customer and giving them a phone number: test coverage plan

**Suite:** E2E (`tests/004_e2e/pick-first/`)  **Source:** contract 5.2f (2026-12-11 (f))
**Test cases:** 1  **Fixture:** `manager`  **Updated:** 2026-12-11

| # | Test | When | Then |
|---|------|------|------|
| 1 | A seed customer gets a phone | picks Lian Shan Temple, types a phone, fills the order, submits, then searches the Customers screen | one row for Lian Shan Temple, showing that phone |

This test changes a seed customer that no other test changes; it sits in the last project so the tests that read the seed customers run first.

## Component inventory

`TypeThePhoneUnderBilledTo`, `PickACustomer`, `SubmitTheOrder.andWaitForTheSave`, `TheCustomers.showsThePhoneOf`.
