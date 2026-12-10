import { test, expect } from '../../src/fixtures/base';
import { CheckoutPage } from '../../src/pages/CheckoutPage';
import { HomePage } from '../../src/pages/HomePage';
import { LocationPage } from '../../src/pages/LocationPage';
import { MenuPage } from '../../src/pages/MenuPage';
import customers from '../data/customer.json';
import order from '../data/order.json';
import storeLocations from '../data/store-locations.json';

test.describe('Breakfast checkout', () => {
  test('completes a breakfast order with randomized store and contact details @smoke', async ({
    page,
  }) => {
    const home = new HomePage(page);
    const location = new LocationPage(page);
    const menu = new MenuPage(page);
    const checkout = new CheckoutPage(page);

    const availableStoreKeys = Object.keys(storeLocations).filter(
      (key): key is keyof typeof storeLocations => key in storeLocations,
    );
    const availableCustomers = Object.values(customers);
    const selectedStoreKey =
      availableStoreKeys[Math.floor(Math.random() * availableStoreKeys.length)];
    const selectedStore = storeLocations[selectedStoreKey];
    const selectedCustomer =
      availableCustomers[Math.floor(Math.random() * availableCustomers.length)];
    const phoneDigits = selectedCustomer.phone.replace(/\D/g, '');
    const formattedPhone = `(${phoneDigits.slice(0, 3)}) ${phoneDigits.slice(3, 6)}-${phoneDigits.slice(6)}`;

    await test.step('Select a randomized pickup store', async () => {
      await home.goto();
      await home.dismissCookieConsent();
      await home.startOrder();
      await location.selectPickupStore(selectedStore.zipcode, selectedStore.store);
      await home.dismissCookieConsent();
      await expect(home.activePickupButton).toContainText(
        new RegExp(selectedStore.store, 'i'),
      );
    });

    await test.step('Choose and add the All Day Breakfast item', async () => {
      await menu.goto();
      await home.dismissCookieConsent();
      await menu.openAllDayBreakfast();
      await menu.openProduct(order.breakfastItem.item);
      await expect(menu.productHeading(`${order.breakfastItem.item} Combo`)).toBeVisible();
      await menu.addToCart();
    });

    await test.step('Open the cart and add configured sauces and utensils', async () => {
      await menu.openCart();
      await expect(menu.cartItemHeading(order.breakfastItem.item)).toBeVisible();
      await menu.openSaucesAndUtensils([
        ...order.breakfastItem.sauces,
        ...order.breakfastItem.utensils,
      ]);

      for (const extra of [...order.breakfastItem.sauces, ...order.breakfastItem.utensils]) {
        await menu.addExtra(extra);
      }

      await menu.doneButton.click();
      for (const extra of [...order.breakfastItem.sauces, ...order.breakfastItem.utensils]) {
        await expect(menu.cartExtraHeading(extra)).toHaveCount(2);
      }
    });

    await test.step('Enter randomized contact information at checkout', async () => {
      await menu.checkOutButton.click();
      await expect(checkout.firstNameInput).toBeVisible();
      await checkout.enterContactDetails(selectedCustomer);
      await expect(checkout.firstNameInput).toHaveValue(selectedCustomer.firstName);
      await expect(checkout.lastNameInput).toHaveValue(selectedCustomer.lastName);
      await expect(checkout.emailInput).toHaveValue(selectedCustomer.email);
      await expect(checkout.phoneInput).toHaveValue(formattedPhone);
    });
  });
});
