// src/server/utils.test.ts
import { jest } from '@jest/globals';
import { getRandomPieceArray } from '../utils.ts';

describe('src/server/utils.ts - getRandomPieceArray', () => {
  const allowedKinds = ['I', 'O', 'T', 'S', 'Z', 'J', 'L'];
  const numberOfBags = 30;
  const expectedLength = allowedKinds.length * numberOfBags;

  beforeEach(() => {
    jest.resetModules();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('returns array of correct length and only allowed tetromino kinds, each bag is a permutation', () => {
    const arr = getRandomPieceArray();
    expect(arr).toHaveLength(expectedLength);

    // every element is one of the allowed kinds
    for (const v of arr) {
      expect(allowedKinds).toContain(v);
    }

    // each consecutive block of 7 should contain all allowed kinds (order may vary)
    for (let i = 0; i < arr.length; i += allowedKinds.length) {
      const chunk = arr.slice(i, i + allowedKinds.length);
      const sortedChunk = [...chunk].sort();
      const sortedAllowed = [...allowedKinds].sort();
      expect(sortedChunk).toEqual(sortedAllowed);
    }
  });

  it('is deterministic when Math.random is mocked to always return near 1 (no effective shuffling)', () => {
    const mathRandomSpy = jest.spyOn(Math, 'random').mockReturnValue(0.999);
    const arr = getRandomPieceArray();

    expect(arr).toHaveLength(expectedLength);

    // when Math.random always returns ~1, shuffle picks randomIndex === currentIndex,
    // so each bag should be in original bag order
    for (let b = 0; b < numberOfBags; b++) {
      const start = b * allowedKinds.length;
      const chunk = arr.slice(start, start + allowedKinds.length);
      expect(chunk).toEqual(allowedKinds);
    }

    mathRandomSpy.mockRestore();
  });

});