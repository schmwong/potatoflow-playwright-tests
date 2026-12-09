@sanity @needs-identity @desktop
Feature: List cards read in the right order and are easy to press

  Contract 5.2b and 5.2d, 2026-12-10 (d): the customer first, one line of figures, no second status line,
  and buttons and tick boxes of at least 48 px.

  Background:
    Given Anna is signed in as a manager
    And Anna has submitted 2 orders for customer "Alpha"
    And Anna opens the app
    And Anna opens the delivery orders

  Scenario: A card names who is billed first, large and bold
    Then the headline of a card of customer "Alpha" is at least 18 px and bold

  Scenario: A card has one status badge and no second status line
    Then a card of customer "Alpha" shows its status once

  Scenario: A card has one line of figures with a formatted date
    Then a card of customer "Alpha" has a line with its DO number, a date such as "Dec 13, 2026" and its item count

  Scenario: The tick box sits in a 48 px square
    Then the tick box of a card of customer "Alpha" is at least 48 px by 48 px

  Scenario: Card buttons are at least 48 px high and 8 px apart
    Then every button on the cards of customer "Alpha" is at least 48 px high
    And the buttons on a card of customer "Alpha" are at least 8 px apart

  Scenario: The move bar's buttons are at least 48 px high
    When Anna ticks the first order of customer "Alpha"
    Then every button in the move bar is at least 48 px high

  Scenario: An invoice card has no note that repeats its badge
    When Anna goes back to the first screen
    And Anna opens the invoices
    Then no invoice card carries a note that repeats its badge
