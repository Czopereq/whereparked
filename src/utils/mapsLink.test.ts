import { expect, test } from 'vitest';

import { directionsUrl, mapUrl } from './mapsLink';

test('linki do Google Maps', () => {
  expect(directionsUrl(52.2297, 21.0122)).toBe('https://www.google.com/maps/dir/?api=1&destination=52.2297,21.0122');
  expect(mapUrl(52.2297, 21.0122)).toBe('https://www.google.com/maps/search/?api=1&query=52.2297,21.0122');
});
