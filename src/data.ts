// Reisedaten: Orte, Haltestellen, Verbindungen und Fußwege (Koordinaten als lon, lat)

export type LonLat = [lon: number, lat: number];

/**
 * Wetterplan für Samstag: „good“ = Parks, „bad“ = Battersea + Museum.
 * Elemente ohne Wetterangabe gehören zu beiden Plänen.
 */
export type WeatherPlan = "good" | "bad";

export type CategoryKey = "arrival" | "sight" | "museum" | "hotel" | "shopping" | "park" | "tea";

export interface Category {
  label: string;
  color: string;
}

export interface Place {
  name: string;
  category: CategoryKey;
  description: string;
  address: string;
  /** Schlüssel in credits.ts */
  image: string;
  lon: number;
  lat: number;
  weather?: WeatherPlan;
}

export type StopType = "tube" | "tube-minor";

export interface Stop {
  name: string;
  type: StopType;
  lon: number;
  lat: number;
  weather?: WeatherPlan;
}

/** Verkehrsmittel eines Teilstücks, bestimmt Linienfarbe und -stil */
export type LegKind = "piccadilly" | "district" | "jubilee" | "bus" | "walk";

export interface Leg {
  kind: LegKind;
  /** Beschriftung entlang der Linie */
  label: string;
  path: LonLat[];
}

/** Eine Verbindung im Programm, z. B. „Hotel → Tate Modern“, aus einem oder mehreren Teilstücken */
export interface Connection {
  id: string;
  name: string;
  /** Zeile über der Beschreibung im Popup, z. B. „🚇 Underground“ */
  modes: string;
  duration: string;
  description: string;
  image: string;
  legs: Leg[];
  weather?: WeatherPlan;
}

/** Fußweg zu oder von einer Haltestelle */
export interface Walk {
  path: LonLat[];
  weather?: WeatherPlan;
}

// ---------------------------------------------------------------------------
// Orte
// ---------------------------------------------------------------------------
export const places: Place[] = [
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
    name: "Hotel Xenia, Autograph Collection",
    category: "hotel",
    description:
      "Unser Hotel in Kensington, in viktorianischen Stadthäusern an der Cromwell Road. Das Natural History Museum und der Hyde Park sind zu Fuß erreichbar. Foto: Knaresborough Place, direkt neben dem Hotel.",
    address: "160 Cromwell Rd, London SW5 0TL",
    image: "hotel-xenia-kensington",
    lon: -0.1899,
    lat: 51.4949,
  },
  {
    name: "Battersea Power Station",
    category: "sight",
    description: "Das ikonische Kraftwerk mit den vier Schornsteinen, heute ein Viertel mit Shops, Restaurants und dem Lift 109.",
    address: "Circus Rd W, London SW11 8DD",
    image: "battersea",
    lon: -0.1445,
    lat: 51.4816,
    weather: "bad",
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
    weather: "bad",
  },
  {
    name: "Hyde Park",
    category: "park",
    description:
      "Londons größter Königspark mit dem Serpentine-See, Speakers' Corner und dem Diana Memorial Fountain. Grenzt im Süden an Kensington.",
    address: "London W2 2UH",
    image: "hyde-park",
    lon: -0.1636,
    lat: 51.5073,
  },
  {
    name: "Green Park",
    category: "park",
    description: "Ruhiger Park zwischen Piccadilly und Buckingham Palace: Wiesen, alte Platanen und im Frühling unzählige Narzissen.",
    address: "London SW1A 1BW",
    image: "green-park",
    lon: -0.1436,
    lat: 51.5042,
  },
  {
    name: "Kensington Tea Room",
    category: "tea",
    description:
      "Klassischer Afternoon Tea in einem viktorianischen Stadthaus: Finger-Sandwiches, Scones mit Clotted Cream, Kuchen und loser Tee. Geöffnet Do–So 12:30–16:00 Uhr (letzter Einlass 16:00), ab ca. £40 pro Person. Es gibt nur wenige Tische, daher vorher reservieren (OpenTable). Zurück zum Hotel sind es ca. 25 Min. zu Fuß. Symbolfoto.",
    address: "42 Holland Rd, London W14 8BB",
    image: "afternoon-tea",
    lon: -0.208,
    lat: 51.4984,
  },
];

