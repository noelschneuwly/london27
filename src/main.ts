// Einstiegspunkt. esbuild bündelt alles zu einem klassischen Skript (dist/app.js),
// damit die Seite auch direkt per file:// funktioniert. Das ArcGIS SDK kommt vom CDN;
// die Pakete in node_modules liefern nur die Typen.
import "./env";
import type Graphic from "@arcgis/core/Graphic.js";
import type Extent from "@arcgis/core/geometry/Extent.js";
import type FeatureLayerType from "@arcgis/core/layers/FeatureLayer.js";
import type { ResourceHandle } from "@arcgis/core/core/Handles.js";
import { categories, connections, places, stops, walks } from "./data";
import { placeContent, routeContent } from "./popup";
import {
  placesLabels,
  placesRenderer,
  routesLabels,
  routesRenderer,
  stopsLabels,
  stopsRenderer,
  walksRenderer,
} from "./symbols";

function required<T>(value: T | null | undefined, what: string): T {
  if (value == null) throw new Error(`${what} fehlt`);
  return value;
}

async function main(): Promise<void> {
  // Warten, bis das ArcGIS-CDN-Modul $arcgis bereitgestellt hat
  while (typeof $arcgis === "undefined") await new Promise((r) => setTimeout(r, 50));

  const [FeatureLayer, GraphicClass, Point, Polyline] = await $arcgis.import([
    "@arcgis/core/layers/FeatureLayer.js",
    "@arcgis/core/Graphic.js",
    "@arcgis/core/geometry/Point.js",
    "@arcgis/core/geometry/Polyline.js",
  ]);

  // -------------------------------------------------------------------------
  // Layer
  // -------------------------------------------------------------------------
  const placesLayer = new FeatureLayer({
    title: "Orte",
    source: places.map(
      (p, i) =>
        new GraphicClass({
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

  // Ein Feature pro Teilstück; alle Teilstücke einer Verbindung teilen sich deren Attribute
  const legs = connections.flatMap(({ legs, ...connection }) => legs.map((leg) => ({ connection, leg })));
  const routesLayer = new FeatureLayer({
    title: "Verbindungen",
    source: legs.map(
      ({ connection: c, leg }, i) =>
        new GraphicClass({
          geometry: new Polyline({ paths: [leg.path], spatialReference: { wkid: 4326 } }),
          attributes: {
            OBJECTID: i + 1,
            connectionId: c.id,
            name: c.name,
            kind: leg.kind,
            label: leg.label,
            modes: c.modes,
            duration: c.duration,
            description: c.description,
            image: c.image,
          },
        }),
    ),
    objectIdField: "OBJECTID",
    geometryType: "polyline",
    spatialReference: { wkid: 4326 },
    fields: [
      { name: "OBJECTID", type: "oid" },
      { name: "connectionId", type: "string" },
      { name: "name", type: "string", alias: "Name" },
      { name: "kind", type: "string" },
      { name: "label", type: "string" },
      { name: "modes", type: "string" },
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
      (path, i) =>
        new GraphicClass({ geometry: new Polyline({ paths: [path], spatialReference: { wkid: 4326 } }), attributes: { OBJECTID: i + 1 } }),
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
      (s, i) =>
        new GraphicClass({ geometry: new Point({ longitude: s.lon, latitude: s.lat }), attributes: { OBJECTID: i + 1, name: s.name, type: s.type } }),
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

  // -------------------------------------------------------------------------
  // Karte
  // -------------------------------------------------------------------------
  const viewElement = required(document.querySelector("arcgis-map"), "<arcgis-map>");
  await viewElement.viewOnReady();

  viewElement.map?.addMany([walksLayer, routesLayer, stopsLayer, placesLayer]);

  const popup = required(document.querySelector("arcgis-popup"), "<arcgis-popup>");
  popup.dockEnabled = true;
  popup.dockOptions = { position: "top-right", breakpoint: false, buttonEnabled: false };

  // -------------------------------------------------------------------------
  // Padding: Karte rechnet mit dem freien Bereich neben Programm-Karte und Popup
  // -------------------------------------------------------------------------
  const card = required(document.querySelector<HTMLElement>(".program-card"), ".program-card");
  const POPUP_WIDTH = 480;
  const isWide = () => window.innerWidth > 600;

  function updatePadding(popupOpen = popup.open): void {
    viewElement.view.padding = isWide()
      ? { top: 56, left: card.offsetWidth + 24, right: popupOpen ? POPUP_WIDTH : 0, bottom: 0 }
      : { top: 56, left: 0, right: 0, bottom: popupOpen ? 0 : card.offsetHeight + 24 };
  }
  updatePadding(false);
  new ResizeObserver(() => updatePadding()).observe(card);

  async function showAllPlaces(animate = true): Promise<void> {
    await placesLayer.when();
    const { extent } = await placesLayer.queryExtent();
    if (extent) await viewElement.goTo(extent.expand(1.2), { animate, duration: 900 }).catch(() => {});
  }
  showAllPlaces(false);

  required(document.querySelector("#home-action"), "#home-action").addEventListener("click", () => showAllPlaces());

  // -------------------------------------------------------------------------
  // Programm-Karte: Klick → hinzoomen, hervorheben, Popup öffnen
  // -------------------------------------------------------------------------
  const programList = required(document.querySelector("#program-list"), "#program-list");
  const programItems = [...programList.querySelectorAll("calcite-list-item")];

  // value-Schlüssel eines Features, z. B. "place:Big Ben" oder "route:hotel-tate"
  const featureKey = (layer: unknown, attributes: Record<string, unknown>): string | null =>
    layer === routesLayer ? `route:${attributes.connectionId}` : layer === placesLayer ? `place:${attributes.name}` : null;

  async function queryAll(layer: FeatureLayerType): Promise<Graphic[]> {
    const { features } = await layer.queryFeatures({ where: "1=1", outFields: ["*"], returnGeometry: true });
    return features;
  }

  /** Alle Features (bei Verbindungen: alle Teilstücke) zu einem Schlüssel */
  async function findFeatures(key: string): Promise<Graphic[]> {
    const [type] = key.split(":");
    const layer = type === "route" ? routesLayer : placesLayer;
    return (await queryAll(layer)).filter((f) => featureKey(layer, f.attributes) === key);
  }

  // Alle Teilstücke der ausgewählten Verbindung hervorheben (das Popup hebt nur eines hervor)
  const routesLayerView = viewElement.whenLayerView(routesLayer);
  let legsHighlight: ResourceHandle | undefined;
  let highlightRequest = 0;
  async function highlightConnection(graphic: Graphic | null): Promise<void> {
    const request = ++highlightRequest;
    legsHighlight?.remove();
    legsHighlight = undefined;
    if (!graphic || graphic.layer !== routesLayer) return;
    const siblings = await findFeatures(`route:${graphic.attributes.connectionId}`);
    const layerView = await routesLayerView;
    if (request !== highlightRequest) return; // inzwischen neuer Aufruf
    legsHighlight = layerView.highlight(siblings);
  }

  let focusController: AbortController | undefined;
  async function focusFeature(key: string): Promise<void> {
    focusController?.abort();
    const controller = (focusController = new AbortController());

    const features = await findFeatures(key);
    const [feature] = features;
    if (!feature?.geometry || controller.signal.aborted) return;

    const geometry = feature.geometry;
    // Punkte haben keine Ausdehnung; bei Verbindungen alle Teilstücke zusammenfassen
    const [first, ...rest] = features.map((f) => f.geometry?.extent).filter((e): e is Extent => e != null);
    const extent = first ? rest.reduce((all, e) => all.union(e), first.clone()) : null;

    updatePadding(true); // Platz für das Popup rechts freihalten
    try {
      await viewElement.goTo(extent ? extent.expand(1.25) : { target: geometry, zoom: 15 }, {
        duration: 1100,
        signal: controller.signal,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
    }
    // openPopup wählt das Feature aus und hebt es auf der Karte hervor
    viewElement.openPopup({
      features: [feature],
      location: extent?.center ?? (geometry.type === "point" ? geometry : undefined),
    });
  }

  programList.addEventListener("calciteListItemSelect", (event) => {
    const item = (event.target as HTMLElement).closest("calcite-list-item");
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
      highlightConnection(graphic);
    }
  });

  // -------------------------------------------------------------------------
  // Tag- / Nachtmodus
  // -------------------------------------------------------------------------
  const modeAction = required(document.querySelector<HTMLCalciteActionElement>("#mode-action"), "#mode-action");
  const modeTooltip = required(document.querySelector("#mode-tooltip"), "#mode-tooltip");

  function setMode(dark: boolean): void {
    document.body.classList.toggle("calcite-mode-dark", dark);
    document.body.classList.toggle("calcite-mode-light", !dark);
    viewElement.basemap = dark ? "dark-gray-vector" : "gray-vector";

    placesLayer.labelingInfo = placesLabels(dark) as FeatureLayerType["labelingInfo"];
    routesLayer.renderer = routesRenderer(dark) as FeatureLayerType["renderer"];
    routesLayer.labelingInfo = routesLabels(dark) as FeatureLayerType["labelingInfo"];
    walksLayer.renderer = walksRenderer(dark) as FeatureLayerType["renderer"];
    stopsLayer.renderer = stopsRenderer(dark) as FeatureLayerType["renderer"];
    stopsLayer.labelingInfo = stopsLabels(dark) as FeatureLayerType["labelingInfo"];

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
}

main();
