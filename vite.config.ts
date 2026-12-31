import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
// Makes the wording, images and links in src/ editable from the admin panel
import { createRequire } from "module";
const { cmsContent } = createRequire(import.meta.url)("./cms/transform.cjs");

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [cmsContent(), react()].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
