Feature: Browser automation fixture
  Scenario: Greet a visitor
    Given the automation fixture is open
    When I greet "Alex"
    Then I see "Hello, Alex!"

  Scenario: Greet a visitor with a full name
    Given the automation fixture is open
    When I greet "Jamie Smith"
    Then I see "Hello, Jamie Smith!"

  Scenario: Greet a visitor with punctuation in their name
    Given the automation fixture is open
    When I greet "O'Neil"
    Then I see "Hello, O'Neil!"

  @expected-failure @behavior-defect
  Scenario: Greeting remains correct when page behavior changes
    Given the automation fixture is open with a behavior defect
    When I greet "Alex"
    Then I see "Hello, Alex!"

  @expected-failure @locator-defect
  Scenario: Greet a visitor after the name input locator changes
    Given the automation fixture is open with a locator defect
    When I greet "Alex"
    Then I see "Hello, Alex!"
