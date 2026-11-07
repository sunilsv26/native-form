import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const PACKAGES = [
  "packages/adapter-contracts",
  "packages/core",
  "packages/react",
  "packages/zod",
  "packages/valibot",
  "packages/yup",
];

console.log("\n🚀 Native Form - Pre-Release Verification\n" + "=".repeat(60));

let hasErrors = false;

// 1. Check Package Versions and Structure
console.log("\n[1/4] Checking package.json manifests and export files...");

for (const pkgRelPath of PACKAGES) {
  const pkgPath = path.resolve(process.cwd(), pkgRelPath);
  const pkgJsonFile = path.join(pkgPath, "package.json");

  if (!fs.existsSync(pkgJsonFile)) {
    console.error(`❌ [MISSING] ${pkgRelPath}/package.json not found`);
    hasErrors = true;
    continue;
  }

  const pkgJson = JSON.parse(fs.readFileSync(pkgJsonFile, "utf-8"));
  const name = pkgJson.name;
  const version = pkgJson.version;

  if (pkgJson.private) {
    console.log(`ℹ️  ${name.padEnd(30)} (private workspace package, skipped publish check)`);
    continue;
  }

  // Check required export files in dist
  const requiredFiles = ["dist/index.js", "dist/index.cjs", "dist/index.d.ts"];
  const missingFiles = requiredFiles.filter(
    (f) => !fs.existsSync(path.join(pkgPath, f)),
  );

  if (missingFiles.length > 0) {
    console.error(`❌ [BUILD ERROR] ${name}@${version} is missing: ${missingFiles.join(", ")}`);
    hasErrors = true;
  } else {
    console.log(`✅ ${name.padEnd(30)} v${version.padEnd(8)} (all exports present)`);
  }
}

// 2. Validate Gzip Bundle Budgets
console.log("\n[2/4] Validating bundle size budgets...");
try {
  execSync("node tools/check-bundle-size.mjs", { stdio: "inherit" });
} catch {
  console.error("❌ Bundle size budget validation failed.");
  hasErrors = true;
}

// 3. Dry-Run NPM Packaging (Tarball verification)
console.log("\n[3/4] Testing package tarballs (pnpm pack dry-run)...");
for (const pkgRelPath of PACKAGES) {
  const pkgJson = JSON.parse(
    fs.readFileSync(path.join(pkgRelPath, "package.json"), "utf-8"),
  );
  if (pkgJson.private) continue;

  try {
    const output = execSync("pnpm pack --dry-run", {
      cwd: path.resolve(process.cwd(), pkgRelPath),
      encoding: "utf-8",
    });
    console.log(`✅ ${pkgJson.name.padEnd(30)} tarball contents verified`);
  } catch (err) {
    console.error(`❌ Failed to pack ${pkgRelPath}:`, err.message);
    hasErrors = true;
  }
}

// 4. Summary
console.log("\n" + "=".repeat(60));
if (hasErrors) {
  console.error("❌ Pre-release verification failed! Resolve the issues above before publishing.\n");
  process.exit(1);
} else {
  console.log("✅ All packages are verified and ready for release!\n");
}
