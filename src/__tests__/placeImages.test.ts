import { describe, expect, it } from '@jest/globals';
import { CITIES } from '../destinations/data';
import { PLACE_IMAGES } from '../destinations/placeImages';
import { PLACE_PHOTOS } from '../destinations/placePhotos';

describe('ilova ichidagi joy rasmlari', () => {
  it('har biri bazadagi joyga tegishli va muallifi (litsenziyasi) yozilgan', () => {
    const places = new Set(CITIES.flatMap((c) => c.places.map((p) => p.id)));
    const ids = Object.keys(PLACE_IMAGES);
    expect(ids.length).toBeGreaterThan(200);
    expect(ids.filter((id) => !places.has(id))).toEqual([]);
    expect(ids.filter((id) => !PLACE_PHOTOS[id]?.license)).toEqual([]);
  });
});
