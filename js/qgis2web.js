// qgis2web-style Leaflet application for Global Aquifer Systems
// Source layer: IGRAC "sourcedatafig2" (Global Aquifer System Boundary), 1693 features
// Popup fields: aquifer (alias "Aquifer Name"), m_per_year (alias "Meters Change per Year")

(function () {
  // --- Map container & base view ------------------------------------------------
  var map = L.map("map", {
    zoomControl: true,
    worldCopyJump: true,
    minZoom: 2,
    maxZoom: 10,
  }).setView([20, 0], 2);

  // --- Basemaps ----------------------------------------------------------------
  // ESRI World Physical Map — matches the QGIS QuickMapServices "ESRI Physical" choice.
  var esriPhysical = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Physical_Map/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 8,
      attribution:
        "Tiles &copy; Esri — Source: US National Park Service",
    }
  ).addTo(map);

  var esriTopo = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Topo_Map/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: "Tiles &copy; Esri",
    }
  );

  var osm = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors",
  });

  // --- Styling: graduated color ramp on m_per_year -----------------------------
  // Diverging ramp: red = groundwater loss (negative m/yr), blue = gain (positive).
  function rateColor(v) {
    if (v == null || isNaN(v)) return "#b0b0b0";
    if (v <= -0.20) return "#8c0610";
    if (v <= -0.10) return "#c02028";
    if (v <= -0.05) return "#e25550";
    if (v <= -0.01) return "#f4a582";
    if (v <   0.01) return "#f7f7f7";
    if (v <   0.05) return "#92c5de";
    if (v <   0.10) return "#4393c3";
    return "#08519c";
  }

  function styleAquifer(feature) {
    var v = feature.properties && feature.properties.m_per_year;
    return {
      color: "#0b3d91",
      weight: 0.4,
      opacity: 0.9,
      fillColor: rateColor(v),
      fillOpacity: 0.65,
    };
  }

  function styleHighlight() {
    return { weight: 2, color: "#ffcc00", fillOpacity: 0.85 };
  }

  // --- Popup ------------------------------------------------------------------
  function popupHtml(props) {
    var name = props.aquifer != null && props.aquifer !== "" ? props.aquifer : "—";
    var rate = props.m_per_year;
    var rateTxt = rate == null || isNaN(rate) ? "No data" : Number(rate).toFixed(4) + " m/yr";
    return (
      '<div class="popup-title">' + escapeHtml(name) + "</div>" +
      "<table>" +
        '<tr><td class="th">Aquifer Name</td><td class="val">' + escapeHtml(name) + "</td></tr>" +
        '<tr><td class="th">Meters Change per Year</td><td class="val">' + rateTxt + "</td></tr>" +
      "</table>"
    );
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function onEachAquifer(feature, layer) {
    layer.bindPopup(popupHtml(feature.properties || {}), {
      maxWidth: 320,
      autoPan: true,
    });
    layer.on({
      mouseover: function (e) { e.target.setStyle(styleHighlight()); },
      mouseout:  function (e) { aquiferLayer.resetStyle(e.target); },
    });
  }

  // --- Layer load -------------------------------------------------------------
  var aquiferLayer = L.geoJSON(null, {
    style: styleAquifer,
    onEachFeature: onEachAquifer,
  });

  var loading = document.createElement("div");
  loading.id = "loading";
  loading.textContent = "Loading aquifer layer…";
  document.body.appendChild(loading);

  fetch("data/aquifers.geojson")
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (geojson) {
      aquiferLayer.addData(geojson);
      aquiferLayer.addTo(map);
      try {
        map.fitBounds(aquiferLayer.getBounds(), { padding: [20, 20] });
      } catch (e) { /* keep default view */ }
      loading.classList.add("hidden");
    })
    .catch(function (err) {
      loading.textContent = "Failed to load aquifer data: " + err.message;
    });

  // --- Layer control ----------------------------------------------------------
  L.control.layers(
    {
      "ESRI Physical": esriPhysical,
      "ESRI Topographic": esriTopo,
      "OpenStreetMap": osm,
    },
    { "Aquifer Systems": aquiferLayer },
    { collapsed: false }
  ).addTo(map);

  // --- Scale + legend ---------------------------------------------------------
  L.control.scale({ imperial: false }).addTo(map);

  var legend = L.control({ position: "bottomright" });
  legend.onAdd = function () {
    var div = L.DomUtil.create("div", "info legend");
    var stops = [
      [-0.20, "≤ -0.20 m/yr"],
      [-0.10, "-0.20 – -0.10"],
      [-0.05, "-0.10 – -0.05"],
      [-0.01, "-0.05 – -0.01"],
      [ 0.00, "-0.01 –  0.01"],
      [ 0.04, " 0.01 –  0.05"],
      [ 0.09, " 0.05 –  0.10"],
      [ 0.20, "> 0.10 m/yr"],
    ];
    var html = "<h4>Groundwater change</h4>";
    stops.forEach(function (s) {
      html +=
        '<div class="scale-row"><span class="s" style="background:' +
        rateColor(s[0]) + '"></span><span class="scale-label">' +
        s[1] + "</span></div>";
    });
    html += '<div style="margin-top:6px;color:#444;">Source: IGRAC – Global Aquifer System Boundary</div>';
    div.innerHTML = html;
    return div;
  };
  legend.addTo(map);
})();
