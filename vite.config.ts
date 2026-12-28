import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { VitePWA } from "vite-plugin-pwa";
export default defineConfig(({ mode }) => {
  const base = mode === "pages" ? "/unsaid/" : "/";
  return {
    base,
    plugins: [
      react(),
      tailwind(),
      VitePWA({
        registerType: "autoUpdate",
        injectRegister: "inline",
        scope: base,
        manifest: {
          name: "Unsaid",
          short_name: "Unsaid",
          display: "standalone",
          start_url: base,
          scope: base,
          theme_color: "#fff9f5",
          background_color: "#fff9f5",
          icons: [192, 512].map((n) => ({
            src: base + n + ".png",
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
  };
});
