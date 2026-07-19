/**
 * @fileoverview Provides functionality to draw maps using the SVG API.
 */

import * as d3_geo from 'd3-geo';
import * as topojson from 'topojson-client';
import { territoriesById } from '../store/territory_data';
import { visitedTerritories } from '../store/visited_territory_data';
import * as map_generic from './map_generic';
import * as map_territories from './map_territories';

const _SVG_NS_URI = 'http://www.w3.org/2000/svg';

/**
 * Handles click events on territory SVG elements to toggle their visited state.
 *
 * @param {Event} event - The DOM click event.
 */
const clickTerritoryHandler = (event) => {
  const clickedTerritory = event.target;
  const territoryId = clickedTerritory.getAttribute('id');
  if (!territoryId) {
    console.warn('Clicked territory is not in the database.');
    return;
  }
  const territory = territoriesById[territoryId];
  if (!territory) {
    console.warn(`Territory id ${territoryId} is not in the database.`);
    return;
  }
  const territoryCode = territory.code;
  const visitedState = visitedTerritories[territoryCode];
  visitedTerritories[territoryCode] = !visitedState;
};

/**
 * Draws the world map and territory layers onto the provided SVG element.
 *
 * @param {SVGElement} svg - The SVG element to draw on.
 * @param {Object} dataMap - The TopoJSON data map.
 */
const drawMapOnSvg = (svg, dataMap) => {
  const outline = { type: 'Sphere' };

  const container = svg.parentElement;
  const containerRect = container.getBoundingClientRect();
  const width = containerRect.width;
  const projection = d3_geo.geoNaturalEarth1().fitWidth(width, outline);
  const height = map_generic.calculateCanvasHeight(projection, outline);

  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);

  const path = d3_geo.geoPath().projection(projection);

  drawFeatures(svg, path, outline, null, {
    stroke: '#ffffff',
    fill: 'none',
  });

  const { visitedDataMap, nonVisitedDataMap } =
    map_territories.filterTerritories(
      dataMap,
      territoriesById,
      visitedTerritories,
    );

  drawTerritories(svg, path, dataMap, visitedDataMap, {
    'click': clickTerritoryHandler,
    'fill': '#5ebe74',
    'stroke': '#ffffff',
    'stroke-width': '0.7',
  });

  drawTerritories(svg, path, dataMap, nonVisitedDataMap, {
    'click': clickTerritoryHandler,
    'fill': '#000000',
    'stroke': '#ffffff',
    'stroke-width': '0.7',
  });
};

/**
 * Draws specific geographic features into the SVG element.
 *
 * @param {SVGElement} svg - The SVG element to draw on.
 * @param {Function} path - The D3 geographic path generator.
 * @param {Object} dataMap - The TopoJSON data map.
 * @param {Object|null} dataFeature - The specific feature to draw, or null to draw the entire map.
 * @param {Object} attributes - Styling and event attributes for the SVG path element.
 */
const drawFeatures = (svg, path, dataMap, dataFeature, attributes) => {
  const dPath = dataFeature
    ? path(topojson.feature(dataMap, dataFeature))
    : path(dataMap);

  const pathElement = document.createElementNS(_SVG_NS_URI, 'path');
  pathElement.setAttribute('d', dPath);
  for (const [attributeName, attributeValue] of Object.entries(attributes)) {
    if (['click', 'hover'].includes(attributeName)) {
      pathElement.addEventListener(attributeName, attributeValue);
      continue;
    }
    if (attributeName === 'title') {
      pathElement.setAttribute('alt', attributeValue);
      const pathTitle = document.createElementNS(_SVG_NS_URI, 'title');
      pathTitle.textContent = attributeValue;
      pathElement.appendChild(pathTitle);
    }
    pathElement.setAttribute(attributeName, attributeValue);
  }

  svg.appendChild(pathElement);
};

/**
 * Draws individual territories from a geographic feature collection into the SVG element.
 *
 * @param {SVGElement} svg - The SVG element to draw on.
 * @param {Function} path - The D3 geographic path generator.
 * @param {Object} dataMap - The TopoJSON data map.
 * @param {Object} dataFeature - The feature collection containing the territories.
 * @param {Object} attributes - Styling and event attributes for the territories.
 */
const drawTerritories = (svg, path, dataMap, dataFeature, attributes) => {
  const geometryType = dataFeature.type;
  for (const geometry of dataFeature.geometries) {
    const territoryGeometry = {
      type: geometryType,
      geometries: [geometry],
    };

    const territoryAttributes = { ...attributes };

    if (geometry.id) {
      territoryAttributes['id'] = geometry.id;
    }

    const territory = territoriesById[geometry.id];
    if (territory) {
      territoryAttributes['title'] = territory.name;
    } else {
      territoryAttributes['title'] = geometry.properties.name;
    }

    drawFeatures(svg, path, dataMap, territoryGeometry, territoryAttributes);
  }
};

export { drawMapOnSvg };
