@integration @needs-identity @desktop
Feature: What a person chose for the lists is remembered where the contract says

  Contract 5.2d: the timeline style and card density are kept on this computer in local storage and shared by
  both lists; the order of a list is remembered while a record is open and after Back.

  Background:
    Given Anna is signed in as a manager
    And Anna has submitted 1 order for customer "Alpha"
    And Anna opens the app

  Scenario: A card density chosen in the account menu is kept in local storage and survives a reload
    When Anna chooses Compact cards
    Then local storage keeps the density "compact"
    When Anna reloads the page
    And Anna opens the delivery orders
    Then the delivery order list has the density "compact"
    When Anna goes back to the first screen
    And Anna opens the invoices
    Then the invoice list has the density "compact"

  Scenario: The Ruler chosen in the account menu survives a reload
    When Anna chooses the Ruler timeline
    And Anna reloads the page
    And Anna opens the delivery orders
    Then the delivery order list is on the Ruler timeline

  Scenario: The order of the list stays after a record is opened and Back is pressed
    Given Anna opens the delivery orders
    When Anna turns the order of the delivery orders round
    Then the delivery orders are oldest first
    When Anna opens a delivery order of customer "Alpha"
    And Anna goes back from the order
    Then the delivery orders are oldest first
