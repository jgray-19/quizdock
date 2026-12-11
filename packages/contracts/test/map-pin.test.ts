import { describe, expect, it } from 'vitest';
import { distanceKm, formatPin, mapPinShare, parsePin } from '../src/map-pin';

const CERN = { lat: 46.2338, lon: 6.047 };
const PARIS = { lat: 48.8566, lon: 2.3522 };
const LONDON = { lat: 51.5074, lon: -0.1278 };
const NEW_YORK = { lat: 40.7128, lon: -74.006 };

describe('distanceKm', () => {
  it('matches known great-circle distances', () => {
    expect(distanceKm(LONDON, NEW_YORK)).toBeCloseTo(5570, -1);
    expect(distanceKm(CERN, PARIS)).toBeCloseTo(402, -1);
  });
  it('is zero on the target and symmetric', () => {
    expect(distanceKm(CERN, CERN)).toBe(0);
    expect(distanceKm(PARIS, CERN)).toBe(distanceKm(CERN, PARIS));
  });
  it('is half the circumference between antipodes', () => {
    expect(distanceKm({ lat: 0, lon: 0 }, { lat: 0, lon: 180 })).toBeCloseTo(Math.PI * 6371, 6);
  });
});

describe('mapPinShare', () => {
  it('is 1 on the target and 1/e at 1500 km', () => {
    expect(mapPinShare(0)).toBe(1);
    expect(mapPinShare(1500)).toBeCloseTo(Math.exp(-1), 12);
  });
});

describe('parsePin', () => {
  it('reads back what formatPin writes', () => {
    expect(parsePin(formatPin(CERN))).toEqual(CERN);
  });
  it('wraps a longitude past the date line', () => {
    expect(parsePin('10,190')).toEqual({ lat: 10, lon: -170 });
  });
  it('refuses what is not a pin', () => {
    for (const bad of ['', '91,0', 'a,b', '1;2', '1,2,3', 12, null]) {
      expect(parsePin(bad)).toBeNull();
    }
  });
});
