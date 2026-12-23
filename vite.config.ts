import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ command, isPreview }) => ({
  plugins: [react(), {
    name: "tracker-offline",
    apply: "build",
    enforce: "post",
    generateBundle(_, bundle) {
      const assets = [...Object.keys(bundle).filter(file => /\.(js|css|html)$/.test(file)),
        "monsters.json", "manifest.webmanifest", "die-192.png", "die-512.png"];
      this.emitFile({ type:"asset",fileName:"precache.js",
        source:"self.build="+JSON.stringify({ version:Date.now(),assets })+";" });
    },
  }],
  base: command === "build" || isPreview ? "/initiative-tracker/" : "/",
}));
