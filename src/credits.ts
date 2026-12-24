// Bildnachweise (Wikimedia Commons, freie Lizenzen)

export interface Credit {
  /** Dateiname in images/ */
  file: string;
  title: string;
  page: string;
  author: string;
  license: string;
  licenseUrl?: string;
}

export const credits: Record<string, Credit> = {
  "tate-modern": {
    file: "tate-modern.jpg",
    title: "File:Tate_Modern_-_Bankside_Power_Station.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Tate_Modern_-_Bankside_Power_Station.jpg",
    author: "Acabashi",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  "hotel-xenia-kensington": {
    file: "hotel-xenia-kensington.jpg",
    title: "File:Knaresborough Place - geograph.org.uk - 8326957.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Knaresborough_Place_-_geograph.org.uk_-_8326957.jpg",
    author: "Mr Ignavy",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
  },
  "hyde-park": {
    file: "hyde-park.jpg",
    title: "File:Hyde Park London from the air.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Hyde_Park_London_from_the_air.jpg",
    author: "@LondonNPC #NationalParkCity",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0",
  },
  "green-park": {
    file: "green-park.jpg",
    title: "File:Green Park, London - April 2007.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Green_Park,_London_-_April_2007.jpg",
    author: "Diliff",
    license: "CC BY 2.5",
    licenseUrl: "https://creativecommons.org/licenses/by/2.5",
  },
  "battersea": {
    file: "battersea.jpg",
    title: "File:Battersea_Power_Station_from_the_river.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Battersea_Power_Station_from_the_river.jpg",
    author: "Alberto Pascual",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
  },
  "regent-street": {
    file: "regent-street.jpg",
    title: "File:Regent_Street_2011-04-25.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Regent_Street_2011-04-25.jpg",
    author: "aurélien.",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
  },
  "big-ben": {
    file: "big-ben.jpg",
    title: "File:Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster,_London.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Elizabeth_Tower_and_the_north_front_of_the_Palace_of_Westminster,_London.jpg",
    author: "Christian David",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  "natural-history-museum": {
    file: "natural-history-museum.jpg",
    title: "File:Anthony DELANOIX 2015-05-11 (Unsplash o4qL4FuwN6I).jpg",
    page: "https://commons.wikimedia.org/wiki/File:Anthony_DELANOIX_2015-05-11_(Unsplash_o4qL4FuwN6I).jpg",
    author: "Anthony DELANOIX anthonydelanoix",
    license: "CC0",
    licenseUrl: "http://creativecommons.org/publicdomain/zero/1.0/deed.en",
  },
  "st-pancras": {
    file: "st-pancras.jpg",
    title: "File:St_Pancras_Railway_Station_2012-06-23.jpg",
    page: "https://commons.wikimedia.org/wiki/File:St_Pancras_Railway_Station_2012-06-23.jpg",
    author: "Colin",
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0",
  },
  "tube": {
    file: "tube.jpg",
    title: "File:21302 Departs King's Cross St Pancras.jpg",
    page: "https://commons.wikimedia.org/wiki/File:21302_Departs_King%27s_Cross_St_Pancras.jpg",
    author: "TheJRB",
    license: "CC BY-SA 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/2.0",
  },
  "bus-211": {
    file: "bus-211.jpg",
    title: "File:Transport UK London - LT168 - Route 211 - cropped.jpg",
    page: "https://commons.wikimedia.org/wiki/File:Transport_UK_London_-_LT168_-_Route_211_-_cropped.jpg",
    author: "Aubrey",
    license: "CC BY 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by/4.0",
  },
  "bus-9": {
    file: "bus-9.jpg",
    title: "File:METL LT104 R9.jpg",
    page: "https://commons.wikimedia.org/wiki/File:METL_LT104_R9.jpg",
    author: "TL9027",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
  "afternoon-tea": {
    file: "afternoon-tea.jpg",
    title: "File:London-Liberty-Afternoon tea (2).jpg",
    page: "https://commons.wikimedia.org/wiki/File:London-Liberty-Afternoon_tea_(2).jpg",
    author: "Ji-Elle",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0",
  },
};
