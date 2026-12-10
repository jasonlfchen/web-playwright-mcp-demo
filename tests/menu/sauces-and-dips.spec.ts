import { test, expect } from '../../src/fixtures/base';
import { HomePage } from '../../src/pages/HomePage';
import { LocationPage } from '../../src/pages/LocationPage';
import { MenuPage } from '../../src/pages/MenuPage';
import order from '../data/order.json';
import saucesAndDips from '../data/sauces-and-dips.json';
import storeLocations from '../data/store-locations.json';

test.describe('Breakfast sauce and dip limit', () => {
  test('prevents selecting more than six sauces or dips @regression', async ({ page }) => {
    const home = new HomePage(page);
    const location = new LocationPage(page);
    const menu = new MenuPage(page);

    const availableStoreKeys = Object.keys(storeLocations).filter(
      (key): key is keyof typeof storeLocations => key in storeLocations,
    );
    const selectedStoreKey =
      availableStoreKeys[Math.floor(Math.random() * availableStoreKeys.length)];
    const selectedStore = storeLocations[selectedStoreKey];

    await test.step('Select a randomized pickup store', async () => {
      await home.goto();
      await home.dismissCookieConsent();
      await home.startOrder();
      await location.selectPickupStore(selectedStore.zipcode, selectedStore.store);
      await home.dismissCookieConsent();
    });

    await test.step('Add the configured breakfast item', async () => {
      await menu.goto();
      await home.dismissCookieConsent();
      await menu.openAllDayBreakfast();
      await menu.openProduct(order.breakfastItem.item);
      await expect(menu.productHeading(`${order.breakfastItem.item} Combo`)).toBeVisible();
      await menu.addToCart();
      await menu.openCart();
      await expect(menu.cartItemHeading(order.breakfastItem.item)).toBeVisible();
    });

    await test.step('Select six sauces and attempt a seventh', async () => {
      const saucesToCheck = saucesAndDips.saucesAndDips.slice(
        0,
        saucesAndDips.maxSaucesOrDips + 1,
      );
      await menu.openSaucesAndUtensils(saucesToCheck);

      for (const sauce of saucesToCheck.slice(0, saucesAndDips.maxSaucesOrDips)) {
        await menu.addExtra(sauce);
      }

      await menu.addExtra(saucesToCheck[saucesAndDips.maxSaucesOrDips]);
      await expect(menu.sauceLimitAlert).toBeVisible();
    });
  });
});
