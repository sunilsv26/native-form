import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";

const BUDGETS = [
  {
    name: "@native-form/core",
    file: "packages/core/dist/index.js",
    maxGzipBytes: 18 * 1024, // 18 KB
  },
  {
    name: "@native-form/react",
    file: "packages/react/dist/index.js",
    maxGzipBytes: 8 * 1024, // 8 KB
  },
  {
    name: "@native-form/zod",
    file: "packages/zod/dist/index.js",
    maxGzipBytes: 800, // 800 B
  },
  {
    name: "@native-form/valibot",
    file: "packages/valibot/dist/index.js",
    maxGzipBytes: 800, // 800 B
  },
  {
    name: "@native-form/yup",
    file: "packages/yup/dist/index.js",
    maxGzipBytes: 800, // 800 B
  },
];

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(2)} KB`;
}

console.log("\n📦 Verifying Bundle Size Budgets (Gzip)\n" + "=".repeat(60));

let hasFailure = false;

for (const item of BUDGETS) {
  const filePath = path.resolve(process.cwd(), item.file);
  if (!fs.existsSync(filePath)) {
    console.error(`❌ [MISSING] ${item.name}: ${item.file} does not exist. Run 'pnpm build' first.`);
    hasFailure = true;
    continue;
  }

  const content = fs.readFileSync(filePath);
  const rawSize = content.length;
  const gzipSize = zlib.gzipSync(content, { level: 9 }).length;
  const limit = item.maxGzipBytes;

  const passed = gzipSize <= limit;
  const statusIcon = passed ? "✅ PASS" : "❌ FAIL";

  console.log(
    `${statusIcon} ${item.name.padEnd(22)} ` +
    `Gzip: ${formatBytes(gzipSize).padStart(9)} / Limit: ${formatBytes(limit).padStart(8)} ` +
    `(Raw: ${formatBytes(rawSize)})`
  );

  if (!passed) {
    hasFailure = true;
  }
}

console.log("=".repeat(60));

if (hasFailure) {
  console.error("\n❌ Bundle size budget exceeded! Check imports and tree-shaking.\n");
  process.exit(1);
} else {
  console.log("\n✅ All bundles are within size budgets.\n");
}
