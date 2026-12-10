import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

type ContactDetails = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
};

export class CheckoutPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly phoneInput: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByRole('textbox', { name: /first name/i });
    this.lastNameInput = page.getByRole('textbox', { name: /last name/i });
    this.emailInput = page.getByRole('textbox', { name: /email/i });
    this.phoneInput = page.getByRole('textbox', { name: /phone/i });
  }

  async goto(): Promise<void> {
    await this.page.goto('/checkout');
  }

  async enterContactDetails(customer: ContactDetails): Promise<void> {
    await this.firstNameInput.fill(customer.firstName);
    await this.lastNameInput.fill(customer.lastName);
    await this.emailInput.fill(customer.email);
    await this.phoneInput.fill(customer.phone);
  }
}