export const categories: Record<CategoryKey, Category> = {
  arrival: { label: "Ankunft", color: "#16a34a" },
  sight: { label: "Sehenswürdigkeit", color: "#e0245e" },
  museum: { label: "Museum", color: "#7c3aed" },
  hotel: { label: "Hotel", color: "#0ea5e9" },
  shopping: { label: "Shopping", color: "#f59e0b" },
  park: { label: "Park", color: "#65a30d" },
  tea: { label: "Afternoon Tea", color: "#92400e" },
};

function placeByName(name: string): Place {
  const place = places.find((p) => p.name === name);
  if (!place) throw new Error(`Unbekannter Ort: ${name}`);
  return place;
}

const xy = (p: { lon: number; lat: number }): LonLat => [p.lon, p.lat];

const hotel = placeByName("Hotel Xenia, Autograph Collection");

// ---------------------------------------------------------------------------
// Haltestellen – Linienverläufe vereinfacht
// ---------------------------------------------------------------------------
export const stops = {
  kingsCross: { name: "King's Cross St Pancras", type: "tube", lon: -0.124, lat: 51.5303 },
  russellSq: { name: "Russell Square", type: "tube-minor", lon: -0.1243, lat: 51.523 },
  holborn: { name: "Holborn", type: "tube-minor", lon: -0.12, lat: 51.5174 },
  coventGarden: { name: "Covent Garden", type: "tube-minor", lon: -0.1243, lat: 51.5129 },
  leicesterSq: { name: "Leicester Square", type: "tube-minor", lon: -0.1281, lat: 51.5113 },
  piccadillyCircus: { name: "Piccadilly Circus", type: "tube", lon: -0.134, lat: 51.51 },
  greenPark: { name: "Green Park", type: "tube-minor", lon: -0.1428, lat: 51.5067 },
  hydeParkCorner: { name: "Hyde Park Corner", type: "tube-minor", lon: -0.1527, lat: 51.5027 },
  knightsbridge: { name: "Knightsbridge", type: "tube-minor", lon: -0.1606, lat: 51.5015 },
  southKensington: { name: "South Kensington", type: "tube", lon: -0.1738, lat: 51.4941 },
  gloucesterRd: { name: "Gloucester Road", type: "tube", lon: -0.1829, lat: 51.4945 },
  earlsCourt: { name: "Earl's Court", type: "tube", lon: -0.1937, lat: 51.4918 },
  olympia: { name: "Kensington (Olympia)", type: "tube", lon: -0.2099, lat: 51.4975 },
  sloaneSq: { name: "Sloane Square", type: "tube", lon: -0.1566, lat: 51.4924 },
  victoria: { name: "Victoria", type: "tube-minor", lon: -0.1448, lat: 51.4965 },
  stJamesPark: { name: "St James's Park", type: "tube-minor", lon: -0.1341, lat: 51.4994 },
  westminster: { name: "Westminster", type: "tube", lon: -0.125, lat: 51.501 },
  embankment: { name: "Embankment", type: "tube-minor", lon: -0.1223, lat: 51.5074 },
  temple: { name: "Temple", type: "tube-minor", lon: -0.1141, lat: 51.5111 },
  blackfriars: { name: "Blackfriars", type: "tube", lon: -0.1037, lat: 51.5118 },
  southwark: { name: "Southwark", type: "tube", lon: -0.105, lat: 51.504 },
  waterloo: { name: "Waterloo", type: "tube-minor", lon: -0.1135, lat: 51.5036 },
} satisfies Record<string, Stop>;

// District / Circle Line: Gloucester Road → Sloane Square (→ Blackfriars)
const districtToSloaneSq: LonLat[] = [xy(stops.gloucesterRd), xy(stops.southKensington), xy(stops.sloaneSq)];

// Piccadilly Circus → Earl's Court → Kensington (Olympia)
const piccadillyToEarlsCourt: LonLat[] = [
  xy(stops.piccadillyCircus),
  xy(stops.greenPark),
  xy(stops.hydeParkCorner),
  xy(stops.knightsbridge),
  [-0.1665, 51.4985],
  xy(stops.southKensington),
  xy(stops.gloucesterRd),
  xy(stops.earlsCourt),
];
const earlsCourtToOlympia: LonLat[] = [xy(stops.earlsCourt), [-0.1969, 51.4896], [-0.2001, 51.4898], [-0.2043, 51.494], xy(stops.olympia)];

