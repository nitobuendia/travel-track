/**
 * @fileoverview Provides functionality to draw maps using the HTML5 Canvas API.
 */

import * as d3_geo from 'd3-geo';
import * as topojson from 'topojson-client';
import { territoriesById } from '../store/territory_data';
import { visitedTerritories } from '../store/visited_territory_data';
import * as map_generic from './map_generic';
import * as map_territories from './map_territories';

/**
 * Draws the world map and territory layers onto the provided canvas.
 *
 * @param {HTMLCanvasElement} canvas - The canvas element to draw on.
 * @param {Object} dataMap - The TopoJSON data map.
 */
const drawMapOnCanvas = (canvas, dataMap) => {
  const outline = { type: 'Sphere' };

  const context = canvas.getContext('2d');
  context.save();

  const width = parseInt(canvas.getAttribute('width'));
  const projection = d3_geo.geoNaturalEarth1().fitWidth(width, outline);
  const height = map_generic.calculateCanvasHeight(projection, outline);
  canvas.setAttribute('width', width);
  canvas.setAttribute('height', height);

  const path = d3_geo.geoPath().projection(projection).context(context);

  drawFeatures(context, path, outline, null, {
    strokeStyle: '#ffffff',
    lineWidth: '2',
  });

  const { visitedDataMap, nonVisitedDataMap } =
    map_territories.filterTerritories(
      dataMap,
      territoriesById,
      visitedTerritories,
    );

  drawFeatures(context, path, dataMap, visitedDataMap, {
    fillStyle: '#5ebe74',
  });

  drawFeatures(context, path, dataMap, visitedDataMap, {
    strokeStyle: '#ffffff',
    lineWidth: '0.7',
  });

  drawFeatures(context, path, dataMap, nonVisitedDataMap, {
    fillStyle: '#000000',
  });

  drawFeatures(context, path, dataMap, nonVisitedDataMap, {
    strokeStyle: '#ffffff',
    lineWidth: '0.7',
  });
};

/**
 * Draws specific geographic features onto the canvas context.
 *
 * @param {CanvasRenderingContext2D} context - The canvas rendering context.
 * @param {Function} path - The D3 geographic path generator.
 * @param {Object} dataMap - The TopoJSON data map.
 * @param {Object|null} dataFeature - The specific feature to draw, or null to draw the entire map.
 * @param {Object} attributes - Styling attributes for the drawing (e.g., fillStyle, strokeStyle).
 */
const drawFeatures = (context, path, dataMap, dataFeature, attributes) => {
  context.beginPath();

  if (dataFeature) {
    path(topojson.feature(dataMap, dataFeature));
  } else {
    path(dataMap);
  }

  let isFill = false;
  let isStroke = false;
  for (const [attributeName, attributeValue] of Object.entries(attributes)) {
    context[attributeName] = attributeValue;
    if (attributeName === 'fillStyle') isFill = true;
    if (attributeName === 'strokeStyle') isStroke = true;
  }
  if (isFill) context.fill();
  if (isStroke) context.stroke();
  context.restore();
};

export { drawMapOnCanvas };
