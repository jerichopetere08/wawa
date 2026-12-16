# Hinundayan Interactive Hazard & Evacuation WebGIS

A responsive Leaflet.js web map for the supplied point-based flood indicators, landslide indicators, potential evacuation-facility locations, proposed facilities, and one screening point in Hinundayan, Southern Leyte.

## Project files

```text
hinundayan_interactive_hazard_webgis/
├── index.html
├── style.css
├── script.js
├── README.md
└── data/
    ├── hinundayan_spatial_data.csv
    └── hinundayan_hazards.geojson
```

## Important interpretation and data-quality note

- The supplied flood and landslide records are **point indicators**. They are not hazard-zone polygons and do not establish the actual geographic extent of a flood or landslide hazard.
- The supplied risk classifications are reproduced from the submitted dataset. The landslide label `Low/Moderate` is normalized to `Moderate` for styling, while the original label is retained in the notes.
- School and multipurpose-building coordinates are treated as **potential facility candidates** or **proposed facilities**. They are not asserted to be officially designated, inspected, accessible, or safe evacuation centers. Lungsodaan Elementary School is flagged as previously assessed and requiring verification.
- The reference marker uses Hinundayan Central School coordinates because a verified Municipal Hall/CDRRMO coordinate was not supplied. It is explicitly not labelled as the command center.
- Verify all coordinates, hazard classes, facility status, capacity, accessibility, and safety with the MDRRMO/LGU and authoritative agency datasets before real-world use.

## Run locally

Do not open `index.html` directly with `file://`, because browsers commonly block `fetch()` for local files.

### Option A — Python local server

1. Install Python if it is not already installed.
2. Open a terminal in this project folder.
3. Run:

   ```bash
   python -m http.server 8000
   ```

4. Open `http://localhost:8000` in your browser.

### Option B — VS Code Live Server

Open the folder in VS Code, install the Live Server extension, right-click `index.html`, and select **Open with Live Server**.

## Deploy to GitHub Pages

1. Create a **public** GitHub repository, for example `hinundayan-hazard-webgis`.
2. Upload/push all project files and folders, preserving the `data/` folder structure.
3. In the repository, open **Settings → Pages**.
4. Under **Build and deployment**, choose **Deploy from a branch**.
5. Select branch `main` and folder `/ (root)`, then save.
6. Wait for GitHub Pages to publish. Open the Pages URL shown in Settings → Pages.
7. Confirm that the map loads and the browser Network tab shows a successful request for `data/hinundayan_hazards.geojson`.

All project references use relative paths, so the same files work on GitHub Pages when the folder structure is preserved.

## Use in CodePen

CodePen's normal Pen editor does not serve a local project folder with a relative `data/` directory. The app's required `fetch()` call therefore needs a hosted GeoJSON URL in CodePen.

1. Put `data/hinundayan_hazards.geojson` in your public GitHub repository.
2. Open the GeoJSON file on GitHub and select **Raw**. Copy the raw file URL.
3. In CodePen, create a new Pen:
   - HTML panel: paste the contents of `index.html` body markup (omit the document's outer `<!doctype>`, `<html>`, `<head>`, and `<body>` wrappers; keep the header, main, footer, and script references as appropriate).
   - CSS panel: paste `style.css`.
   - JS panel: paste `script.js`.
4. In CodePen **Settings → JavaScript**, add the Leaflet 1.9.4 JavaScript CDN:
   `https://unpkg.com/leaflet@1.9.4/dist/leaflet.js`
5. In CodePen **Settings → HTML**, add the Leaflet 1.9.4 CSS CDN:
   `https://unpkg.com/leaflet@1.9.4/dist/leaflet.css`
6. Change the `GEOJSON_URL` constant in the JS panel to the public raw GeoJSON URL you copied, for example:
   `const GEOJSON_URL = "https://raw.githubusercontent.com/USERNAME/REPOSITORY/main/data/hinundayan_hazards.geojson";`
7. Remove the `<link>` and `<script>` CDN tags from the pasted HTML if you already added them in Pen Settings, to avoid loading Leaflet twice.

## Data format

The CSV contains the normalized combined dataset. The GeoJSON is a FeatureCollection with Point geometries. Coordinates are stored in the required GeoJSON order: `[longitude, latitude]`.

## Implemented course requirements

1. Semantic HTML5 structure (`header`, `main`, `aside`, `footer`) and CDN/style/script links.
2. CSS typography and disaster-response color hierarchy.
3. Responsive CSS Grid/Flexbox layout and explicit map dimensions/box sizing.
4. Leaflet map initialization and study-area view.
5. OpenStreetMap and Esri World Imagery raster basemaps with layer switcher.
6. JavaScript latitude/longitude variables and a plotted reference marker.
7. GeoJSON FeatureCollection, Point geometries, and structured properties.
8. Raw CSV and converted GeoJSON included.
9. External GeoJSON loaded dynamically with `fetch()` and rendered using `L.geoJSON()`.
10. Popups display name, barangay, feature type, risk, coordinates, status, and notes with fallbacks for missing values.
11. Conditional risk styling and distinct facility symbols.
12. Matching in-page legend, layer toggles, responsive interface, and data summary.
13. GitHub Pages deployment instructions and relative asset paths.

## Troubleshooting

- **Map appears but points do not:** check that `data/hinundayan_hazards.geojson` exists at that exact path and that you are using a local web server or GitHub Pages.
- **404 for GeoJSON:** confirm that `data/` is at the repository root and filenames match exactly (GitHub Pages paths are case-sensitive).
- **Blank basemap:** check internet access and browser console/network errors; raster tiles require an internet connection.
- **CodePen CORS/fetch issue:** use the public raw GitHub GeoJSON URL and confirm the repository is public.
