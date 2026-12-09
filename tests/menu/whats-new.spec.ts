import { test, expect } from '../../src/fixtures/base';
import { HomePage } from '../../src/pages/HomePage';
import { LocationPage } from '../../src/pages/LocationPage';
import { MenuPage } from '../../src/pages/MenuPage';
import order from '../data/order.json';
import storeLocations from '../data/store-locations.json';

test.describe("What's New menu", () => {
  test('shows Doomsday Dipping Box details @regression', async ({ page }) => {
    const home = new HomePage(page);
    const location = new LocationPage(page);
    const menu = new MenuPage(page);

    await test.step('Select a pickup store', async () => {
      await home.goto();
      await home.dismissCookieConsent();
      await home.startOrder();
      await location.selectPickupStore(
        storeLocations.california.zipcode,
        storeLocations.california.store,
      );
      await home.dismissCookieConsent();
    });

    await test.step('Open the item from What’s New', async () => {
      await menu.goto();
      await menu.openWhatsNew();
      await expect(menu.productLink(order.exclusiveItem.item)).toBeVisible();
      await menu.openProduct(order.exclusiveItem.item);
      await expect(menu.productHeading(order.exclusiveItem.item)).toBeVisible();
    });
  });

  test('adds Doomsday Dipping Box to the cart @smoke', async ({ page }) => {
    const home = new HomePage(page);
    const location = new LocationPage(page);
    const menu = new MenuPage(page);

    await test.step('Select a pickup store and open the item', async () => {
      await home.goto();
      await home.dismissCookieConsent();
      await home.startOrder();
      await location.selectPickupStore(
        storeLocations.california.zipcode,
        storeLocations.california.store,
      );
      await home.dismissCookieConsent();

      await menu.goto();
      await menu.openWhatsNew();
      await menu.openProduct(order.exclusiveItem.item);
      await expect(menu.productHeading(order.exclusiveItem.item)).toBeVisible();
    });

    await test.step('Add the item and verify the cart', async () => {
      await menu.addToCart();
      await expect(menu.cartDialog).toBeVisible();
      await expect(menu.cartSummaryHeading).toBeVisible();
      await expect(menu.cartCountButton).toContainText('1');
      await expect(menu.emptyBagHeading).toHaveCount(0);
    });
  });

  test('blocks adding more than $100 of Doomsday Dipping Box @regression', async ({ page }) => {
    const home = new HomePage(page);
    const location = new LocationPage(page);
    const menu = new MenuPage(page);

    await test.step('Select a pickup store and open the item', async () => {
      await home.goto();
      await home.dismissCookieConsent();
      await home.startOrder();
      await location.selectPickupStore(
        storeLocations.california.zipcode,
        storeLocations.california.store,
      );
      await home.dismissCookieConsent();

      await menu.goto();
      await menu.openWhatsNew();
      await menu.openProduct(order.exclusiveItem.item);
      await expect(menu.productHeading(order.exclusiveItem.item)).toBeVisible();
    });

    await test.step('Increase the item subtotal above $100 and attempt to add it', async () => {
      await menu.increaseQuantityUntilOver(100);
      await expect(menu.addToOrderButton).toContainText(
        /\$(?:10[1-9]|1[1-9]\d|[2-9]\d{2,})(?:\.\d{2})?/,
      );
      await menu.addToCart();
      await expect(menu.restrictionMessage).toBeVisible();
      await expect(menu.restrictionMessage).toContainText(
        'You cannot add more than $100 worth of items to your cart.',
      );
      await expect(menu.emptyBagHeading).toBeVisible();
      await expect(menu.checkOutButton).toHaveCount(0);
    });
  });
});
