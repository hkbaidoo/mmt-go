import type { Point } from "@/lib/geometry";

/**
 * Schematic route networks traced from the MMT Go route diagrams.
 * Coordinates live in a 1376 × 768 design space (y grows downward).
 * When a real backend exists, these become GeoJSON routes with lat/lng stops.
 */
export const MAP_WIDTH = 1376;
export const MAP_HEIGHT = 768;

export type NetworkId = "adenta" | "tema" | "kasoa" | "accra";
export type AreaId = "tema" | "accra" | "madina" | "adenta" | "legon" | "kasoa";
export type LabelSide = "top" | "bottom" | "left" | "right";

export interface StopDef {
  name: string;
  at: Point;
  label: LabelSide;
  /** Major interchange, drawn as a pin. */
  hub?: boolean;
}

export interface RouteDef {
  id: string;
  network: NetworkId;
  areas: AreaId[];
  /** Ordered stop names and intermediate waypoints. */
  path: (string | Point)[];
  /** Minutes between departures. */
  headway: number;
}

export interface NetworkDef {
  id: NetworkId;
  name: string;
  color: string;
  colorName: string;
  seed: number;
  stops: StopDef[];
  /** Named roads drawn in the background (label + points). */
  roads?: { name?: string; points: Point[] }[];
}

export const networks: Record<NetworkId, NetworkDef> = {
  adenta: {
    id: "adenta",
    name: "Adenta & Madina",
    color: "#16A34A",
    colorName: "Adenta Green",
    seed: 7,
    stops: [
      { name: "Madina", at: [212, 645], label: "left", hub: true },
      { name: "Ritz Junction", at: [425, 553], label: "right" },
      { name: "Oyarifa", at: [407, 345], label: "top" },
      { name: "Adenta SDA", at: [640, 402], label: "top" },
      { name: "Adenta Barrier", at: [810, 402], label: "bottom", hub: true },
      { name: "Lakeside", at: [1098, 402], label: "bottom", hub: true },
      { name: "Adenta Housing Down", at: [810, 300], label: "right" },
      { name: "Frafraha", at: [803, 98], label: "left", hub: true },
      { name: "Ashiyie", at: [931, 98], label: "bottom" },
      { name: "Danfa", at: [1098, 98], label: "bottom", hub: true },
      { name: "New Legon", at: [809, 655], label: "left" },
    ],
    roads: [{ name: "Dodowa Road", points: [[790, 20], [790, 760]] }],
  },
  tema: {
    id: "tema",
    name: "Tema",
    color: "#FF8200",
    colorName: "Tema Orange",
    seed: 19,
    stops: [
      { name: "Tema Harbour", at: [232, 545], label: "left", hub: true },
      { name: "Community 12", at: [207, 352], label: "right" },
      { name: "Community 8", at: [452, 252], label: "left" },
      { name: "Community 7", at: [480, 178], label: "top" },
      { name: "Community 2", at: [822, 238], label: "left" },
      { name: "Community 1", at: [905, 290], label: "bottom", hub: true },
      { name: "Community 22", at: [360, 497], label: "bottom" },
      { name: "Community 18", at: [600, 408], label: "bottom" },
      { name: "Sakumono", at: [845, 52], label: "right" },
      { name: "Kpone", at: [1172, 438], label: "left", hub: true },
      { name: "Michel Camp", at: [1300, 440], label: "bottom" },
    ],
  },
  kasoa: {
    id: "kasoa",
    name: "Kasoa",
    color: "#38B6FF",
    colorName: "Kasoa Blue",
    seed: 31,
    stops: [
      { name: "Kasoa New Market", at: [145, 207], label: "top", hub: true },
      { name: "Kasoa CP", at: [305, 278], label: "bottom" },
      { name: "Ofaakor", at: [406, 307], label: "top" },
      { name: "Akweley", at: [912, 567], label: "bottom" },
      { name: "Nyanyano", at: [1030, 545], label: "bottom" },
      { name: "Amanfro", at: [1128, 528], label: "right", hub: true },
      { name: "Buduburam", at: [790, 150], label: "left", hub: true },
      { name: "Iron City", at: [1143, 80], label: "right" },
    ],
  },
  accra: {
    id: "accra",
    name: "Accra & Legon",
    color: "#4F515A",
    colorName: "Metro Grey",
    seed: 43,
    stops: [
      { name: "Circle", at: [250, 300], label: "left" },
      { name: "Adabraka", at: [330, 410], label: "left" },
      { name: "Tudu", at: [330, 560], label: "left" },
      { name: "Accra Central", at: [190, 640], label: "bottom", hub: true },
      { name: "Ridge", at: [480, 470], label: "bottom" },
      { name: "37 Station", at: [640, 420], label: "bottom", hub: true },
      { name: "Airport Junction", at: [800, 330], label: "left" },
      { name: "Accra Mall", at: [960, 430], label: "bottom" },
      { name: "Shiashie", at: [930, 310], label: "right" },
      { name: "Okponglo", at: [960, 205], label: "right" },
      { name: "Legon Main Gate", at: [985, 105], label: "top", hub: true },
      { name: "UPS Junction", at: [1110, 140], label: "bottom" },
      { name: "Zongo Junction", at: [1200, 190], label: "bottom" },
      { name: "Madina", at: [1275, 105], label: "top", hub: true },
    ],
  },
};

