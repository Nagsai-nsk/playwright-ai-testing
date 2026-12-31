import { test, expect } from '../../src/fixtures/test';
import { products } from '../../src/data/test-data';

test.describe('SauceDemo inventory and cart', () => {
  test('adding items updates the cart badge @smoke', async ({ authenticatedInventory }) => {
    await authenticatedInventory.addToCart(products.backpack);
    await expect(authenticatedInventory.header.cartBadge).toHaveText('1');

    await authenticatedInventory.addToCart(products.bikeLight);
    await expect(authenticatedInventory.header.cartBadge).toHaveText('2');

    await authenticatedInventory.removeFromCart(products.backpack);
    await expect(authenticatedInventory.header.cartBadge).toHaveText('1');
  });

  test('sorting by price low to high orders the catalogue', async ({
    authenticatedInventory,
  }) => {
    await authenticatedInventory.sortBy('lohi');
    const prices = await authenticatedInventory.itemPrices();
    expect(prices).toEqual([...prices].sort((a, b) => a - b));
  });

  test('sorting by name Z to A reverses the catalogue', async ({ authenticatedInventory }) => {
    await authenticatedInventory.sortBy('za');
    const names = await authenticatedInventory.itemNames();
    expect(names[0]).toContain('Test.allTheThings()');
    expect(names.at(-1)).toContain('Sauce Labs Backpack');
  });

  test('cart page lists added items and supports removal', async ({
    authenticatedInventory,
    cartPage,
  }) => {
    await authenticatedInventory.addToCart(products.backpack);
    await authenticatedInventory.addToCart(products.fleeceJacket);
    await authenticatedInventory.header.openCart();

    await expect(cartPage.items).toHaveCount(2);
    await expect(cartPage.itemByName(products.backpack.name)).toContainText('$29.99');

    await cartPage.remove(products.backpack);
    await expect(cartPage.items).toHaveCount(1);
    await expect(cartPage.itemByName(products.fleeceJacket.name)).toBeVisible();
  });
});
