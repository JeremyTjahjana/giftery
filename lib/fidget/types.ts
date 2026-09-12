export type ShapeKind = "border" | "disk" | "square" | "hexagon" | "heart" | "pill";
export type Settings = {
  source: "text" | "image";
  text: string;
  font: string;
  split: boolean;
  image: string | null;
  imageName: string;
  strip: boolean;
  colorCount: number;
  shape: ShapeKind;
  size: number;
  border: number;
  relief: number;
  hang: boolean;
  hangAngle: number;
  hole: number;
};
export const initialSettings: Settings = {
  source: "text", text: "PRINT", font: "Giftery Sans", split: false,
  image: null, imageName: "", strip: true, colorCount: 2, shape: "border",
  size: 56, border: 1.6, relief: 0.8, hang: false, hangAngle: 90, hole: 4,
};
export type MeshData = { positions: Float32Array; indices: Uint32Array };
export type Part = MeshData & { id: string; color: string; group: "cap" | "housing" };
export type Model = {
  parts: Part[];
  cap: MeshData;
  housing: MeshData;
  width: number;
  depth: number;
  bodyLongest: number;
  switchX: number;
  switchY: number;
  warnings: string[];
};
export type ViewSettings = { mode: "together" | "apart" | "slice"; separation: number; slice: number; switch: boolean; grid: boolean };
export type Raster = { width: number; height: number; data: Uint8ClampedArray; palette?: string[] };
