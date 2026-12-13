import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const constantsPath = path.join(root, "docs", "game-constants.js");
const constants = await readFile(constantsPath, "utf8");
const match = constants.match(/const VERSION = "([^"]+)"/);
if (!match) throw new Error(`VERSION not found in ${constantsPath}`);

const [major, minor, patch] = match[1].split(".").map(Number);
if (![major, minor, patch].every(Number.isFinite)) {
  throw new Error(`Invalid VERSION "${match[1]}"`);
}
const versionName = match[1];
const versionCode = major * 10000 + minor * 100 + patch;

const gradlePropsPath = path.join(root, "android", "gradle.properties");
const gradleProps = await readFile(gradlePropsPath, "utf8");
const kspProp = "android.disallowKotlinSourceSets=false";
if (!gradleProps.includes(kspProp)) {
  await writeFile(gradlePropsPath, gradleProps.replace(/\n*$/, "\n") + kspProp + "\n");
}

const gradlePath = path.join(root, "android", "app", "build.gradle");
const gradle = await readFile(gradlePath, "utf8");
let updated = gradle
  .replace(/versionName\s+"[^"]*"/, `versionName "${versionName}"`)
  .replace(/versionCode\s+\d+/, `versionCode ${versionCode}`);
if (!/versionName\s+"/.test(gradle) || !/versionCode\s+\d+/.test(gradle)) {
  throw new Error(`versionName/versionCode not found in ${gradlePath}`);
}

// CI signing: the Android workflow materializes the shared keystore into
// android/app/ci-signing.jks and exports TODO_KEYSTORE_* env vars. android/ is
// generated (gitignored), so the signingConfig cannot be committed directly -
// inject it into the generated build.gradle here, so every CI APK is signed
// with the same key and installs as an in-place update over previous builds.
if (process.env.TODO_KEYSTORE_PATH && !updated.includes("signingConfigs.ci")) {
  updated += `
// Injected by scripts/set-android-version.mjs: shared CI keystore from secrets.
android {
    signingConfigs {
        ci {
            storeFile file(System.getenv("TODO_KEYSTORE_PATH"))
            storePassword System.getenv("TODO_KEYSTORE_PASSWORD")
            keyAlias System.getenv("TODO_KEY_ALIAS") ?: "todo"
            keyPassword System.getenv("TODO_KEY_PASSWORD") ?: System.getenv("TODO_KEYSTORE_PASSWORD")
        }
    }
    buildTypes {
        debug {
            signingConfig signingConfigs.ci
        }
    }
}
`;
  console.log("CI signingConfig injected from TODO_KEYSTORE_* env");
}
await writeFile(gradlePath, updated);

console.log(`Android versionName=${versionName} versionCode=${versionCode}, gradle.properties patched`);
