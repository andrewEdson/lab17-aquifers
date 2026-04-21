# Global Aquifer Systems — Web Map

Leaflet web map of the IGRAC *Global Aquifer System Boundary* dataset (1,693 polygons). Built as the QGIS2WEB-equivalent export for Lab 17.

## Structure

```
webmap/
├── index.html            # Map page (Leaflet + CSS/JS loaders)
├── css/qgis2web.css      # Page + popup + legend styling
├── js/qgis2web.js        # Leaflet app: basemaps, styling, popup, legend
├── data/aquifers.geojson # Exported from QGIS (EPSG:4326, 13 MB)
└── .nojekyll             # Tells GitHub Pages to serve the folder as-is
```

## Run locally

```
cd webmap
python3 -m http.server 8000
# open http://127.0.0.1:8000
```

Opening `index.html` directly will fail because `fetch()` of the GeoJSON is blocked under `file://`. Any local static server works.

## Deploy to GitHub Pages

1. Create a new repository on GitHub (e.g. `lab17-aquifers`).
2. From this `webmap/` folder:
   ```
   git init
   git add .
   git commit -m "Lab 17 web map"
   git branch -M main
   git remote add origin https://github.com/<user>/lab17-aquifers.git
   git push -u origin main
   ```
3. In the repo on GitHub: **Settings → Pages → Build from branch → `main` / `/ (root)`**.
4. Wait ~1 minute, then visit `https://<user>.github.io/lab17-aquifers/`.

## Popup fields

As required by the lab, pop-ups show only:

| Field in GeoJSON | Label in pop-up         |
| ---------------- | ----------------------- |
| `aquifer`        | **Aquifer Name**        |
| `m_per_year`     | **Meters Change per Year** |

All other original attributes (`ogc_fid`, `broader`, `fid`) were set to *Hidden* in the QGIS attribute form and stripped from the GeoJSON on export.

## Basemap

ESRI *World Physical Map* (matches the QuickMapServices "ESRI Physical" choice in the lab). Two alternates are available in the layer control (ESRI Topographic, OpenStreetMap). `World_Physical_Map` caps at zoom 8 by design.

## Data source

International Groundwater Resources Assessment Centre (IGRAC) — *Global Aquifer System Boundary* (layer `geonode:sourcedatafig2`). Attribution: IGRAC, https://www.un-igrac.org/.
