/** @fileoverview Store module for tracking and persisting visited territories. */

import { reactive, watch } from 'vue';
import { territoriesByCode, territoryMetadata } from './territory_data';

const _LOCAL_STORAGE_KEY = 'travel-track-visited-territories';

/**
 * Loads the visited territories cache from localStorage.
 *
 * @returns {Record<string, boolean>} Object containing visited territory states keyed by territory code.
 */
const loadCache = () => {
  const cache = typeof localStorage !== 'undefined' ? localStorage.getItem(_LOCAL_STORAGE_KEY) : null;
  return cache ? JSON.parse(cache) : {};
};

/**
 * Prunes invalid territory codes and falsy entries from the visited territories object.
 *
 * @param {Record<string, boolean>} data - Visited territories state object.
 * @returns {Record<string, boolean>} The cleaned visited territories object.
 */
const pruneCache = (data) => {
  for (const [territoryCode, territoryState] of Object.entries(data)) {
    if (!territoryState || !territoriesByCode[territoryCode]) {
      delete data[territoryCode];
    }
  }
  return data;
};

const rawData = pruneCache(loadCache());
/**
 * A reactive store containing the visited territories.
 * @type {Record<string, boolean>}
 */
const visitedTerritoriesStore = reactive(rawData);

Object.defineProperties(visitedTerritoriesStore, {
  visitedCount: {
    get() {
      return Object.values(this).filter(Boolean).length;
    },
    enumerable: false,
  },
  visitedPercentage: {
    get() {
      const count = this.visitedCount;
      return Math.round((100 * count) / territoryMetadata.size);
    },
    enumerable: false,
  },
});

watch(
  visitedTerritoriesStore,
  (newState) => {
    for (const key of Object.keys(newState)) {
      if (!newState[key]) {
        delete newState[key];
      }
    }
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(_LOCAL_STORAGE_KEY, JSON.stringify(newState));
    }
  },
  { deep: true }
);

export const TEST_ONLY = { loadCache, pruneCache };
export { visitedTerritoriesStore as visitedTerritories };
