/**
 * @fileoverview Store module that loads and parses the base territory data.
 */

import territoryData from '../data/world.json';

/** @type {Set<Object>} */
const territoriesSet = new Set();
/** @type {Record<string, Object>} */
const territoriesByCode = {};
/** @type {Record<string, Object>} */
const territoriesById = {};

const territories = territoryData.territories;
for (const territory of territories) {
  const frozenTerritory = Object.freeze(territory);
  territoriesSet.add(frozenTerritory);
  territoriesByCode[territory.code] = frozenTerritory;
  territoriesById[territory.id] = frozenTerritory;
}

territoriesSet.add = undefined;
territoriesSet.delete = undefined;
territoriesSet.clear = undefined;

Object.freeze(territoriesByCode);
Object.freeze(territoriesById);

/**
 * Metadata related to the entire dataset of territories.
 * @type {{ id: string, size: number, name: string, memberName: string }}
 */
const territoryMetadata = Object.freeze({
  id: territoryData.id,
  size: territoriesSet.size,
  name: territoryData.name,
  memberName: territoryData.memberName,
});

export {
  territoryMetadata,
  territoriesSet,
  territoriesByCode,
  territoriesById,
};
