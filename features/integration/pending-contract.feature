@integration @needs-identity @desktop @pending
Feature: Integration scenarios that wait for something the contract does not give yet

  Each scenario is written in business words so it can be run the day the missing piece exists. A step
  that cannot run says why and skips the scenario (it is counted as skipped, never as passed).

  Scenario: An inline invoice edit shows on the linked delivery order at once
    Given Anna is signed in as a manager
    And Anna has submitted 1 order for customer "Alpha"
    When Anna changes the quantity of the first line in the Edit mode of the draft invoice of customer "Alpha"
    Then the delivery order shows the new quantity and no unsaved change

  Scenario: The scrubber jumps across seven years of unloaded orders
    Given Anna is signed in as a manager
    And the world holds orders in each of the last seven years
    When Anna drags the order timeline to its oldest year and lets go
    Then the list is read from that year and Back to latest is shown
