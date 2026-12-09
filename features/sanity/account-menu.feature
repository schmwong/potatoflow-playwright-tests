@sanity @needs-identity @desktop
Feature: The account menu holds Card density and Timeline style

  Contract 5.2c and 5.2d, 2026-12-10 (d). The density segments under the lists and Ctrl or Cmd with the wheel
  no longer change anything: the wheel is the browser's own zoom again.

  Background:
    Given Anna is signed in as a manager
    And Anna opens the app

  Scenario: The menu has a Timeline style group and a Card density group
    When Anna opens the account menu
    Then the account menu has the headings "Timeline style" and "Card density"
    And the account menu has 2 timeline choices and 3 density choices
    And Classic and Comfortable are the choices made

  Scenario: Every entry in the account menu is at least 48 px high
    When Anna opens the account menu
    Then every entry in the account menu is at least 48 px high

  Scenario: Choosing a density closes the menu and sets the lists
    When Anna chooses Compact cards
    Then the account menu is closed
    When Anna opens the delivery orders
    Then the delivery order list has the density "compact"

  Scenario: The old density segments are not under the lists
    When Anna opens the delivery orders
    Then none of the ids removed on 2026-12-10 is on the screen

  Scenario: Ctrl with the mouse wheel is not taken from the browser
    Given Anna opens the delivery orders
    And Anna notes the density of the delivery order list
    When Anna turns the wheel over the delivery order list holding Control
    Then the page did not cancel the wheel
    And the density of the delivery order list is as Anna noted
