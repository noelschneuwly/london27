// Wetterprognose für London (Open-Meteo, frei und ohne API-Schlüssel)
import type { WeatherPlan } from "./data";

/** Der Tag, an dem das Programm vom Wetter abhängt */
export const WEATHER_DAY = "2027-03-27";
/** Open-Meteo liefert höchstens 16 Tage im Voraus (heute + 15) */
const FORECAST_DAYS = 16;

const API =
  "https://api.open-meteo.com/v1/forecast?latitude=51.5072&longitude=-0.1276&timezone=Europe%2FLondon" +
  `&forecast_days=${FORECAST_DAYS}` +
  "&current=temperature_2m,weather_code" +
  "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,precipitation_sum";

export interface DayForecast {
  code: number;
  tMin: number;
  tMax: number;
  /** Regenwahrscheinlichkeit in % (kann fehlen) */
  rainChance: number | null;
  /** Niederschlag in mm */
  rainSum: number;
}

export interface Forecast {
  /** Prognose für WEATHER_DAY, sobald dieser Tag im Prognosezeitraum liegt */
  day: DayForecast | null;
  /** Aktuelles Wetter in London */
  current: { code: number; temp: number };
}

interface OpenMeteoResponse {
  current: { temperature_2m: number; weather_code: number };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    precipitation_sum: (number | null)[];
  };
}

export async function fetchForecast(signal?: AbortSignal): Promise<Forecast> {
  const response = await fetch(API, { signal });
  if (!response.ok) throw new Error(`Open-Meteo: HTTP ${response.status}`);
  const { current, daily } = (await response.json()) as OpenMeteoResponse;
  const i = daily.time.indexOf(WEATHER_DAY);
  return {
    current: { code: current.weather_code, temp: current.temperature_2m },
    day:
      i < 0
        ? null
        : {
            code: daily.weather_code[i],
            tMin: daily.temperature_2m_min[i],
            tMax: daily.temperature_2m_max[i],
            rainChance: daily.precipitation_probability_max[i],
            rainSum: daily.precipitation_sum[i] ?? 0,
          },
  };
}

/** Schönes Wetter = kein Niederschlag angesagt und Regenrisiko unter 50 % */
export function planFor(day: DayForecast): WeatherPlan {
  const dry = day.code <= 48 && day.rainSum < 1 && (day.rainChance ?? 0) < 50;
  return dry ? "good" : "bad";
}

/** Ab wann die Prognose für WEATHER_DAY verfügbar ist */
export function forecastAvailableFrom(): Date {
  const date = new Date(`${WEATHER_DAY}T12:00:00`);
  date.setDate(date.getDate() - (FORECAST_DAYS - 1));
  return date;
}

type WeatherIcon = "brightness" | "cloudy" | "fog" | "rain" | "snow" | "rain-thunder";

/** WMO-Wettercode → Text und Calcite-Icon */
export function describe(code: number): { text: string; icon: WeatherIcon } {
  if (code === 0) return { text: "Sonnig", icon: "brightness" };
  if (code <= 2) return { text: "Leicht bewölkt", icon: "brightness" };
  if (code === 3) return { text: "Bewölkt", icon: "cloudy" };
  if (code <= 48) return { text: "Nebel", icon: "fog" };
  if (code <= 57) return { text: "Nieselregen", icon: "rain" };
  if (code <= 67) return { text: "Regen", icon: "rain" };
  if (code <= 77) return { text: "Schnee", icon: "snow" };
  if (code <= 82) return { text: "Regenschauer", icon: "rain" };
  if (code <= 86) return { text: "Schneeschauer", icon: "snow" };
  return { text: "Gewitter", icon: "rain-thunder" };
}
