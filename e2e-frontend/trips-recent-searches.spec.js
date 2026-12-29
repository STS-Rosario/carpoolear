const { test, expect } = require('@playwright/test');
const {
  MOCK_CONFIG,
  makeMockTrip,
  paginated,
  freezeClock,
  setupCatchAllMock,
  setupCommonMocks,
  setupAuthState,
  waitForPageReady,
} = require('./shared/mocks');

const CITIES = [
  { id: 1, name: 'Rosario', state: 'Santa Fe', country: 'AR', lat: '-32.9468', lng: '-60.6393', importance: 1 },
  { id: 2, name: 'Mendoza', state: 'Mendoza', country: 'AR', lat: '-32.8895', lng: '-68.8458', importance: 1 },
  { id: 3, name: 'Salta', state: 'Salta', country: 'AR', lat: '-24.7821', lng: '-65.4232', importance: 1 },
];

function json(route, body) {
  return route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(body),
  });
}

/** Returns the list of routes searched, e.g. ['Rosario > Mendoza']. */
async function setup(page, { autoSearch = false } = {}) {
  await freezeClock(page);
  await setupCatchAllMock(page);
  await setupCommonMocks(page);
  await setupAuthState(page);
  await page.addInitScript(() =>
    localStorage.setItem('app_store_prompt_dismissed', 'true')
  );

  const config = { ...MOCK_CONFIG, osm_country: 'AR', trips_auto_search: autoSearch };
  await page.route('**/api/config', (route) => json(route, config));
  await page.route('**/api/retoken', (route) => json(route, { token: 'mock', config }));
  await page.route('**/api/trips/autocomplete**', (route) => {
    const name = new URL(route.request().url()).searchParams.get('name') || '';
    json(route, {
      nodes_geos: CITIES.filter((city) => city.name === name),
    });
  });
  await page.route(/\/api\/trips\/1$/, (route) => json(route, { data: makeMockTrip(1) }));

  const searched = [];
  await page.route(/\/api\/trips(\?.*)?$/, (route) => {
    const query = new URL(route.request().url()).searchParams;
    searched.push(`${query.get('origin_name') || ''} > ${query.get('destination_name') || ''}`);
    json(route, paginated([makeMockTrip(1)]));
  });
  return searched;
}

async function pickCity(page, field, city) {
  await page.locator(`#${field} input`).fill('');
  await page.locator(`#${field} input`).pressSequentially(city);
  await page.locator(`#${field} .osm-autocomplete-results button`).first().click();
}

async function searchTrips(page, origin, destination) {
  await pickCity(page, 'from_town', origin);
  await pickCity(page, 'to_town', destination);
  await page.getByTestId('trips-search-submit').getByRole('button').click();
  await expectUrl(page, origin, destination);
}

async function expectUrl(page, origin, destination) {
  await page.waitForURL((url) =>
    url.searchParams.get('origin_name') === origin &&
    url.searchParams.get('destination_name') === destination
  );
}

async function expectForm(page, origin, destination) {
  await expect(page.locator('#from_town input')).toHaveValue(origin);
  await expect(page.locator('#to_town input')).toHaveValue(destination);
}

test.describe('Trip search history', () => {
  test('back and forward restore the form and the results of each search', async ({ page }) => {
    const searched = await setup(page);
    await page.goto('/trips');
    await waitForPageReady(page);
    await searchTrips(page, 'Rosario', 'Mendoza');
    await searchTrips(page, 'Salta', 'Rosario');

    await page.getByTestId('trip-card-hit-area').first().click();
    await page.waitForURL(/\/trips\/1$/);
    await page.goBack();
    await expectForm(page, 'Salta', 'Rosario');

    await page.goBack();
    await expectForm(page, 'Rosario', 'Mendoza');
    await expect.poll(() => searched.at(-1)).toBe('Rosario > Mendoza');

    await page.goBack();
    await expectForm(page, '', '');
    await expect.poll(() => searched.at(-1)).toBe(' > ');

    await page.goForward();
    await expectForm(page, 'Rosario', 'Mendoza');
    await expect.poll(() => searched.at(-1)).toBe('Rosario > Mendoza');
  });

  test('going back with auto search does not search again or add history entries', async ({ page }) => {
    const searched = await setup(page, { autoSearch: true });
    await page.goto('/trips');
    await waitForPageReady(page);
    await pickCity(page, 'from_town', 'Rosario');
    await expectUrl(page, 'Rosario', null);
    await pickCity(page, 'to_town', 'Mendoza');
    await expectUrl(page, 'Rosario', 'Mendoza');
    await expect.poll(() => searched.at(-1)).toBe('Rosario > Mendoza');
    const entries = await page.evaluate(() => history.length);
    const requests = searched.length;

    await page.goBack();
    await expectForm(page, 'Rosario', '');
    await expect.poll(() => searched.at(-1)).toBe('Rosario > ');
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => history.length)).toBe(entries);
    expect(searched.length).toBe(requests + 1);

    await page.goForward();
    await expectForm(page, 'Rosario', 'Mendoza');
  });

  test('repeats and removes recent searches after a reload', async ({ page }) => {
    const searched = await setup(page);
    await page.goto('/trips');
    await waitForPageReady(page);
    await expect(page.getByTestId('recent-searches')).toHaveCount(0);
    await searchTrips(page, 'Rosario', 'Mendoza');
    await searchTrips(page, 'Salta', 'Rosario');

    await page.goto('/trips?clearSearch=true');
    await waitForPageReady(page);
    await expectForm(page, '', '');
    const recent = page.getByTestId('recent-search');
    await expect(recent).toHaveCount(2);

    await recent.filter({ hasText: 'Rosario → Mendoza' }).click();
    await expectForm(page, 'Rosario', 'Mendoza');
    await expectUrl(page, 'Rosario', 'Mendoza');
    await expect.poll(() => searched.at(-1)).toBe('Rosario > Mendoza');
    await expect(recent.first()).toContainText('Rosario → Mendoza');

    await page.getByTestId('recent-search-remove').first().click();
    await expect(recent).toHaveCount(1);
    await page.getByTestId('recent-searches-clear').click();
    await expect(page.getByTestId('recent-searches')).toHaveCount(0);
  });

  test('shows recent searches on the mobile home', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const searched = await setup(page);
    await page.goto('/trips');
    await waitForPageReady(page);
    await page.locator('.trips-mobile-home__role-card').first().click();
    await searchTrips(page, 'Rosario', 'Mendoza');

    await page.goto('/trips?clearSearch=true');
    await waitForPageReady(page);
    await page.getByTestId('recent-search').click();
    await expectUrl(page, 'Rosario', 'Mendoza');
    await expect.poll(() => searched.at(-1)).toBe('Rosario > Mendoza');
  });
});
