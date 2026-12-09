@integration @rbac @needs-identity @desktop
Feature: The screen and the server agree about who may act

  A screen that hides a button is not proof the server refuses (contract 5.1: "the HTTP routes are the check
  for that"). Each scenario checks both for the same person. The wide HTTP matrix is in the api specs.

  Scenario: A viewer's screen offers no new order and the server refuses an Already Paid
    Given Vic is signed in as a viewer
    When Vic opens the app
    And Vic opens the delivery orders
    Then Vic is told they can only look at orders
    And Vic has no way to make a new order on the screen
    And the server refuses Vic's Already Paid request with NOT_ALLOWED

  Scenario: A manager's screen offers a new order and the server does not refuse them on role
    Given Anna is signed in as a manager
    When Anna opens the app
    And Anna opens the delivery orders
    Then Anna has a way to make a new order on the screen
    And the server does not refuse Anna's Already Paid request on role
