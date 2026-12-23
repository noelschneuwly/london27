// Popup-Inhalt mit Bild + Bildnachweis
import type Graphic from "@arcgis/core/Graphic.js";
import { credits } from "./credits";

const ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapeHtml = (s: unknown): string => String(s ?? "").replace(/[&<>"']/g, (c) => ESCAPES[c]);

const P = "margin:0 0 10px;line-height:1.45";
const KICKER = `${P};font-size:11.5px;text-transform:uppercase;letter-spacing:.06em;opacity:.7`;

function photoHtml(key: string, alt: string): string {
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

export function placeContent({ graphic }: { graphic: Graphic }): HTMLElement {
  const a = graphic.attributes;
  const el = document.createElement("div");
  el.innerHTML = `
    ${photoHtml(a.image, a.name)}
    <p style="${KICKER}">${escapeHtml(a.categoryLabel)}</p>
    <p style="${P}">${escapeHtml(a.description)}</p>
    <p style="${P};opacity:.8">📍 ${escapeHtml(a.address)}</p>`;
  return el;
}

export function routeContent({ graphic }: { graphic: Graphic }): HTMLElement {
  const a = graphic.attributes;
  const el = document.createElement("div");
  el.innerHTML = `
    ${photoHtml(a.image, a.name)}
    <p style="${KICKER}">${escapeHtml(a.modes)} · ${escapeHtml(a.duration)}</p>
    <p style="${P}">${escapeHtml(a.description)}</p>`;
  return el;
}
