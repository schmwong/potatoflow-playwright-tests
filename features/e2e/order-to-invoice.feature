@e2e @needs-identity @desktop
Feature: From a new order to an issued, voided and restored invoice

  Whole journeys a manager makes, through the screens. Numbers (DO-, INV-) never change, and each record is in
  the bucket its state says (contract 2026-12-09 (a) and 2026-12-10 (d)). The run makes its own customers, so
  scenarios never meet each other's orders.

  Scenario: A saved order is on a draft invoice at once, with no invoice number yet
    Given Anna is signed in as a manager
    And Anna has submitted 1 order for customer "Alpha"
    When Anna opens the app
    And Anna opens the delivery orders
    Then the order of customer "Alpha" is on a draft invoice
    When Anna opens the invoices
    Then customer "Alpha" has 1 draft invoice with no number yet

  Scenario: Move to Existing Draft puts two orders on one draft and closes the one it emptied
    Given Anna is signed in as a manager
    And Anna has submitted 2 orders for customer "Alpha"
    And Anna opens the app
    And Anna opens the delivery orders
    When Anna ticks the first order of customer "Alpha"
    And Anna moves the ticked orders to the customer's other draft invoice
    And Anna goes back to the first screen
    And Anna opens the invoices
    Then customer "Alpha" has 1 draft invoice with no number yet

  Scenario: New Solo Draft(s) gives each ticked order a draft of its own again
    Given Anna is signed in as a manager
    And Anna has submitted 2 orders for customer "Alpha"
    And Anna opens the app
    And Anna opens the delivery orders
    And Anna ticks the first order of customer "Alpha"
    And Anna moves the ticked orders to the customer's other draft invoice
    When Anna ticks the first order of customer "Alpha"
    And Anna ticks the second order of customer "Alpha"
    And Anna moves the ticked orders to new solo drafts
    And Anna goes back to the first screen
    And Anna opens the invoices
    Then customer "Alpha" has 2 draft invoices with no number yet

  Scenario: Issuing, voiding and undoing the void keep the order's number and the invoice's number
    Given Anna is signed in as a manager
    And Anna has submitted 1 order for customer "Alpha"
    And Anna opens the app
    And Anna opens the invoices
    When Anna opens the draft invoice of customer "Alpha"
    And Anna issues the invoice
    Then the invoice is in the Unpaid bucket
    When Anna goes back from the invoice
    Then customer "Alpha" has an issued invoice with a number
    And Anna notes the invoice number of customer "Alpha"
    When Anna opens the issued invoice of customer "Alpha"
    And Anna voids the invoice
    Then the invoice is in the Voided bucket
    When Anna undoes the void
    And Anna issues the invoice
    And Anna goes back from the invoice
    Then customer "Alpha" has an issued invoice with the number Anna noted
    And the order of customer "Alpha" still has the number it was made with
