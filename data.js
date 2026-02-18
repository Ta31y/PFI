function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function pick(rand, arr) {
  return arr[Math.floor(rand() * arr.length)];
}
function pad3(n) {
  return String(n).padStart(3, "0");
}
function randNormal(rand) {
  let u = 0,
    v = 0;
  while (u === 0) u = rand();
  while (v === 0) v = rand();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}
function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

const SCHOOLHOLM26_CENTER = { lat: 53.2149, lng: 6.5666 };

const FOLKINGESTRAAT_NEAR_10 = { lat: 53.216118, lng: 6.5646435 };
const FOLKINGESTRAAT_NEAR_35 = { lat: 53.215623, lng: 6.564628 };

function makePersonData(rand) {
  const firstNames = [
    "Anna",
    "David",
    "Lea",
    "Rosa",
    "Samuel",
    "Esther",
    "Jacob",
    "Sara",
    "Benjamin",
    "Hanna",
    "Isaac",
    "Rebecca",
    "Eva",
    "Miriam",
    "Noah",
    "Ruth",
  ];
  const lastNames = [
    "Cohen",
    "de Jong",
    "Levy",
    "de Vries",
    "Meijer",
    "Bakker",
    "Smit",
    "Mulder",
    "Visser",
    "Bos",
    "Kramer",
    "Hartog",
    "Polak",
    "Van Praag",
  ];
  const fn = pick(rand, firstNames);
  const ln = pick(rand, lastNames);

  const born = 1885 + Math.floor(rand() * 35);
  const deported = 1942 + Math.floor(rand() * 2);
  const murdered = deported + 1;

  return {
    name: `${fn} ${ln}`,
    born: String(born),
    deported: String(deported),
    murdered: String(murdered),
    details: "Prototype biografie. Vervang met geverifieerde informatie.",
  };
}

function generateClusterStones({
  center,
  count,
  idPrefix,
  addressLabel,
  seed = 20252022,
}) {
  const rand = mulberry32(seed);

  const cols = 19;
  const rows = 2;

  const dx = 0.000035;
  const dy = 0.00003;

  const startCol = -(cols - 1) / 2;
  const startRow = -(rows - 1) / 2;

  const out = [];
  for (let i = 0; i < count; i++) {
    const r = Math.floor(i / cols);
    const c = i % cols;

    const jitterLat = (rand() - 0.5) * 0.00001;
    const jitterLng = (rand() - 0.5) * 0.00001;

    const lat = center.lat + (startRow + r) * dy + jitterLat;
    const lng = center.lng + (startCol + c) * dx + jitterLng;

    const p = makePersonData(rand);

    out.push({
      id: `${idPrefix}-${String(i + 1).padStart(2, "0")}`,
      name: p.name,
      address: addressLabel,
      city: "Groningen",
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      born: p.born,
      deported: p.deported,
      murdered: p.murdered,
      details: p.details,
    });
  }

  return out;
}

function generateRowStones({
  center,
  count,
  idPrefix,
  streetName,
  houseNo,
  seed,
}) {
  const rand = mulberry32(seed);

  const stepLng = 0.00004;
  const stepLat = 0.000004;

  const start = -((count - 1) / 2);

  const out = [];
  for (let i = 0; i < count; i++) {
    const offset = start + i;

    const jitterLat = (rand() - 0.5) * 0.000008;
    const jitterLng = (rand() - 0.5) * 0.000008;

    const lat = center.lat + offset * stepLat + jitterLat;
    const lng = center.lng + offset * stepLng + jitterLng;

    const p = makePersonData(rand);

    out.push({
      id: `${idPrefix}-${String(i + 1).padStart(2, "0")}`,
      name: p.name,
      address: `${streetName} ${houseNo}, Groningen`,
      city: "Groningen",
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      born: p.born,
      deported: p.deported,
      murdered: p.murdered,
      details: p.details,
    });
  }

  return out;
}

const SCHOOLHOLM_STONES = generateClusterStones({
  center: SCHOOLHOLM26_CENTER,
  count: 38,
  idPrefix: "schoolholm-26",
  addressLabel: "Schoolholm 26, Groningen (Beth Zekenim)",
  seed: 20220502,
});

