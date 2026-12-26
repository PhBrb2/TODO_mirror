// Bundles the pure game logic (docs/game-*.js) into a single IIFE that the
// Android plugin evaluates with Rhino to recompute the widget ranking while
// the app is closed. Regenerate with: npm run build:game-bundle
// (also runs as part of `npm run cap:sync`, so CI builds always bundle fresh).
import { build } from "esbuild";
import ts from "typescript";
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const out = "plugins/todo-assistant/android/src/main/assets/game-bundle.js";
mkdirSync(dirname(out), { recursive: true });

// Haptics etc. do nothing outside the WebView, so leave native-bridge.js and the
// Capacitor plugins it pulls in out of the bundle.
const stubNativeBridge = {
  name: "stub-native-bridge",
  setup(b) {
    b.onLoad({ filter: /[\\/]docs[\\/]native-bridge\.js$/ }, () => ({
      contents: "export function hapticImpact() {}\nexport function hapticNotification() {}\n",
    }));
  },
};

const result = await build({
  entryPoints: ["docs/game.js"],
  bundle: true,
  format: "iife",
  globalName: "GameBundle",
  plugins: [stubNativeBridge],
  target: "esnext", // lowered below
  write: false,
  logLevel: "info",
});

// Rhino 1.7.14 can not parse all of ES2015 (default parameters, among others),
// and a single syntax error breaks the whole bundle. esbuild can not lower to
// ES5, so TypeScript does.
const { outputText } = ts.transpileModule(result.outputFiles[0].text, {
  compilerOptions: { target: ts.ScriptTarget.ES5, downlevelIteration: true, allowJs: true },
});
writeFileSync(out, outputText);
console.log("wrote", out);
