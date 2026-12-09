@sanity @needs-identity @desktop
Feature: Ticking a delivery order locks the list to one customer

  Wide window with a mouse (contract 5.2b, "Customer lock on ticks", 2026-12-10 (d)). Only a delivery order on
  a draft invoice has a tick box. Ticking, gathering and letting go write nothing.

  Background:
    Given Anna is signed in as a manager
    And Anna has submitted 2 orders for customer "Alpha"
    And Anna has submitted 1 order for customer "Beta"
    And Anna opens the app
    And Anna opens the delivery orders

  Scenario: The first tick greys every other customer's cards
    When Anna ticks the first order of customer "Alpha"
    Then every card of customer "Beta" is greyed, cannot be pressed and says "Different customer"
    And the cards of customer "Alpha" are not greyed

  Scenario: The customer's other draft-invoice orders are gathered under a sticky header
    When Anna ticks the first order of customer "Alpha"
    Then the gathered group is at the top of the list
    And its header says it is choosing orders for customer "Alpha"
    And the gathered group holds 2 orders of customer "Alpha"
    And the gathered group holds no order of customer "Beta"

  Scenario: Later ticks move nothing
    Given Anna ticks the first order of customer "Alpha"
    And Anna notes the order of the cards
    When Anna ticks the second order of customer "Alpha"
    Then the cards are in the order Anna noted
    And the move bar counts 2 orders

  Scenario: The cards glide to the group when motion is allowed
    Given Anna asks the browser for normal motion
    And Anna notes how many cards have glided so far
    When Anna ticks the first order of customer "Alpha"
    Then at least one card has glided since

  Scenario: No card glides when the person asks for reduced motion
    Given Anna asks the browser for reduced motion
    And Anna notes how many cards have glided so far
    When Anna ticks the first order of customer "Alpha"
    Then no card has glided since
    And the gathered group is at the top of the list

  Scenario Outline: The lock lets go by <how>
    Given Anna ticks the first order of customer "Alpha"
    When Anna lets go by <how>
    Then no group is gathered, no card is greyed and the move bar is gone

    Examples:
      | how                                           |
      | unticking the last ticked order               |
      | clearing the selection                        |
      | moving it to the customer's other draft invoice |

  Scenario: The move bar offers both moves and no longer carries the old hint
    When Anna ticks the first order of customer "Alpha"
    Then the move bar offers Move to Existing Draft… as enabled
    And the move bar offers New Solo Draft(s)
    And the old hint "Select orders from one customer to group" is not on the screen

  Scenario: A customer with no other open draft cannot be moved to an existing draft
    When Anna ticks the only order of customer "Beta"
    Then Move to Existing Draft… is disabled
    And the move bar says this customer has no other open draft invoice
