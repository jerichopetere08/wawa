/* Hinundayan DRRM WebGIS
 * Loads an external GeoJSON FeatureCollection, styles each point by feature type/risk,
 * and provides switchable raster basemaps and informative popups.
 */

// Study-area view center (Hinundayan, Southern Leyte).
const MAP_CENTER = [10.35, 125.245];
const INITIAL_ZOOM = 13;

// Primary reference point: Hinundayan Central School.
// This is a map reference only, NOT a verified Municipal Hall/CDRRMO location.
const referenceLatitude = 10.349708;
const referenceLongitude = 125.250793;

const GEOJSON_URL = "data/hinundayan_hazards.geojson";

const map = L.map("map", { zoomControl: true }).setView(MAP_CENTER, INITIAL_ZOOM);

const streetBasemap = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
});

const imageryBasemap = L.tileLayer(
  "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
  { maxZoom: 19, attribution: "Tiles &copy; Esri and its partners" }
);

streetBasemap.addTo(map);

const floodLayer = L.layerGroup();
const landslideLayer = L.layerGroup();
const facilityLayer = L.layerGroup();
const proposedLayer = L.layerGroup();
const screeningLayer = L.layerGroup();

const referenceMarker = L.marker([referenceLatitude, referenceLongitude], {
  title: "Map reference point"
}).bindPopup(
  "<h3 class='popup-title'>Map reference point</h3>" +
  "<div class='popup-row'>Hinundayan Central School coordinates</div>" +
  "<div class='popup-row'>Reference marker only; not a Municipal Hall or command-center location.</div>"
).addTo(map);

L.control.layers(
  { "OpenStreetMap — Streets": streetBasemap, "Esri — World Imagery": imageryBasemap },
  {
    "Flood indicators": floodLayer,
    "Landslide indicators": landslideLayer,
    "Potential evacuation facilities": facilityLayer,
    "Proposed facilities": proposedLayer,
    "Screening point": screeningLayer,
    "Map reference point": referenceMarker
  },
  { collapsed: false }
).addTo(map);

function safeText(value, fallback = "Not provided") {
  return value === undefined || value === null || String(value).trim() === "" ? fallback : String(value);
}

function riskColor(properties) {
  const type = safeText(properties.feature_type, "");
  const risk = safeText(properties.risk_level, "").toLowerCase();

  if (type === "Potential Evacuation Facility") return "#1677B8";
  if (type === "Proposed Facility") return "#7952A3";
  if (type === "Screening Point") return "#929DA5";

  if (risk === "high") return type === "Landslide" ? "#9b2226" : "#D62828";
  if (risk === "moderate" || risk === "low/moderate") return "#F4A261";
  if (risk === "low") return "#2A9D62";
  return "#929DA5";
}

function popupHtml(properties, latlng) {
  const name = safeText(properties.name);
  const type = safeText(properties.feature_type);
  const risk = safeText(properties.risk_level);
  const barangay = safeText(properties.barangay);
  const notes = safeText(properties.capacity_or_notes || properties.remarks);
  const status = safeText(properties.status);
  const color = riskColor(properties);
  return `
    <h3 class="popup-title">${name}</h3>
    <div class="popup-row"><span class="popup-label">Barangay:</span> ${barangay}</div>
    <div class="popup-row"><span class="popup-label">Feature type:</span> ${type}</div>
    <div class="popup-row"><span class="popup-label">Risk level:</span>
      <span class="risk-pill" style="background:${color}">${risk}</span></div>
    <div class="popup-row"><span class="popup-label">Coordinates:</span>
      ${latlng.lat.toFixed(6)}, ${latlng.lng.toFixed(6)}</div>
    <div class="popup-row"><span class="popup-label">Status:</span> ${status}</div>
    <div class="popup-row"><span class="popup-label">Remarks / capacity:</span> ${notes}</div>
  `;
}

function markerForFeature(feature, latlng) {
  const p = feature.properties || {};
  const type = safeText(p.feature_type, "");
  const color = riskColor(p);

  if (type === "Potential Evacuation Facility" || type === "Proposed Facility") {
    return L.marker(latlng, {
      title: safeText(p.name),
      icon: L.divIcon({
        className: "custom-facility-marker",
        html: `<span style="display:block;width:14px;height:14px;background:${color};border:2px solid white;border-radius:3px;box-shadow:0 0 0 1px #34495e"></span>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      })
    });
  }

  return L.circleMarker(latlng, {
    radius: type === "Screening Point" ? 7 : 6,
    color: "#ffffff",
    weight: 1.5,
    fillColor: color,
    fillOpacity: 0.9
  });
}

function addFeatureToLayer(feature, layer) {
  const p = feature.properties || {};
  layer.bindPopup(popupHtml(p, feature.geometry && feature.geometry.coordinates
    ? L.latLng(feature.geometry.coordinates[1], feature.geometry.coordinates[0])
    : L.latLng(MAP_CENTER[0], MAP_CENTER[1])));
}

function updateSummary(features) {
  const countType = (type) => features.filter(f => f.properties.feature_type === type).length;
  document.getElementById("total-count").textContent = features.length;
  document.getElementById("flood-count").textContent = countType("Flood");
  document.getElementById("landslide-count").textContent = countType("Landslide");
  document.getElementById("facility-count").textContent =
    countType("Potential Evacuation Facility") + countType("Proposed Facility");
}

fetch(GEOJSON_URL)
  .then(response => {
    if (!response.ok) throw new Error(`GeoJSON request failed: ${response.status} ${response.statusText}`);
    return response.json();
  })
  .then(data => {
    if (data.type !== "FeatureCollection" || !Array.isArray(data.features)) {
      throw new Error("The data file is not a valid GeoJSON FeatureCollection.");
    }

    const geojsonLayer = L.geoJSON(data, {
      pointToLayer: markerForFeature,
      onEachFeature: addFeatureToLayer
    });

    data.features.forEach(feature => {
      const type = safeText(feature.properties && feature.properties.feature_type, "");
      if (type === "Flood") floodLayer.addLayer(L.geoJSON(feature, { pointToLayer: markerForFeature, onEachFeature: addFeatureToLayer }));
      else if (type === "Landslide") landslideLayer.addLayer(L.geoJSON(feature, { pointToLayer: markerForFeature, onEachFeature: addFeatureToLayer }));
      else if (type === "Potential Evacuation Facility") facilityLayer.addLayer(L.geoJSON(feature, { pointToLayer: markerForFeature, onEachFeature: addFeatureToLayer }));
      else if (type === "Proposed Facility") proposedLayer.addLayer(L.geoJSON(feature, { pointToLayer: markerForFeature, onEachFeature: addFeatureToLayer }));
      else screeningLayer.addLayer(L.geoJSON(feature, { pointToLayer: markerForFeature, onEachFeature: addFeatureToLayer }));
    });

    updateSummary(data.features);
    const bounds = geojsonLayer.getBounds();
    if (bounds.isValid()) map.fitBounds(bounds.pad(0.08));
    document.getElementById("load-status").textContent = `Loaded ${data.features.length} GeoJSON point features.`;
  })
  .catch(error => {
    console.error("WebGIS data-loading error:", error);
    const status = document.getElementById("load-status");
    status.textContent = `Could not load spatial data. Check the GeoJSON path and run from a web server. (${error.message})`;
    status.classList.add("error");
  });
