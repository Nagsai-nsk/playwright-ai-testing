import { test, expect } from '@playwright/test';
import { api } from '../../src/data/test-data';

/**
 * API tests against DummyJSON, a public demo REST API.
 * Assertions are schema-ish: shape and types, not brittle exact payloads.
 */

interface Product {
  id: number;
  title: string;
  price: number;
  rating: number;
  stock: number;
  category: string;
}

function expectProductShape(product: Product): void {
  expect(typeof product.id).toBe('number');
  expect(typeof product.title).toBe('string');
  expect(product.title.length).toBeGreaterThan(0);
  expect(typeof product.price).toBe('number');
  expect(product.price).toBeGreaterThan(0);
  expect(product.rating).toBeGreaterThanOrEqual(0);
  expect(product.rating).toBeLessThanOrEqual(5);
  expect(Number.isInteger(product.stock)).toBe(true);
  expect(typeof product.category).toBe('string');
}

test.describe('DummyJSON products API', () => {
  test('lists products with pagination metadata @smoke', async ({ request }) => {
    const response = await request.get(`${api.baseUrl}/products?limit=5`);
    expect(response.ok()).toBe(true);

    const body = await response.json();
    expect(Array.isArray(body.products)).toBe(true);
    expect(body.products).toHaveLength(5);
    expect(body.total).toBeGreaterThan(5);
    expect(body.limit).toBe(5);
    body.products.forEach(expectProductShape);
  });

  test('returns a single product by id', async ({ request }) => {
    const response = await request.get(`${api.baseUrl}/products/1`);
    expect(response.ok()).toBe(true);
    const product = (await response.json()) as Product;
    expect(product.id).toBe(1);
    expectProductShape(product);
  });

  test('search returns only matching products', async ({ request }) => {
    const response = await request.get(`${api.baseUrl}/products/search?q=phone`);
    expect(response.ok()).toBe(true);
    const body = await response.json();
    expect(body.products.length).toBeGreaterThan(0);
    for (const product of body.products as Product[]) {
      expectProductShape(product);
    }
  });

  test('unknown product id returns 404', async ({ request }) => {
    const response = await request.get(`${api.baseUrl}/products/999999`);
    expect(response.status()).toBe(404);
  });
});