function applyRealProfiles() {
  const m = SCHOOLHOLM_STONES.find((s) => s.id === "schoolholm-26-01");
  if (m) {
    m.name = "Mathilde Rothschild";
    m.born = "1891";
    m.deported = "27 april 1943";
    m.murdered = "30 april 1943";
    m.born_full = "14 juni 1891";
    m.birth_place = "Dörzbach, Württemberg (Duitsland)";
    m.deported_from = "Kamp Westerbork";
    m.died_where = "Sobibor";
    m.storyIntro =
      "Mathilde Rothschild woonde op Schoolholm 26 in Groningen (Beth Zekenim).";
    m.storyBefore =
      "In 1910 trouwt Mathilde met Paul Arensch in Stuttgart. Samen krijgen zij op 18 oktober 1914 een dochter: Louise Mathilde.";
    m.storyDuring =
      "Op 9 maart 1943 vindt er een razzia plaats. Schoolholm 26 wordt leeggehaald en de bewoners worden op transport gezet naar kamp Westerbork. Ruim anderhalve maand later, op 27 april 1943, wordt Mathilde afgevoerd naar Sobibor.";
    m.storyWhyHere =
      "Na slechts drie dagen in Sobibor, op 30 april 1943, wordt Mathilde op 51-jarige leeftijd vermoord. Deze steen herinnert aan haar leven en aan wat haar is aangedaan.";
    m.quote =
      "Deze stolperstein herinnert aan Mathilde Rothschild en haar leven op Schoolholm 26.";
    m.photos = [
      "images/MR1.png",
      "images/MR2.png",
      "images/MR3.png",
      "images/MR4.png",
    ];
    m.sources = [];
  }

  const s = SCHOOLHOLM_STONES.find((x) => x.id === "schoolholm-26-02");
  if (s) {
    s.name = "Sonja Verständig";
    s.born = "1934";
    s.deported = "19 mei 1944";
    s.murdered = "22 mei 1944";
    s.born_full = "11 februari 1934";
    s.birth_place = "Amsterdam";
    s.deported_from = "Kamp Westerbork (“Het Weeshuis”)";
    s.died_where = "Auschwitz";
    s.storyIntro =
      "Sonja Verständig werd op 11 februari 1934 in Amsterdam geboren.";
    s.storyBefore =
      "Vier jaar later wordt haar broertje Louis geboren (22 juli 1938). Nederlandse Joden ontfermden zich in deze periode regelmatig over weeskinderen uit Wenen; zo kwam ook de familie Kater terecht in hun leven.";
    s.storyDuring =
      "Na het uitbreken van de Tweede Wereldoorlog dook het gezin Kater-Verständig onder. Uit het dagboek van Louis blijkt dat hij en Sonja door iemand uit het verzet werden verplaatst. Sonja werd op 9 juli 1942 geregistreerd in Westerbork in “Het Weeshuis”.";
    s.storyWhyHere =
      "Op 19 mei 1944 is zij op transport gezet naar Auschwitz. Op 22 mei 1944, op 10-jarige leeftijd, is Sonja vermoord. Haar ouders en broertje Louis overleefden de oorlog.";
    s.quote =
      "Sonja Verständig — vermoord op 10-jarige leeftijd. Nooit vergeten.";
    s.photos = [
      "images/SV1.png",
      "images/SV2.png",
      "images/SV3.png",
      "images/SV4.png",
    ];
    s.sources = [];
  }

  const i = SCHOOLHOLM_STONES.find((x) => x.id === "schoolholm-26-03");
  if (i) {
    i.name = "Izaak Bamberger";
    i.born = "1871";
    i.deported = "17 maart 1943";
    i.murdered = "20 maart 1943";
    i.born_full = "28 juli 1871";
    i.birth_place = "— (bron: jouw tekst)";
    i.deported_from = "Kamp Westerbork";
    i.died_where = "Sobibor";
    i.storyIntro =
      "Izaak Bamberger was het derde kind uit een gezin van zeven.";
    i.storyBefore =
      "Op 17 mei 1902 trouwt hij in Winterswijk met Malchen Schwartz uit Dinxperlo. Samen krijgen zij drie kinderen: Reina, Philip en Joseph (allen in Loppersum geboren). Op 7 augustus 1936 verhuist Izaak naar Beth Zekenim.";
    i.storyDuring =
      "Bijna zeven jaar later, op 9 maart 1943, wordt het huis leeggehaald. De meeste bewoners, waaronder Izaak, worden via Westerbork doorgevoerd naar Sobibor.";
    i.storyWhyHere =
      "Izaak wordt op 17 maart 1943 naar Sobibor vervoerd en drie dagen later vermoord. Hij was 71 jaar oud. Izaaks oudste twee kinderen werden in Auschwitz en Sobibor vermoord; de jongste overleefde de oorlog.";
    i.quote =
      "Deze steen markeert een naam, een leven en een verlies dat niet vergeten mag worden.";
    i.photos = [
      "images/IB1.png",
      "images/IB2.png",
      "images/IB3.png",
      "images/IB4.png",
    ];
    i.sources = [];
  }
}
applyRealProfiles();

