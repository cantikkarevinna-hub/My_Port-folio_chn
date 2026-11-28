import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contours } from "d3-contour";
import { createNoise2D } from "simplex-noise";

const scriptDirectory = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDirectory, "..");
const outputPath = resolve(projectRoot, "src/lib/contours.generated.ts");
const width = 180;
const height = 113;
const thresholds = Array.from({ length: 16 }, (_, index) => -0.75 + index * 0.1);

function seededRandom(seed) {
  return () => {
    let value = seed += 0x6d2b79f5;
    value = Math.imul(value ^ value >>> 15, value | 1);
    value ^= value + Math.imul(value ^ value >>> 7, value | 61);
    return ((value ^ value >>> 14) >>> 0) / 4294967296;
  };
}

const noise2D = createNoise2D(seededRandom(7319));
const values = new Float64Array(width * height);

for (let y = 0; y < height; y += 1) {
  for (let x = 0; x < width; x += 1) {
    const worldX = x * 8 * 0.0016;
    const worldY = y * 8 * 0.0016;
    const octaveOne = noise2D(worldX, worldY);
    const octaveTwo = noise2D(worldX * 2, worldY * 2) * 0.5;
    const octaveThree = noise2D(worldX * 4, worldY * 4) * 0.25;
    values[y * width + x] = (octaveOne + octaveTwo + octaveThree) / 1.75;
  }
}

function ringToPath(ring) {
  const points = ring.slice(0, -1);
  let previousX = 0;
  let previousY = 0;
  return points.map(([x, y], index) => {
    const command = index === 0
      ? `M${x.toFixed(1)} ${y.toFixed(1)}`
      : `l${(x - previousX).toFixed(1)} ${(y - previousY).toFixed(1)}`;
    previousX = x;
    previousY = y;
    return command;
  }).join("") + "Z";
}

function featureToPath(feature) {
  return feature.coordinates
    .flatMap((polygon) => polygon.map(ringToPath))
    .join("");
}

const generated = contours()
  .size([width, height])
  .thresholds(thresholds)(values)
  .map((feature, index) => ({
    d: featureToPath(feature),
    accent: index === 7 || index === 8,
  }));

const source = [
  `export const contourViewBox = "0 0 ${width} ${height}";`,
  "export const contourPaths = [",
  ...generated.map(({ d, accent }, index) => `  { d: ${JSON.stringify(d)}, accent: ${accent}, mobileHidden: ${index % 2 === 1} },`),
  "] as const;",
  "",
].join("\n");

await mkdir(dirname(outputPath), { recursive: true });
await writeFile(outputPath, source, "utf8");
console.log(`Generated ${generated.length} contour paths at ${outputPath}`);
