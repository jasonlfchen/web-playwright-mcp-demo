# Test Plan: Breakfast Ordering

**Target:** https://www.jackinthebox.com/
**Seed:** tests/seed.spec.ts
**Date:** 2026-12-09

## Overview
Validate a pickup breakfast order from store selection through checkout contact details, without submitting the order or payment, and verify the cart enforces a six-sauce-or-dip maximum after adding the breakfast item. Choose stores and customer details from the available JSON data. Browser exploration could not be completed because the browser test session is not initialized, so the exact limit feedback and UI transitions need confirmation.

## Preconditions
- Start from the application root in a fresh browser session with no authenticated user and no pre-existing cart.
- Use `tests/data/store-locations.json` as the available pickup locations:
  - Colorado: ZIP `80220`, store `15255 E 38TH AVE`.
  - California: ZIP `91030`, store `901 W LAS TUNAS DR`.
- Use `tests/data/order.json` for breakfast item `Loaded Breakfast Sandwich` and sauces `Buttermilk Ranch Dip Cup` and `Soy Sauce Packet`.
- Use `tests/data/customer.json` for contact details. Select one complete customer record at random; do not mix fields from different records.
- Never submit the final order or payment.

## Scenarios

### Scenario 1.1 — Complete a breakfast checkout with randomized store and contact details
- **Priority:** P1
- **Tags:** @smoke
- **Preconditions:** Fresh session at the application root; store, item, sauce, and customer data are available from the JSON files above.
- **Steps:**
  1. Start a pickup order and randomly select one entry from `tests/data/store-locations.json` — expected: pickup is set to the selected store, either the Denver-area store in Colorado or the California store.
  2. Open **All Day Breakfast** and select `Loaded Breakfast Sandwich` from `tests/data/order.json` — expected: the breakfast item details are displayed and the item can be added.
  3. Add the breakfast item to the order — expected: the cart reflects the item.
  4. Open the cart — expected: the breakfast item is visible in the cart.
  5. Add each sauce listed in `order.breakfastItem.sauces` and request utensils — expected: the selected sauces and utensils are included with the order.
  6. Choose **Done** — expected: the flow returns to the order/cart summary with the item and selected extras retained.
  7. Choose **Checkout** — expected: checkout displays the selected pickup location and contact-information fields.
  8. Randomly select one complete record from `tests/data/customer.json` and enter its first name, last name, email, and phone — expected: the contact fields contain the selected record's values.
- **Assertions:**
  - The selected pickup store matches one complete entry from `store-locations.json`.
  - The order summary contains `Loaded Breakfast Sandwich`, both configured sauces, and the utensil selection.
  - The contact information matches one complete customer record from `customer.json`.
  - Checkout is reached without submitting the order or payment.
- **Edge cases considered:** Random choice covers both store entries across repeated runs; a selected location or breakfast item is unavailable; one configured sauce is missing or cannot be added; utensils are unavailable; checkout loses the selected store, item, extras, or contact details.

### Scenario 2.1 — Prevent adding more than six sauces or dips
- **Priority:** P1
- **Tags:** @regression
- **Preconditions:** Fresh unauthenticated session with an empty cart; a pickup store is selected from `tests/data/store-locations.json`; the breakfast item is available from `tests/data/order.json`.
- **Steps:**
  1. Start a pickup order and randomly select one store from `tests/data/store-locations.json` — expected: pickup is set to the selected store.
  2. Open **All Day Breakfast**, select `Loaded Breakfast Sandwich`, and add it to the order — expected: the breakfast item is added.
  3. Open the cart and open **Sauces and Utensils** — expected: sauce and dip options are displayed.
  4. Select six distinct sauces or dips, excluding utensils — expected: all six selections are retained.
  5. Attempt to select a seventh sauce or dip — expected: the additional selection is blocked or a clear limit message appears, and the total remains six.
- **Assertions:**
  - The cart contains the breakfast item with no more than six sauces or dips selected.
  - The seventh sauce-or-dip selection cannot be retained.
  - The flow does not continue to checkout or submit an order.
- **Edge cases considered:** The selected store offers a different set of sauces; a sauce becomes unavailable during selection; the limit is enforced by disabling the increment control versus showing a validation message.

## Not covered (and why)
- Final order submission and payment are excluded to avoid placing an order.
- Exact UI labels and intermediate screens are not confirmed because browser exploration was blocked by the uninitialized test session.
- Checkout contact entry is covered only in Scenario 1.1; Scenario 2.1 ends in the cart to isolate the sauce limit.
