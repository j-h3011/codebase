import { GreetingLocators } from "../locator/greeting-locators";

export const greetingPage = {
  open(defect) {
    cy.visit("/", defect ? { qs: { fixtureFault: defect } } : {});
  },

  headingShouldBe(expected) {
    cy.get(GreetingLocators.heading).should("be.visible").and("have.text", expected);
  },

  greet(data) {
    cy.get(GreetingLocators.nameInput).type(data.name);
    cy.get(GreetingLocators.submit).click();
  },

  resultShouldBe(expected) {
    cy.get(GreetingLocators.result).should("have.text", expected);
  },
};
