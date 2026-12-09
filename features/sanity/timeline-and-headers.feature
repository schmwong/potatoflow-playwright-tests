@sanity @needs-identity @desktop
Feature: Sticky headers and the Classic scrubber

  Contract 5.2d, 2026-12-10 (d): each group header is sticky, 40 px high, under the pinned stack; the
  scrubber is a keyboard slider with its pills to the left of the 48 px track.

  Background:
    Given Anna is signed in as a manager
    And Anna opens the app
    And Anna opens the delivery orders

  Scenario: Group headers are sticky and 40 px high
    Then the first group header sticks and is 40 px high

  Scenario: The Classic scrubber is a vertical slider with a spoken value
    Then the order timeline is a vertical slider that can be focused
    And its value text is not empty
    And its value lies between its minimum and its maximum

  Scenario: The slider has a visible focus ring
    When Anna focuses the order timeline
    Then the order timeline shows a focus ring of at least 3 px

  Scenario: The slider keys move the month, and Home and End go to the ends
    Given the list spans more than one month
    When Anna focuses the order timeline
    And Anna presses End on the order timeline
    Then the order timeline is at its last month
    When Anna presses Home on the order timeline
    Then the order timeline is at its first month
    When Anna presses ArrowDown on the order timeline
    Then the order timeline has moved on from its first month

  Scenario: The hover pill sits wholly left of the track
    When Anna rests the mouse on the order timeline
    Then the hover pill is shown wholly to the left of the track