const FOLKINGESTRAAT_STONES = [
  {
    id: "folking-01",
    name: "Izak van der Wijk",
    address: "Folkingestraat 10, Groningen",
    city: "Groningen",
    lat: 53.21648,
    lng: 6.56421,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-02",
    name: "Claartje van der Wijk-Bollegraaf",
    address: "Folkingestraat 10, Groningen",
    city: "Groningen",
    lat: 53.21646,
    lng: 6.56423,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-03",
    name: "Jozef van der Wijk",
    address: "Folkingestraat 10, Groningen",
    city: "Groningen",
    lat: 53.216435,
    lng: 6.56425,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-04",
    name: "Grietje van der Wijk",
    address: "Folkingestraat 10, Groningen",
    city: "Groningen",
    lat: 53.21641,
    lng: 6.56427,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },

  {
    id: "folking-05",
    name: "David de Beer",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.21628,
    lng: 6.56424,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-06",
    name: "Berta Grünberg",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.21625,
    lng: 6.56426,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-07",
    name: "Barend de Wilde",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.21607,
    lng: 6.56441,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-08",
    name: "Rachel de Wilde-van Straten",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.21605,
    lng: 6.564425,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-09",
    name: "Meijer de Wilde",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.21595,
    lng: 6.56462,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-10",
    name: "Heiman van Zanten",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.21593,
    lng: 6.56463,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-11",
    name: "Marieke van Zanten-Bamberg",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.215775,
    lng: 6.56463,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-12",
    name: "Netje van Dam-Kisch",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.215755,
    lng: 6.564645,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
  {
    id: "folking-13",
    name: "Jakob van Dam",
    address: "Folkingestraat 35, Groningen",
    city: "Groningen",
    lat: 53.21555,
    lng: 6.56479,
    born: "—",
    deported: "—",
    murdered: "—",
    details: "",
  },
];

const TOWN_CENTERS = [
  { town: "Groningen", lat: 53.2194, lng: 6.5665, weight: 8 },
  { town: "Haren", lat: 53.1733, lng: 6.61, weight: 3 },
  { town: "Hoogezand", lat: 53.1617, lng: 6.761, weight: 4 },
  { town: "Veendam", lat: 53.1067, lng: 6.879, weight: 4 },
  { town: "Stadskanaal", lat: 52.989, lng: 6.95, weight: 4 },
  { town: "Winschoten", lat: 53.143, lng: 7.034, weight: 4 },
  { town: "Delfzijl", lat: 53.33, lng: 6.92, weight: 2 },
  { town: "Appingedam", lat: 53.321, lng: 6.86, weight: 3 },
  { town: "Uithuizen", lat: 53.407, lng: 6.67, weight: 3 },
  { town: "Leek", lat: 53.16, lng: 6.39, weight: 3 },
  { town: "Zuidhorn", lat: 53.247, lng: 6.4, weight: 3 },
  { town: "Eemshaven", lat: 53.45, lng: 6.83, weight: 1 },
];

function weightedPickTown(rand) {
  const total = TOWN_CENTERS.reduce((sum, t) => sum + t.weight, 0);
  let r = rand() * total;
  for (const t of TOWN_CENTERS) {
    r -= t.weight;
    if (r <= 0) return t;
  }
  return TOWN_CENTERS[TOWN_CENTERS.length - 1];
}

function isWater(lat, lng) {
  if (lat > 53.465) return true;
  if (lat > 53.31 && lat < 53.47 && lng > 6.05 && lng < 6.4) return true;
  if (lat > 53.34 && lat < 53.52 && lng > 6.88 && lng < 7.12) return true;
  if (lat > 53.2 && lat < 53.44 && lng > 7.06 && lng < 7.25) return true;
  return false;
}

function townSafePoint(townObj, rand) {
  let lat = townObj.lat;
  let lng = townObj.lng;

  const baseSigmaLat = 0.011;
  const baseSigmaLng = 0.016;
  const coastalSigmaLat = 0.008;
  const coastalSigmaLng = 0.011;

  if (townObj.town === "Delfzijl") {
    lat = townObj.lat + randNormal(rand) * coastalSigmaLat - 0.01;
    lng = townObj.lng + randNormal(rand) * coastalSigmaLng - 0.035;
    lat = clamp(lat, 53.285, 53.345);
    lng = clamp(lng, 6.8, 6.9);
    return { lat, lng };
  }

  if (townObj.town === "Eemshaven") {
    lat = townObj.lat + randNormal(rand) * coastalSigmaLat - 0.03;
    lng = townObj.lng + randNormal(rand) * coastalSigmaLng - 0.04;
    lat = clamp(lat, 53.36, 53.44);
    lng = clamp(lng, 6.68, 6.8);
    return { lat, lng };
  }

  if (townObj.town === "Winschoten") {
    lat = townObj.lat + randNormal(rand) * baseSigmaLat - 0.006;
    lng = townObj.lng + randNormal(rand) * baseSigmaLng - 0.02;
    lat = clamp(lat, 53.08, 53.17);
    lng = clamp(lng, 6.92, 7.04);
    return { lat, lng };
  }

  lat = townObj.lat + randNormal(rand) * baseSigmaLat;
  lng = townObj.lng + randNormal(rand) * baseSigmaLng;
  lat = clamp(lat, 52.95, 53.55);
  lng = clamp(lng, 6.18, 7.22);

  return { lat, lng };
}

function generateProvinceDemoStones(count, seed = 20251215) {
  const rand = mulberry32(seed);

  const firstNames = [
    "Anna",
    "David",
    "Lea",
    "Rosa",
    "Samuel",
    "Esther",
    "Jacob",
    "Sara",
    "Benjamin",
    "Hanna",
    "Isaac",
    "Rebecca",
  ];
  const lastNames = [
    "Cohen",
    "de Jong",
    "Levy",
    "de Vries",
    "Meijer",
    "Bakker",
    "Smit",
    "Mulder",
    "Visser",
    "Bos",
  ];
  const streets = [
    "Dorpsstraat",
    "Hoofdstraat",
    "Stationsstraat",
    "Kerkstraat",
    "Schoolstraat",
    "Havenstraat",
    "Molenstraat",
    "Nieuwstraat",
  ];

  const used = new Set();
  const stones = [];

  let safety = 0;
  while (stones.length < count && safety < count * 250) {
    safety++;

    const townObj = weightedPickTown(rand);
    const pt = townSafePoint(townObj, rand);
    const lat = pt.lat;
    const lng = pt.lng;

    if (isWater(lat, lng)) continue;

    const key = `${lat.toFixed(3)},${lng.toFixed(3)}`;
    if (used.has(key)) continue;
    used.add(key);

    const fn = pick(rand, firstNames);
    const ln = pick(rand, lastNames);
    const street = pick(rand, streets);
    const num = 1 + Math.floor(rand() * 180);

    const born = 1885 + Math.floor(rand() * 35);
    const deported = 1942 + Math.floor(rand() * 2);
    const murdered = deported + 1;

    stones.push({
      id: `prov-${pad3(stones.length + 1)}`,
      name: `${fn} ${ln}`,
      address: `${street} ${num}, ${townObj.town}`,
      city: townObj.town,
      lat: Number(lat.toFixed(6)),
      lng: Number(lng.toFixed(6)),
      born: String(born),
      deported: String(deported),
      murdered: String(murdered),
      details:
        "Demo-stolperstein geplaatst voor prototype-dekking in Provincie Groningen.",
    });
  }

  return stones;
}

const RANDOM_PROVINCE_STONES = generateProvinceDemoStones(240).map(
  (s, idx) => ({
    ...s,

    id: `decoy-${pad3(idx + 1)}`,

    name: "",
    address: "",
    city: "",
    born: "",
    deported: "",
    murdered: "",
    details: "",
  }),
);

const STONES = [
  ...SCHOOLHOLM_STONES,
  ...FOLKINGESTRAAT_STONES,
  ...RANDOM_PROVINCE_STONES.filter(
    (s) => !(s.name === "Rosa Mulder" && s.city === "Groningen"),
  ),
];

window.STONES = STONES;