// Haltestelle „Kensington (Olympia) Station“ der Buslinie 9
const olympiaBusStop: LonLat = [-0.2065, 51.4964];

// ---------------------------------------------------------------------------
// Verbindungen (Reihenfolge = Programm)
// ---------------------------------------------------------------------------
export const connections: Connection[] = [
  // Freitag
  {
    id: "arrival",
    name: "Anreise: Piccadilly Line zum Hotel",
    modes: "🚇 Underground",
    duration: "ca. 35 Min. (inkl. Fußwege)",
    description:
      "Vom Eurostar-Terminal zu den Piccadilly-Line-Gleisen in King's Cross St Pancras. Mit der Piccadilly Line (dunkelblau) in Richtung Heathrow / Uxbridge ohne Umsteigen zehn Stationen bis Gloucester Road, dann ca. 7 Min. zu Fuß auf der Cromwell Road zum Hotel.",
    image: "tube",
    legs: [
      {
        kind: "piccadilly",
        label: "Piccadilly Line",
        path: [
          xy(stops.kingsCross),
          xy(stops.russellSq),
          xy(stops.holborn),
          xy(stops.coventGarden),
          xy(stops.leicesterSq),
          xy(stops.piccadillyCircus),
          xy(stops.greenPark),
          xy(stops.hydeParkCorner),
          xy(stops.knightsbridge),
          [-0.1665, 51.4985],
          xy(stops.southKensington),
          xy(stops.gloucesterRd),
        ],
      },
    ],
  },
  // Samstag, schlechtes Wetter
  {
    id: "hotel-battersea",
    weather: "bad",
    name: "Hotel → Battersea Power Station",
    modes: "🚇 Underground + 🚌 Bus",
    duration: "ca. 45 Min. (inkl. Fußwege)",
    description:
      "Vom Hotel 7 Min. zu Fuß nach Gloucester Road. Mit der District oder Circle Line (Richtung Osten) zwei Stationen bis Sloane Square. Dort in der Lower Sloane Street in den Bus 211 (Richtung Battersea Power Station) umsteigen und über die Chelsea Bridge bis zur Haltestelle Battersea Power Station fahren. Bus und Tube werden kontaktlos bezahlt.",
    image: "bus-211",
    legs: [
      { kind: "district", label: "District / Circle Line", path: districtToSloaneSq },
      {
        kind: "bus",
        label: "Bus 211",
        path: [
          xy(stops.sloaneSq),
          [-0.1573, 51.4917],
          [-0.1569, 51.4903],
          [-0.155, 51.4891],
          [-0.1527, 51.4877],
          [-0.1503, 51.4862],
          [-0.1493, 51.4823],
          [-0.1488, 51.4795],
          [-0.145, 51.4782],
          [-0.1413, 51.4799],
        ],
      },
    ],
  },
  {
    id: "battersea-nhm",
    weather: "bad",
    name: "Battersea Power Station → Natural History Museum",
    modes: "🚌 Bus + 🚇 Underground",
    duration: "ca. 35 Min. (inkl. Fußwege)",
    description:
      "Mit dem Bus 211 (Richtung Hammersmith) über die Chelsea Bridge bis Sloane Square. Dort eine Station mit der District oder Circle Line (Richtung Westen) bis South Kensington und durch den Fußgängertunnel ca. 5 Min. zum Museum. Bus und Tube werden kontaktlos bezahlt.",
    image: "bus-211",
    legs: [
      {
        kind: "bus",
        label: "Bus 211",
        path: [
          xy(placeByName("Battersea Power Station")),
          [-0.1476, 51.4813],
          [-0.1494, 51.4826],
          [-0.1503, 51.4858],
          [-0.153, 51.489],
          [-0.156, 51.491],
          xy(stops.sloaneSq),
        ],
      },
      { kind: "district", label: "District / Circle Line", path: [xy(stops.sloaneSq), [-0.165, 51.4933], xy(stops.southKensington)] },
    ],
  },
  {
    id: "nhm-tea",
    weather: "bad",
    name: "Natural History Museum → Kensington Tea Room",
    modes: "🚶 Zu Fuß + 🚌 Bus",
    duration: "ca. 30 Min. (inkl. Fußwege)",
    description:
      "Vom Museum ca. 11 Min. zu Fuß nordwärts zur Royal Albert Hall. Mit dem Bus 9 (Richtung Hammersmith) über die Kensington High Street bis Kensington (Olympia) Station, dann ca. 6 Min. zu Fuß in die Holland Road.",
    image: "bus-9",
    legs: [
      {
        kind: "bus",
        label: "Bus 9",
        path: [[-0.1789, 51.5016], [-0.182, 51.5014], [-0.1877, 51.5024], [-0.1906, 51.5021], olympiaBusStop],
      },
    ],
  },
  {
    id: "tea-regent",
    weather: "bad",
    name: "Kensington Tea Room → Regent Street",
    modes: "🚇 Underground",
    duration: "ca. 45 Min. (inkl. Fußwege)",
    description:
      "Ca. 7 Min. zu Fuß zur Station Kensington (Olympia). Mit der District Line (grün) eine Station bis Earl's Court, dort in die Piccadilly Line (dunkelblau, Richtung Cockfosters) umsteigen und sechs Stationen bis Piccadilly Circus fahren. Dort beginnt die Regent Street.",
    image: "tube",
    legs: [
      { kind: "district", label: "District Line", path: [...earlsCourtToOlympia].reverse() },
      { kind: "piccadilly", label: "Piccadilly Line", path: [...piccadillyToEarlsCourt].reverse() },
    ],
  },
  // Samstag, schönes Wetter
  {
    id: "hotel-hydepark",
    weather: "good",
    name: "Hotel → Hyde Park",
    modes: "🚶 Zu Fuß",
    duration: "ca. 30 Min.",
    description:
      "Vom Hotel auf der Cromwell Road ostwärts bis Queen's Gate und dort nordwärts zu den Kensington Gardens. Am Albert Memorial vorbei und am Südufer des Serpentine entlang in den Hyde Park. Mit der Tube geht es auch: Piccadilly Line von Gloucester Road drei Stationen bis Hyde Park Corner (ca. 25 Min.).",
    image: "hyde-park",
    legs: [
      {
        kind: "walk",
        label: "Zu Fuß",
        path: [
          xy(hotel),
          [-0.1866, 51.4951],
          [-0.1795, 51.4953],
          [-0.1797, 51.4985],
          [-0.1799, 51.5017],
          [-0.1777, 51.5024],
          [-0.172, 51.504],
          [-0.168, 51.5055],
          xy(placeByName("Hyde Park")),
        ],
      },
    ],
  },
  {
    id: "hydepark-greenpark",
    weather: "good",
    name: "Hyde Park → Green Park",
    modes: "🚶 Zu Fuß",
    duration: "ca. 20 Min.",
    description:
      "Am Serpentine entlang und über die Rotten Row bis Hyde Park Corner. Durch den Wellington Arch hinüber in den Green Park, mit Blick auf den Buckingham Palace.",
    image: "green-park",
    legs: [
      {
        kind: "walk",
        label: "Zu Fuß",
        path: [
          xy(placeByName("Hyde Park")),
          [-0.1595, 51.5048],
          [-0.1555, 51.5032],
          [-0.1527, 51.5027],
          [-0.1506, 51.5025],
          [-0.1475, 51.5033],
          xy(placeByName("Green Park")),
        ],
      },
    ],
  },
  {
    id: "greenpark-regent",
    weather: "good",
    name: "Green Park → Regent Street",
    modes: "🚶 Zu Fuß",
    duration: "ca. 20 Min.",
    description:
      "Durch den Green Park hinauf zur Piccadilly und auf ihr ostwärts, vorbei am Ritz, bis zum Piccadilly Circus. Dort beginnt die geschwungene Regent Street.",
    image: "regent-street",
    legs: [
      {
        kind: "walk",
        label: "Zu Fuß",
        path: [
          xy(placeByName("Green Park")),
          [-0.1445, 51.5058],
          [-0.1376, 51.5089],
          [-0.1369, 51.5099],
          [-0.1379, 51.5102],
          xy(placeByName("Regent Street")),
        ],
      },
    ],
  },
  {
    id: "regent-tea",
    weather: "good",
    name: "Regent Street → Kensington Tea Room",
    modes: "🚇 Underground",
    duration: "ca. 40 Min. (inkl. Fußwege)",
    description:
      "Zurück zum Piccadilly Circus. Mit der Piccadilly Line (dunkelblau, Richtung Heathrow / Uxbridge) sechs Stationen bis Earl's Court, dort in die District Line (grün) umsteigen und eine Station bis Kensington (Olympia) fahren. Dann ca. 7 Min. zu Fuß in die Holland Road. Spätestens um 15:15 Uhr losfahren, letzter Einlass ist um 16:00 Uhr.",
    image: "tube",
    legs: [
      { kind: "piccadilly", label: "Piccadilly Line", path: piccadillyToEarlsCourt },
      { kind: "district", label: "District Line", path: earlsCourtToOlympia },
    ],
  },
  // Sonntag
  {
    id: "hotel-tate",
    name: "Hotel → Tate Modern",
    modes: "🚇 Underground",
    duration: "ca. 40 Min. (inkl. Fußwege)",
    description:
      "Vom Hotel 7 Min. zu Fuß nach Gloucester Road. Mit der District oder Circle Line (Richtung Osten) ohne Umsteigen bis Blackfriars, dann über die Blackfriars Bridge ans Südufer und ca. 8 Min. an der Themse entlang zur Tate Modern.",
    image: "tube",
    legs: [
      {
        kind: "district",
        label: "District / Circle Line",
        path: [
          ...districtToSloaneSq,
          xy(stops.victoria),
          xy(stops.stJamesPark),
          xy(stops.westminster),
          xy(stops.embankment),
          xy(stops.temple),
          xy(stops.blackfriars),
        ],
      },
    ],
  },
  {
    id: "tate-bigben",
    name: "Tate Modern → Big Ben",
    modes: "🚇 Underground",
    duration: "ca. 25 Min. (inkl. Fußwege)",
    description:
      "Von der Tate Modern ca. 10 Min. zu Fuß zur Station Southwark. Mit der Jubilee Line (grau, Richtung Stanmore) zwei Stationen bis Westminster. Big Ben steht direkt gegenüber dem Ausgang.",
    image: "tube",
    legs: [{ kind: "jubilee", label: "Jubilee Line", path: [xy(stops.southwark), xy(stops.waterloo), xy(stops.westminster)] }],
  },
];

