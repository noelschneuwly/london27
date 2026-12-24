// Renderer, Symbole und Beschriftungen
import type { UniqueValueRendererProperties } from "@arcgis/core/renderers/UniqueValueRenderer.js";
import type { SimpleRendererProperties } from "@arcgis/core/renderers/SimpleRenderer.js";
import type { LabelClassProperties } from "@arcgis/core/layers/support/LabelClass.js";
import type { TextSymbolProperties } from "@arcgis/core/symbols/TextSymbol.js";
import type { CIMSymbolProperties } from "@arcgis/core/symbols/CIMSymbol.js";
import { categories, type LegKind } from "./data";

type Rgba = [number, number, number, number];
type UniqueValueRenderer = UniqueValueRendererProperties & { type: "unique-value" };
type SimpleRenderer = SimpleRendererProperties & { type: "simple" };

function pinSvg(color: string): string {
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

export const placesRenderer: UniqueValueRenderer = {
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

const rgba = (hex: string, a = 255): Rgba => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return [r, g, b, a];
};

function stroke(color: Rgba, width: number, dash?: number[]) {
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
const cimLine = (...layers: ReturnType<typeof stroke>[]): CIMSymbolProperties & { type: "cim" } => ({
  type: "cim",
  data: { type: "CIMSymbolReference", symbol: { type: "CIMLineSymbol", symbolLayers: layers } } as CIMSymbolProperties["data"],
});

/** Linienfarben (TfL-Farben, Jubilee etwas dunkler für den grauen Hintergrund) */
export const legColors: Record<LegKind, string> = {
  piccadilly: "#1c3f94",
  district: "#00782a",
  jubilee: "#7c868d",
  bus: "#dc241f",
  boat: "#0284c7",
  walk: "#4d7c0f",
};

const legLabels: Record<LegKind, string> = {
  piccadilly: "Piccadilly Line",
  district: "District / Circle Line",
  jubilee: "Jubilee Line",
  bus: "Bus",
  boat: "Uber Boat",
  walk: "Zu Fuß",
};

export function routesRenderer(dark: boolean): UniqueValueRenderer {
  const casing = dark ? rgba("#0b0d10", 230) : rgba("#ffffff", 235);
  const line = (kind: LegKind) => cimLine(stroke(rgba(legColors[kind]), 4), stroke(casing, 7));
  return {
    type: "unique-value",
    field: "kind",
    uniqueValueInfos: [
      { value: "piccadilly", label: legLabels.piccadilly, symbol: line("piccadilly") },
      { value: "district", label: legLabels.district, symbol: line("district") },
      { value: "jubilee", label: legLabels.jubilee, symbol: line("jubilee") },
      { value: "bus", label: legLabels.bus, symbol: line("bus") },
      { value: "boat", label: legLabels.boat, symbol: cimLine(stroke(rgba(legColors.boat), 3.5, [5, 3]), stroke(casing, 7)) },
      { value: "walk", label: legLabels.walk, symbol: cimLine(stroke(rgba(legColors.walk), 3.5, [1, 2.5]), stroke(casing, 7)) },
    ],
  };
}

export function walksRenderer(dark: boolean): SimpleRenderer {
  return {
    type: "simple",
    symbol: cimLine(stroke(dark ? rgba("#d1d5db") : rgba("#4b5563"), 2.5, [0.5, 2.5])),
  };
}

export function stopsRenderer(dark: boolean): UniqueValueRenderer {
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

const textSymbol = (dark: boolean, size: number, extra: TextSymbolProperties = {}): TextSymbolProperties & { type: "text" } => ({
  type: "text",
  color: dark ? "#f5f5f5" : "#1f2933",
  haloColor: dark ? "#111418" : "#ffffff",
  haloSize: 1.5,
  font: { family: "Avenir Next LT Pro", size, weight: "bold" },
  ...extra,
});

export const placesLabels = (dark: boolean): LabelClassProperties[] => [
  { labelExpressionInfo: { expression: "$feature.name" }, labelPlacement: "above-center", symbol: textSymbol(dark, 10.5, { yoffset: -17 }) },
];

export const stopsLabels = (dark: boolean): LabelClassProperties[] => [
  {
    where: "type <> 'tube-minor'",
    labelExpressionInfo: { expression: "$feature.name" },
    labelPlacement: "center-right",
    symbol: textSymbol(dark, 8.5, { font: { family: "Avenir Next LT Pro", size: 8.5, weight: "normal" } }),
  },
];

export const routesLabels = (dark: boolean): LabelClassProperties[] => [
  {
    labelExpressionInfo: { expression: "$feature.label" },
    labelPlacement: "center-along",
    symbol: textSymbol(dark, 9, { color: dark ? "#9db4ff" : "#0f172a" }),
  },
];
