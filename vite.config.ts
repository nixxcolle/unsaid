import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig({
  plugins: [
    react(),
    tailwind(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: {
        name: "Unsaid",
        short_name: "Unsaid",
        display: "standalone",
        start_url: "/",
        theme_color: "#fff9f5",
        background_color: "#fff9f5",
        icons: [192, 512].map((n) => ({
          src: "/" + n + ".png",
          sizes: n + "x" + n,
          type: "image/png",
        })),
      },
      workbox: {
        globPatterns: ["**/*.{html,js,css,png,webp,woff2,wav}"],
        navigateFallback: "index.html",
      },
    }),
  ],
});
