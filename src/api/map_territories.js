/** @fileoverview Provides utility to work with territory data. */

/**
 * Filters topology data geometries into visited and non-visited datasets.
 *
 * @param {Object} dataMap - Topology data map object containing countries object with geometries.
 * @param {Object} territoriesById - Dictionary mapping territory IDs to territory objects.
 * @param {Object} visitedTerritories - Object tracking visited status keyed by territory code.
 * @returns {{ visitedDataMap: Object, nonVisitedDataMap: Object }} An object containing visited and non-visited data maps.
 */
const filterTerritories = (dataMap, territoriesById, visitedTerritories) => {
  const visitedDataMap = { ...dataMap.objects.countries };
  const nonVisitedDataMap = { ...dataMap.objects.countries };

  const visitedGeometries = [];
  const nonVisitedGeometries = [];

  for (const geometry of dataMap.objects.countries.geometries) {
    const territory = territoriesById[geometry.id];
    if (!territory) {
      console.warn(`Territory id ${geometry.id} not found in the territory list.`);
      nonVisitedGeometries.push(geometry);
      continue;
    }

    if (visitedTerritories[territory.code]) {
      visitedGeometries.push(geometry);
    } else {
      nonVisitedGeometries.push(geometry);
    }
  }

  visitedDataMap.geometries = visitedGeometries;
  nonVisitedDataMap.geometries = nonVisitedGeometries;

  return { visitedDataMap, nonVisitedDataMap };
};

export { filterTerritories };

export default {
  filterTerritories,
};

