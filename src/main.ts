// Einstiegspunkt. esbuild bündelt alles zu einem klassischen Skript (dist/app.js),
// damit die Seite auch direkt per file:// funktioniert. Das ArcGIS SDK kommt vom CDN;
// die Pakete in node_modules liefern nur die Typen.
import "./env";
import type Graphic from "@arcgis/core/Graphic.js";
import type Extent from "@arcgis/core/geometry/Extent.js";
import type FeatureLayerType from "@arcgis/core/layers/FeatureLayer.js";
import type { ResourceHandle } from "@arcgis/core/core/Handles.js";
import { isTube, mindTheGap, unlockAudio } from "./announcement";
import { categories, connections, places, stops, walks, type Stop, type WeatherPlan } from "./data";
import { placeContent, routeContent } from "./popup";
import { describe, fetchForecast, forecastAvailableFrom, planFor, type Forecast } from "./weather";
import {
  placesLabels,
  placesRenderer,
  routesLabels,
  routesRenderer,
  stopsLabels,
  stopsRenderer,
  walksRenderer,
} from "./symbols";

/** Feld „weather“: „all“ für Elemente, die zu beiden Wetterplänen gehören */
const WEATHER_FIELD = { name: "weather", type: "string" } as const;
const weatherOf = (item: { weather?: WeatherPlan }): string => item.weather ?? "all";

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
          attributes: { OBJECTID: i + 1, ...p, categoryLabel: categories[p.category].label, weather: weatherOf(p) },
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
      WEATHER_FIELD,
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
            weather: weatherOf(c),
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
      WEATHER_FIELD,
    ],
    outFields: ["*"],
    popupTemplate: { title: "{name}", outFields: ["*"], content: routeContent },
  });

  const walksLayer = new FeatureLayer({
    title: "Fußwege",
    source: walks.map(
      (w, i) =>
        new GraphicClass({
          geometry: new Polyline({ paths: [w.path], spatialReference: { wkid: 4326 } }),
          attributes: { OBJECTID: i + 1, weather: weatherOf(w) },
        }),
    ),
    objectIdField: "OBJECTID",
    geometryType: "polyline",
    spatialReference: { wkid: 4326 },
    fields: [{ name: "OBJECTID", type: "oid" }, WEATHER_FIELD],
    popupEnabled: false,
  });

  const stopsLayer = new FeatureLayer({
    title: "Haltestellen",
    source: Object.values<Stop>(stops).map(
      (s, i) =>
        new GraphicClass({ geometry: new Point({ longitude: s.lon, latitude: s.lat }), attributes: { OBJECTID: i + 1, name: s.name, type: s.type, weather: weatherOf(s) } }),
    ),
    objectIdField: "OBJECTID",
    geometryType: "point",
    spatialReference: { wkid: 4326 },
    fields: [
      { name: "OBJECTID", type: "oid" },
      { name: "name", type: "string", alias: "Name" },
      { name: "type", type: "string" },
      WEATHER_FIELD,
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

  // Ohne Einrasten auf ganze Zoomstufen passt goTo(extent) genau; sonst springt die Karte
  // auf schmalen Bildschirmen oft eine ganze Stufe (Faktor 2) zu weit hinaus
  viewElement.view.constraints.snapToZoom = false;

  // -------------------------------------------------------------------------
  // Padding: Karte rechnet mit dem freien Bereich neben Programm-Karte und Popup
  // -------------------------------------------------------------------------
  const card = required(document.querySelector<HTMLElement>(".program-card"), ".program-card");
  const panel = required(card.querySelector("calcite-panel"), "calcite-panel");
  const POPUP_WIDTH = 480;
  const MIN_FREE_WIDTH = 240;
  const POPUP_SHARE_NARROW = 0.5; // Anteil der Kartenhöhe für das Popup auf schmalen Bildschirmen
  const isWide = () => window.innerWidth > 600;

  function updatePadding(popupOpen = popup.open): void {
    const view = viewElement.view;
    if (isWide()) {
      let left = card.offsetWidth + 24;
      const right = popupOpen ? Math.min(POPUP_WIDTH, view.width - MIN_FREE_WIDTH) : 0;
      // z. B. Smartphone quer: Karte darf unter die Programm-Karte, statt winzig zu werden
      if (view.width - left - right < MIN_FREE_WIDTH) left = 0;
      view.padding = { top: 56, left, right, bottom: 0 };
    } else {
      // Schmal: Popup auf die obere Hälfte begrenzen, Programm-Karte liegt (eingeklappt) unten
      const popupBottom = Math.round(view.height * POPUP_SHARE_NARROW);
      popup.style.setProperty("--arcgis-layout-overlay-space-top", "44px");
      popup.style.setProperty("--arcgis-layout-overlay-space-bottom", `${view.height - popupBottom}px`);
      view.padding = { top: popupOpen ? popupBottom : 56, left: 0, right: 0, bottom: card.offsetHeight + 24 };
    }
  }

  /** Auf schmalen Bildschirmen die Programm-Karte einklappen, solange ein Popup offen ist */
  async function setCardCollapsed(collapsed: boolean): Promise<void> {
    if (isWide() || panel.collapsed === collapsed) return;
    panel.collapsed = collapsed;
    await new Promise((resolve) => requestAnimationFrame(resolve)); // neue Höhe abwarten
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

    await setCardCollapsed(true);
    if (controller.signal.aborted) return;
    updatePadding(true); // Platz für das Popup freihalten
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

  // Programmpunkte mit mindestens einem Tube-Teilstück
  const tubeRoutes = new Set(connections.filter((c) => c.legs.some((l) => isTube(l.kind))).map((c) => `route:${c.id}`));
  unlockAudio();

  programList.addEventListener("calciteListItemSelect", (event) => {
    const item = (event.target as HTMLElement).closest("calcite-list-item");
    if (!item?.value) return;
    if (tubeRoutes.has(item.value)) mindTheGap();
    focusFeature(item.value);
  });

  // Klick auf eine Tube-Linie in der Karte (Orte liegen darüber und haben Vorrang)
  viewElement.addEventListener("arcgisViewClick", async (event) => {
    const { results } = await viewElement.hitTest(event.detail, { include: [placesLayer, routesLayer] });
    const hit = results.find((result) => result.type === "graphic");
    if (hit?.graphic.layer !== routesLayer) return;
    const leg = legs[hit.graphic.attributes.OBJECTID - 1]?.leg; // OBJECTID = Index + 1
    if (leg && isTube(leg.kind)) mindTheGap();
  });

  // Auswahl in der Karte ↔ Liste synchron halten
  popup.addEventListener("arcgisPropertyChange", (event) => {
    const { name } = event.detail;
    if (name === "open") {
      if (!popup.open) setCardCollapsed(false);
      updatePadding();
    }
    if (name === "selectedFeature" || name === "open") {
      const graphic = popup.open ? popup.selectedFeature : null;
      const key = graphic ? featureKey(graphic.layer, graphic.attributes) : null;
      for (const item of programItems) item.selected = item.value === key;
      highlightConnection(graphic);
    }
  });

  // -------------------------------------------------------------------------
  // Wetter: Samstag mit Parks (Sonne) oder Battersea + Museum (Regen)
  // -------------------------------------------------------------------------
  const weatherWidget = required(document.querySelector<HTMLElement>(".weather"), ".weather");
  const weatherIcon = required(document.querySelector<HTMLCalciteIconElement>("#weather-icon"), "#weather-icon");
  const weatherDetail = required(document.querySelector("#weather-detail"), "#weather-detail");
  const planControl = required(document.querySelector<HTMLCalciteSegmentedControlElement>("#weather-plan"), "#weather-plan");
  const saturday = required(document.querySelector<HTMLCalciteListItemGroupElement>("#saturday"), "#saturday");

  type PlanChoice = WeatherPlan | "auto";
  let choice: PlanChoice = (localStorage.getItem("london-weather-plan") as PlanChoice | null) ?? "auto";
  let forecast: Forecast | null = null;
  let activePlan: WeatherPlan | null = null;

  /** Ohne Prognose gilt der ursprüngliche Plan (Battersea + Museum) */
  const autoPlan = (): WeatherPlan => (forecast?.day ? planFor(forecast.day) : "bad");

  function applyPlan(): void {
    const plan = choice === "auto" ? autoPlan() : choice;
    weatherWidget.dataset.plan = plan;
    saturday.heading = `Samstag · 27. März · ${plan === "good" ? "Parks" : "Battersea & Museum"}`;
    if (plan === activePlan) return;
    activePlan = plan;

    const where = `weather IN ('all', '${plan}')`;
    for (const layer of [placesLayer, routesLayer, walksLayer, stopsLayer]) layer.definitionExpression = where;
    for (const item of programItems) {
      const weather = (item as HTMLElement).dataset.weather;
      item.hidden = weather != null && weather !== plan;
    }
    // Popup eines ausgeblendeten Elements schließen
    const shown = popup.open ? popup.selectedFeature : null;
    const weather = shown?.attributes?.weather;
    if (weather && weather !== "all" && weather !== plan) popup.open = false;
  }

  function renderWeather(error = false): void {
    const day = forecast?.day;
    if (day) {
      const { text, icon } = describe(day.code);
      const rain = day.rainChance != null ? ` · Regen ${day.rainChance} %` : "";
      weatherIcon.icon = icon;
      weatherDetail.textContent = `${text}, ${Math.round(day.tMin)}–${Math.round(day.tMax)} °C${rain}. Empfehlung: ${planFor(day) === "good" ? "Parks" : "Battersea & Museum"}.`;
    } else if (forecast) {
      const { text, icon } = describe(forecast.current.code);
      const from = forecastAvailableFrom().toLocaleDateString("de-CH", { day: "numeric", month: "long" });
      weatherIcon.icon = icon;
      weatherDetail.textContent = `Prognose ab ${from}. Heute in London: ${text}, ${Math.round(forecast.current.temp)} °C.`;
    } else {
      weatherIcon.icon = "cloudy";
      weatherDetail.textContent = error ? "Wetter gerade nicht verfügbar. Plan bitte selbst wählen." : "Prognose wird geladen …";
    }
  }

  for (const item of planControl.querySelectorAll("calcite-segmented-control-item")) item.checked = item.value === choice;
  planControl.addEventListener("calciteSegmentedControlChange", () => {
    choice = planControl.value as PlanChoice;
    localStorage.setItem("london-weather-plan", choice);
    applyPlan();
  });

  renderWeather();
  applyPlan();
  fetchForecast()
    .then((result) => {
      forecast = result;
      renderWeather();
      applyPlan();
    })
    .catch((error) => {
      console.warn("Wetter konnte nicht geladen werden", error);
      renderWeather(true);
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