// ---------------------------------------------------------------------------
// Fußwege zu und von den Haltestellen
// ---------------------------------------------------------------------------
export const walks: Walk[] = (
  [
    // St Pancras -> Piccadilly-Line-Gleise
    [[xy(placeByName("St Pancras International")), xy(stops.kingsCross)]],
    // Gloucester Road <-> Hotel (Cromwell Road)
    [[xy(stops.gloucesterRd), [-0.1832, 51.4951], [-0.1866, 51.4951], xy(hotel)]],
    // Bushaltestelle -> Battersea Power Station
    [[[-0.1413, 51.4799], [-0.1425, 51.4806], xy(placeByName("Battersea Power Station"))], "bad"],
    // South Kensington -> Natural History Museum (Fußgängertunnel)
    [[xy(stops.southKensington), [-0.1745, 51.4955], [-0.1752, 51.4965], xy(placeByName("Natural History Museum"))], "bad"],
    // Blackfriars -> Blackfriars Bridge -> Tate Modern
    [[xy(stops.blackfriars), [-0.1043, 51.5095], [-0.1047, 51.5082], [-0.102, 51.5078], xy(placeByName("Tate Modern"))]],
    // Tate Modern -> Southwark
    [[xy(placeByName("Tate Modern")), [-0.1003, 51.5062], [-0.1035, 51.505], xy(stops.southwark)]],
    // Piccadilly Circus -> Regent Street
    [[xy(stops.piccadillyCircus), [-0.1369, 51.5099], [-0.1379, 51.5102], xy(placeByName("Regent Street"))]],
    // Westminster -> Big Ben
    [[xy(stops.westminster), xy(placeByName("Big Ben"))]],
    // Natural History Museum -> Royal Albert Hall (Bus 9)
    [[xy(placeByName("Natural History Museum")), [-0.1792, 51.4969], [-0.1801, 51.5014], [-0.1789, 51.5016]], "bad"],
    // Bus 9 -> Kensington Tea Room
    [[olympiaBusStop, [-0.2061, 51.4968], xy(placeByName("Kensington Tea Room"))], "bad"],
    // Kensington (Olympia) <-> Kensington Tea Room
    [[xy(stops.olympia), [-0.2087, 51.4976], [-0.2076, 51.498], xy(placeByName("Kensington Tea Room"))]],
  ] satisfies [LonLat[], WeatherPlan?][]
).map(([path, weather]) => ({ path, weather }));
