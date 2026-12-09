@smoke
Feature: The app boots on a throw-away run

  The run is one throw-away server and one fresh database on a loopback address (contract section 1).
  Smoke asks only: does it start, do the first screens load, and is the 2026-12-10 (d) toolbar as promised.

  @fresh-browser
  Scenario: A browser with no stored data opens the set-up screen and nothing is logged as an error
    Given Vera has a fresh browser
    When Vera opens the app
    Then Vera sees the set-up screen
    And nothing was logged as an error for Vera

  @needs-identity
  Scenario Outline: A signed-in <role> reaches the lists with nothing logged as an error
    Given <name> is signed in as a <role>
    When <name> opens the app
    And <name> opens the delivery orders
    Then <name> sees the delivery order list
    And nothing was logged as an error for <name>

    Examples:
      | name | role    |
      | Anna | manager |
      | Vic  | viewer  |

  @needs-identity
  Scenario: The lists open on the Classic timeline, not the Ruler
    Given Anna is signed in as a manager
    When Anna opens the app
    And Anna opens the delivery orders
    Then the delivery order list is on the Classic timeline
    And the Ruler is not drawn for Anna

  @needs-identity
  Scenario: The static "Tick DOs" helper line is gone and keeps no room
    Given Anna is signed in as a manager
    And Anna has submitted 1 order for customer "Alpha"
    When Anna opens the app
    And Anna opens the delivery orders
    Then none of the ids removed on 2026-12-10 is on the screen
    And the pinned stack holds no hidden line that still takes room
