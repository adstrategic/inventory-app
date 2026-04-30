import fs from "fs";
import path from "path";

/**
 * Resolve static asset path for both tsx (src) and build (dist) executions.
 */
export function resolveAssetPath(fileName: string): string {
  const candidates = [
    path.resolve(process.cwd(), "src/assets", fileName),
    // path.resolve(process.cwd(), "dist/assets", fileName),
    // path.resolve(process.cwd(), "assets", fileName),
  ];

  const found = candidates.find((assetPath) => fs.existsSync(assetPath));
  if (!found) {
    throw new Error(
      `Asset not found: ${fileName}. Checked: ${candidates.join(", ")}`,
    );
  }

  return found;
}
