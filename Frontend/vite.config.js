import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import tailwindcss from "@tailwindcss/vite";
import path from "path";
import { fileURLToPath } from "url";
import { VitePWA } from "vite-plugin-pwa";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [
    tailwindcss(),
    react(),
    VitePWA({
      registerType: "autoUpdate",

      strategies: "injectManifest",

      srcDir: "src",
      filename: "sw.js",

      injectManifest: {
        globPatterns: ["**/*.{js,css,html,png,svg,ico}"],
      },

      manifest: {
        name: "Smart-Q Hospital Queue",
        short_name: "SmartQ",
        description: "Hospital Queue Management System",
        theme_color: "#000000",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        id: "/",

        icons: [
          {
            src: "/SmartQ-192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/SmartQ-512.png",
            sizes: "512x512",
            type: "image/png",
          }
        ]
      }
    })
  ],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          "react-vendor": ["react", "react-dom", "react-router-dom", "react-redux", "@reduxjs/toolkit"],
          motion: ["framer-motion"],
          charts: ["recharts"],
        },
      },
    },
  },
});