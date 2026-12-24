Feature: Browser automation fixture
  Scenario: Greet a visitor
    Given the automation fixture is open
    When I greet "Alex"
    Then I see "Hello, Alex!"