export const routeDefs: RouteDef[] = [
  // Adenta & Madina
  {
    id: "M1",
    network: "adenta",
    areas: ["madina", "adenta"],
    headway: 15,
    path: ["Madina", [258, 652], "Ritz Junction", [488, 420], [520, 402], "Adenta SDA", "Adenta Barrier", "Lakeside"],
  },
  {
    id: "D1",
    network: "adenta",
    areas: ["adenta"],
    headway: 25,
    path: ["Adenta Barrier", "Adenta Housing Down", "Frafraha", "Ashiyie", "Danfa"],
  },
  {
    id: "D2",
    network: "adenta",
    areas: ["adenta", "madina"],
    headway: 20,
    path: ["Oyarifa", [470, 385], [500, 402], "Adenta SDA", "Adenta Barrier", "New Legon"],
  },
  // Tema
  {
    id: "T1",
    network: "tema",
    areas: ["tema"],
    headway: 20,
    path: [
      "Tema Harbour", [212, 440], "Community 12", [430, 282], "Community 8", [446, 212], "Community 7",
      [560, 196], [700, 150], [830, 160], [880, 205], "Community 1",
    ],
  },
  {
    id: "T2",
    network: "tema",
    areas: ["tema"],
    headway: 15,
    path: ["Tema Harbour", "Community 22", "Community 18", "Community 1", [990, 322], [1100, 395], "Kpone", "Michel Camp"],
  },
  {
    id: "T3",
    network: "tema",
    areas: ["tema"],
    headway: 30,
    path: ["Community 2", [832, 268], "Community 1", [888, 196], "Sakumono"],
  },
  // Kasoa
  {
    id: "K1",
    network: "kasoa",
    areas: ["kasoa"],
    headway: 20,
    path: [
      "Kasoa New Market", "Kasoa CP", "Ofaakor", [406, 332], [720, 432], [815, 432], [820, 548],
      "Akweley", "Nyanyano", "Amanfro",
    ],
  },
  {
    id: "K2",
    network: "kasoa",
    areas: ["kasoa"],
    headway: 30,
    path: ["Amanfro", [1140, 470], [1140, 270], [1095, 150], [1030, 185], [935, 192], "Buduburam"],
  },
  {
    id: "K3",
    network: "kasoa",
    areas: ["kasoa"],
    headway: 40,
    path: ["Buduburam", [935, 192], [1030, 185], [1095, 150], "Iron City"],
  },
  // Accra & Legon
  {
    id: "A1",
    network: "accra",
    areas: ["accra"],
    headway: 12,
    path: ["Accra Central", "Tudu", "Ridge", "37 Station", "Airport Junction"],
  },
  {
    id: "A2",
    network: "accra",
    areas: ["accra"],
    headway: 15,
    path: ["Circle", "Adabraka", "Tudu", "Accra Central"],
  },
  {
    id: "L1",
    network: "accra",
    areas: ["legon", "accra"],
    headway: 15,
    path: ["Legon Main Gate", "Okponglo", "Shiashie", "Accra Mall", [880, 380], "Airport Junction", "37 Station"],
  },
  {
    id: "L2",
    network: "accra",
    areas: ["legon", "madina"],
    headway: 20,
    path: ["Madina", "Zongo Junction", "UPS Junction", "Legon Main Gate"],
  },
];

export interface AreaDef {
  id: AreaId;
  name: string;
  network: NetworkId;
  /** Default From / To when the area is first chosen. */
  defaultTrip: [string, string];
}

export const areas: AreaDef[] = [
  { id: "tema", name: "Tema", network: "tema", defaultTrip: ["Tema Harbour", "Community 1"] },
  { id: "accra", name: "Accra", network: "accra", defaultTrip: ["Accra Central", "37 Station"] },
  { id: "madina", name: "Madina", network: "adenta", defaultTrip: ["Madina", "Adenta Barrier"] },
  { id: "adenta", name: "Adenta", network: "adenta", defaultTrip: ["Adenta Barrier", "Danfa"] },
  { id: "legon", name: "Legon", network: "accra", defaultTrip: ["Legon Main Gate", "37 Station"] },
  { id: "kasoa", name: "Kasoa", network: "kasoa", defaultTrip: ["Kasoa New Market", "Amanfro"] },
];
