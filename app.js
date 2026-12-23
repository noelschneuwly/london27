// Klassisches Skript (kein ES-Modul), damit die Seite auch direkt per file:// funktioniert.
(async () => {
// Warten, bis das ArcGIS-CDN-Modul $arcgis bereitgestellt hat
while (!globalThis.$arcgis) await new Promise((r) => setTimeout(r, 50));

const [FeatureLayer, Graphic, Point, Polyline] = await $arcgis.import([
  "@arcgis/core/layers/FeatureLayer.js",
  "@arcgis/core/Graphic.js",
  "@arcgis/core/geometry/Point.js",
  "@arcgis/core/geometry/Polyline.js",
]);

// Bildnachweise – siehe images/credits.js
const credits = window.TRIP_CREDITS ?? {};

// ---------------------------------------------------------------------------
// Orte
// ---------------------------------------------------------------------------
const places = [
  {
    name: "St Pancras International",
    category: "arrival",
    description: "Hier kommen wir mit dem Eurostar an. Der viktorianische Bahnhof mit seiner riesigen Bahnhofshalle ist allein schon sehenswert.",
    address: "Euston Rd, London N1C 4QP",
    image: "st-pancras",
    lon: -0.1263,
    lat: 51.5315,
  },
  {
    name: "Tate Modern",
    category: "museum",
    description: "Museum für moderne Kunst im ehemaligen Bankside-Kraftwerk, direkt an der Themse.",
    address: "Bankside, London SE1 9TG",
    image: "tate-modern",
    lon: -0.0994,
    lat: 51.5076,
  },
  {
    name: "The Westin London City",
    category: "hotel",
    description: "Unser Hotel direkt an der Themse, nur ein paar Schritte von der Millennium Bridge (Foto) und der Tate Modern entfernt.",
    address: "60 Upper Thames St, London EC4V 3AD",
    image: "hotel-millennium-bridge",
    lon: -0.0963,
    lat: 51.5105,
  },
  {
    name: "Battersea Power Station",
    category: "sight",
    description: "Das ikonische Kraftwerk mit den vier Schornsteinen, heute ein Viertel mit Shops, Restaurants und dem Lift 109.",
    address: "Circus Rd W, London SW11 8DD",
    image: "battersea",
    lon: -0.1445,
    lat: 51.4816,
  },
  {
    name: "Regent Street",
    category: "shopping",
    description: "Die geschwungene Einkaufsstraße zwischen Oxford Circus und Piccadilly Circus.",
    address: "Regent St, London W1B",
    image: "regent-street",
    lon: -0.1399,
    lat: 51.5118,
  },
  {
    name: "Big Ben",
    category: "sight",
    description: "Der Elizabeth Tower am Palace of Westminster, das Wahrzeichen Londons.",
    address: "Westminster, London SW1A 0AA",
    image: "big-ben",
    lon: -0.1246,
    lat: 51.5007,
  },
  {
    name: "Natural History Museum",
    category: "museum",
    description: "Dinosaurier, Edelsteine und die prachtvolle Hintze Hall in South Kensington.",
    address: "Cromwell Rd, London SW7 5BD",
    image: "natural-history-museum",
    lon: -0.1764,
    lat: 51.4967,
  },
];

const categories = {
  arrival: { label: "Ankunft", color: "#16a34a" },
  sight: { label: "Sehenswürdigkeit", color: "#e0245e" },
  museum: { label: "Museum", color: "#7c3aed" },
  hotel: { label: "Hotel", color: "#0ea5e9" },
  shopping: { label: "Shopping", color: "#f59e0b" },
};

// ---------------------------------------------------------------------------
// Wege (lon, lat) – Haltestellen und Flussverlauf vereinfacht
// ---------------------------------------------------------------------------
const stops = {
  kingsCross: { name: "King's Cross St Pancras", type: "tube", lon: -0.124, lat: 51.5303 },
  farringdon: { name: "Farringdon", type: "tube-minor", lon: -0.1053, lat: 51.5203 },
  barbican: { name: "Barbican", type: "tube-minor", lon: -0.0979, lat: 51.5204 },
  moorgate: { name: "Moorgate", type: "tube-minor", lon: -0.0886, lat: 51.5186 },
  liverpoolSt: { name: "Liverpool Street", type: "tube-minor", lon: -0.0823, lat: 51.5178 },
  aldgate: { name: "Aldgate", type: "tube-minor", lon: -0.0755, lat: 51.5142 },
  towerHill: { name: "Tower Hill", type: "tube-minor", lon: -0.0766, lat: 51.5098 },
  monument: { name: "Monument", type: "tube-minor", lon: -0.0863, lat: 51.5108 },
  cannonSt: { name: "Cannon Street", type: "tube-minor", lon: -0.0904, lat: 51.5113 },
  mansionHouse: { name: "Mansion House", type: "tube", lon: -0.094, lat: 51.5122 },
  bankside: { name: "Bankside Pier", type: "pier", lon: -0.0996, lat: 51.508 },
  batterseaPier: { name: "Battersea Power Station Pier", type: "pier", lon: -0.1432, lat: 51.4836 },
};
const xy = (s) => [s.lon, s.lat];

const circleLinePath = [
  xy(stops.kingsCross),
  [-0.112, 51.5255],
  xy(stops.farringdon),
  xy(stops.barbican),
  xy(stops.moorgate),
  xy(stops.liverpoolSt),
  xy(stops.aldgate),
  xy(stops.towerHill),
  xy(stops.monument),
  xy(stops.cannonSt),
  xy(stops.mansionHouse),
];

const thamesPath = [
  xy(stops.bankside),
  [-0.1043, 51.5093],
  [-0.108, 51.5099],
  [-0.112, 51.51],
  [-0.1163, 51.509],
  [-0.1195, 51.5072],
  [-0.121, 51.5052],
  [-0.1218, 51.5025],
  [-0.1224, 51.5007],
  [-0.1234, 51.497],
  [-0.1238, 51.4945],
  [-0.1255, 51.4905],
  [-0.1274, 51.4877],
  [-0.131, 51.4858],
  [-0.136, 51.4845],
  [-0.1405, 51.4838],
  xy(stops.batterseaPier),
];

const routes = [
  {
    name: "Anreise: Circle Line zum Hotel",
    kind: "tube",
    duration: "ca. 25 Min. (inkl. Fußwege)",
    description:
      "Vom Eurostar-Terminal zu den Circle-Line-Gleisen in King's Cross St Pancras. Mit der Circle Line (gelb) in Richtung Liverpool Street / Tower Hill neun Stationen bis Mansion House, dann 3 Min. zu Fuß zum Hotel.",
    image: "tube",
    paths: [circleLinePath],
  },
  {
    name: "Bootsfahrt auf der Themse",
    kind: "boat",
    duration: "ca. 30 Min. Fahrt",
    description:
      "Vom Hotel über die Millennium Bridge zum Bankside Pier. Mit dem Uber Boat by Thames Clippers westwärts unter Big Ben vorbei bis Battersea Power Station Pier. Bezahlt wird kontaktlos, den Fahrplan vorher prüfen.",
    image: "uber-boat",
    paths: [thamesPath],
  },
];

const walks = [
  // St Pancras -> Circle-Line-Gleise
  [xy(places[0]), xy(stops.kingsCross)],
  // Mansion House -> Hotel
  [xy(stops.mansionHouse), [-0.0946, 51.5111], [-0.0958, 51.5107], xy(places[2])],
  // Hotel -> Millennium Bridge -> Bankside Pier
  [xy(places[2]), [-0.0975, 51.5103], [-0.0984, 51.5104], [-0.0989, 51.5083], xy(stops.bankside)],
  // Battersea Power Station Pier -> Battersea Power Station
  [xy(stops.batterseaPier), xy(places[3])],
];

// ---------------------------------------------------------------------------
// Popup-Inhalt mit Bild + Bildnachweis
// ---------------------------------------------------------------------------
const escapeHtml = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const P = "margin:0 0 10px;line-height:1.45";
const KICKER = `${P};font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;opacity:.7`;

function photoHtml(key, alt) {
  const c = credits[key];
  if (!c) return "";
  return `
    <figure style="margin:0 0 12px">
      <img src="./images/${escapeHtml(c.file)}" alt="${escapeHtml(alt)}" style="display:block;width:100%;height:190px;object-fit:cover;border-radius:8px" />
      <figcaption style="margin-top:4px;font-size:10.5px;opacity:.65">
        Foto: <a href="${escapeHtml(c.page)}" target="_blank" rel="noopener" style="color:inherit">${escapeHtml(c.author)}</a>,
        ${c.licenseUrl ? `<a href="${escapeHtml(c.licenseUrl)}" target="_blank" rel="noopener" style="color:inherit">${escapeHtml(c.license)}</a>` : escapeHtml(c.license)}
        · Wikimedia Commons
      </figcaption>
    </figure>`;
}

function placeContent({ graphic }) {
  const a = graphic.attributes;
  const el = document.createElement("div");
    el.innerHTML = `
    ${photoHtml(a.image, a.name)}
    <p style="${KICKER}">${escapeHtml(a.categoryLabel)}</p>
    <p style="${P}">${escapeHtml(a.description)}</p>
    <p style="${P};opacity:.8">📍 ${escapeHtml(a.address)}</p>`;
  return el;
}

function routeContent({ graphic }) {
  const a = graphic.attributes;
  const el = document.createElement("div");
    el.innerHTML = `
    ${photoHtml(a.image, a.name)}
    <p style="${KICKER}">${a.kind === "tube" ? "🚇 Underground" : "⛴️ Themse-Boot"} · ${escapeHtml(a.duration)}</p>
    <p style="${P}">${escapeHtml(a.description)}</p>`;
  return el;
}

// ---------------------------------------------------------------------------
// Symbole
// ---------------------------------------------------------------------------
function pinSvg(color) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="40" height="52" viewBox="0 0 40 52">
    <defs>
      <filter id="s" x="-30%" y="-20%" width="160%" height="150%">
        <feDropShadow dx="0" dy="2" stdDeviation="2" flood-color="#000" flood-opacity="0.35"/>
      </filter>
    </defs>
    <path filter="url(#s)" fill="${color}" stroke="#fff" stroke-width="2.5"
      d="M20 3C11.2 3 4 10 4 18.8 4 30.5 20 48 20 48s16-17.5 16-29.2C36 10 28.8 3 20 3z"/>
    <circle cx="20" cy="18.5" r="6" fill="#fff"/>
  </svg>`;
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
}

const placesRenderer = {
  type: "unique-value",
  field: "category",
  uniqueValueInfos: Object.entries(categories).map(([value, { label, color }]) => ({
    value,
    label,
    symbol: {
      type: "picture-marker",
      url: pinSvg(color),
      width: "30px",
      height: "39px",
      yoffset: "18px", // Spitze des Pins auf den Ort setzen
    },
  })),
};

const rgba = (hex, a = 255) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)).concat(a);

function stroke(color, width, dash) {
  return {
    type: "CIMSolidStroke",
    enable: true,
    width,
    color,
    capStyle: "Round",
    joinStyle: "Round",
    ...(dash && { effects: [{ type: "CIMGeometricEffectDashes", dashTemplate: dash, lineDashEnding: "NoConstraint" }] }),
  };
}
// Im CIM wird die erste Ebene zuoberst gezeichnet
const cimLine = (...layers) => ({ type: "cim", data: { type: "CIMSymbolReference", symbol: { type: "CIMLineSymbol", symbolLayers: layers } } });

function routesRenderer(dark) {
  const casing = dark ? rgba("#0b0d10", 230) : rgba("#ffffff", 235);
  return {
    type: "unique-value",
    field: "kind",
    uniqueValueInfos: [
      { value: "tube", label: "Circle Line", symbol: cimLine(stroke(rgba("#ffd329"), 4), stroke(rgba("#3a3a3a"), 6.5)) },
      { value: "boat", label: "Uber Boat", symbol: cimLine(stroke(rgba("#0284c7"), 3.5, [5, 3]), stroke(casing, 7)) },
    ],
  };
}

function walksRenderer(dark) {
  return {
    type: "simple",
    symbol: cimLine(stroke(dark ? rgba("#d1d5db") : rgba("#4b5563"), 2.5, [0.5, 2.5])),
  };
}

function stopsRenderer(dark) {
  const ring = dark ? "#e5e7eb" : "#1f2933";
  const fill = dark ? "#1f2933" : "#ffffff";
  return {
    type: "unique-value",
    field: "type",
    uniqueValueInfos: [
      { value: "tube", symbol: { type: "simple-marker", size: 11, color: fill, outline: { color: ring, width: 2.5 } } },
      { value: "tube-minor", symbol: { type: "simple-marker", size: 6, color: "#ffffff", outline: { color: "#3a3a3a", width: 1.5 } } },
      { value: "pier", symbol: { type: "simple-marker", size: 11, color: fill, outline: { color: "#0284c7", width: 2.5 } } },
    ],
  };
}

const textSymbol = (dark, size, extra = {}) => ({
  type: "text",
  color: dark ? "#f5f5f5" : "#1f2933",
  haloColor: dark ? "#111418" : "#ffffff",
  haloSize: 1.5,
  font: { family: "Avenir Next LT Pro", size, weight: "bold" },
  ...extra,
});

const placesLabels = (dark) => [
  { labelExpressionInfo: { expression: "$feature.name" }, labelPlacement: "above-center", symbol: textSymbol(dark, 10.5, { yoffset: -17 }) },
];
const stopsLabels = (dark) => [
  {
    where: "type <> 'tube-minor'",
    labelExpressionInfo: { expression: "$feature.name" },
    labelPlacement: "center-right",
    symbol: textSymbol(dark, 8.5, { font: { family: "Avenir Next LT Pro", size: 8.5, weight: "normal" } }),
  },
];
const routesLabels = (dark) => [
  {
    labelExpressionInfo: { expression: "IIf($feature.kind == 'tube', 'Circle Line', 'Uber Boat')" },
    labelPlacement: "center-along",
    symbol: textSymbol(dark, 9, { color: dark ? "#ffd329" : "#0f172a" }),
  },
];

// ---------------------------------------------------------------------------
// Layer
// ---------------------------------------------------------------------------
const placesLayer = new FeatureLayer({
  title: "Orte",
  source: places.map(
    (p, i) =>
      new Graphic({
        geometry: new Point({ longitude: p.lon, latitude: p.lat }),
        attributes: { OBJECTID: i + 1, ...p, categoryLabel: categories[p.category].label },
      }),
  ),
  objectIdField: "OBJECTID",
  geometryType: "point",
  spatialReference: { wkid: 4326 },
  fields: [
    { name: "OBJECTID", type: "oid" },
    { name: "name", type: "string", alias: "Name" },
    { name: "category", type: "string" },
    { name: "categoryLabel", type: "string", alias: "Kategorie" },
    { name: "description", type: "string", alias: "Beschreibung" },
    { name: "address", type: "string", alias: "Adresse" },
    { name: "image", type: "string" },
  ],
  outFields: ["*"],
  renderer: placesRenderer,
  popupTemplate: { title: "{name}", outFields: ["*"], content: placeContent },
});

const routesLayer = new FeatureLayer({
  title: "Verbindungen",
  source: routes.map(
    (r, i) =>
      new Graphic({
        geometry: new Polyline({ paths: r.paths, spatialReference: { wkid: 4326 } }),
        attributes: { OBJECTID: i + 1, name: r.name, kind: r.kind, duration: r.duration, description: r.description, image: r.image },
      }),
  ),
  objectIdField: "OBJECTID",
  geometryType: "polyline",
  spatialReference: { wkid: 4326 },
  fields: [
    { name: "OBJECTID", type: "oid" },
    { name: "name", type: "string", alias: "Name" },
    { name: "kind", type: "string" },
    { name: "duration", type: "string", alias: "Dauer" },
    { name: "description", type: "string", alias: "Beschreibung" },
    { name: "image", type: "string" },
  ],
  outFields: ["*"],
  popupTemplate: { title: "{name}", outFields: ["*"], content: routeContent },
});

const walksLayer = new FeatureLayer({
  title: "Fußwege",
  source: walks.map(
    (path, i) => new Graphic({ geometry: new Polyline({ paths: [path], spatialReference: { wkid: 4326 } }), attributes: { OBJECTID: i + 1 } }),
  ),
  objectIdField: "OBJECTID",
  geometryType: "polyline",
  spatialReference: { wkid: 4326 },
  fields: [{ name: "OBJECTID", type: "oid" }],
  popupEnabled: false,
});

const stopsLayer = new FeatureLayer({
  title: "Haltestellen",
  source: Object.values(stops).map(
    (s, i) => new Graphic({ geometry: new Point({ longitude: s.lon, latitude: s.lat }), attributes: { OBJECTID: i + 1, name: s.name, type: s.type } }),
  ),
  objectIdField: "OBJECTID",
  geometryType: "point",
  spatialReference: { wkid: 4326 },
  fields: [
    { name: "OBJECTID", type: "oid" },
    { name: "name", type: "string", alias: "Name" },
    { name: "type", type: "string" },
  ],
  popupEnabled: false,
});

// ---------------------------------------------------------------------------
// Karte
// ---------------------------------------------------------------------------
const viewElement = document.querySelector("arcgis-map");
await viewElement.viewOnReady();

viewElement.map.addMany([walksLayer, routesLayer, stopsLayer, placesLayer]);

const popup = document.querySelector("arcgis-popup");
popup.dockEnabled = true;
popup.dockOptions = { position: "top-right", breakpoint: false, buttonEnabled: false };

// ---------------------------------------------------------------------------
// Padding: Karte rechnet mit dem freien Bereich neben Programm-Karte und Popup
// ---------------------------------------------------------------------------
const card = document.querySelector(".program-card");
const POPUP_WIDTH = 480;
const isWide = () => window.innerWidth > 600;

function updatePadding(popupOpen = popup.open) {
  viewElement.view.padding = isWide()
    ? { top: 56, left: card.offsetWidth + 24, right: popupOpen ? POPUP_WIDTH : 0, bottom: 0 }
    : { top: 56, left: 0, right: 0, bottom: popupOpen ? 0 : card.offsetHeight + 24 };
}
updatePadding(false);
new ResizeObserver(() => updatePadding()).observe(card);

async function showAllPlaces(animate = true) {
  await placesLayer.when();
  const { extent } = await placesLayer.queryExtent();
  await viewElement.goTo(extent.expand(1.2), { animate, duration: 900 }).catch(() => {});
}
showAllPlaces(false);

document.querySelector("#home-action").addEventListener("click", () => showAllPlaces());

// ---------------------------------------------------------------------------
// Programm-Karte: Klick → hinzoomen, hervorheben, Popup öffnen
// ---------------------------------------------------------------------------
const programList = document.querySelector("#program-list");
const programItems = [...programList.querySelectorAll("calcite-list-item")];

// value-Schlüssel eines Features, z. B. "place:Big Ben" oder "route:tube"
const featureKey = (layer, attributes) =>
  layer === routesLayer ? `route:${attributes.kind}` : layer === placesLayer ? `place:${attributes.name}` : null;

async function findFeature(key) {
  const [type] = key.split(":");
  const layer = type === "route" ? routesLayer : placesLayer;
  const { features } = await layer.queryFeatures({ where: "1=1", outFields: ["*"], returnGeometry: true });
  return features.find((f) => featureKey(layer, f.attributes) === key);
}

let focusController;
async function focusFeature(key) {
  focusController?.abort();
  const controller = (focusController = new AbortController());

  const feature = await findFeature(key);
  if (!feature || controller.signal.aborted) return;

  const isPoint = feature.geometry.type === "point";
  updatePadding(true); // Platz für das Popup rechts freihalten
  try {
    await viewElement.goTo(isPoint ? { target: feature.geometry, zoom: 15 } : feature.geometry.extent.expand(1.25), {
      duration: 1100,
      signal: controller.signal,
    });
  } catch (error) {
    if (error.name === "AbortError") return;
  }
  // openPopup wählt das Feature aus und hebt es auf der Karte hervor
  viewElement.openPopup({
    features: [feature],
    location: isPoint ? feature.geometry : feature.geometry.extent.center,
  });
}

programList.addEventListener("calciteListItemSelect", (event) => {
  const item = event.target.closest("calcite-list-item");
  if (item?.value) focusFeature(item.value);
});

// Auswahl in der Karte ↔ Liste synchron halten
popup.addEventListener("arcgisPropertyChange", (event) => {
  const { name } = event.detail;
  if (name === "open") updatePadding();
  if (name === "selectedFeature" || name === "open") {
    const graphic = popup.open ? popup.selectedFeature : null;
    const key = graphic ? featureKey(graphic.layer, graphic.attributes) : null;
    for (const item of programItems) item.selected = item.value === key;
  }
});

// ---------------------------------------------------------------------------
// Tag- / Nachtmodus
// ---------------------------------------------------------------------------
const modeAction = document.querySelector("#mode-action");
const modeTooltip = document.querySelector("#mode-tooltip");

function setMode(dark) {
  document.body.classList.toggle("calcite-mode-dark", dark);
  document.body.classList.toggle("calcite-mode-light", !dark);
  viewElement.basemap = dark ? "dark-gray-vector" : "gray-vector";

  placesLayer.labelingInfo = placesLabels(dark);
  routesLayer.renderer = routesRenderer(dark);
  routesLayer.labelingInfo = routesLabels(dark);
  walksLayer.renderer = walksRenderer(dark);
  stopsLayer.renderer = stopsRenderer(dark);
  stopsLayer.labelingInfo = stopsLabels(dark);

  const label = dark ? "Tagmodus" : "Nachtmodus";
  modeAction.icon = dark ? "brightness" : "moon";
  modeAction.text = label;
  modeTooltip.textContent = label;
  localStorage.setItem("london-mode", dark ? "dark" : "light");
}

const stored = localStorage.getItem("london-mode");
let dark = stored ? stored === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
setMode(dark);

modeAction.addEventListener("click", () => {
  dark = !dark;
  setMode(dark);
});
})();
