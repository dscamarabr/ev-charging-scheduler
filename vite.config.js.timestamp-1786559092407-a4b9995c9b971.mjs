// vite.config.js
import { defineConfig } from "file:///sessions/cool-nice-allen/mnt/Ponto%20de%20Carregamento/ev-charging-scheduler/node_modules/vite/dist/node/index.js";
import react from "file:///sessions/cool-nice-allen/mnt/Ponto%20de%20Carregamento/ev-charging-scheduler/node_modules/@vitejs/plugin-react/dist/index.js";
import { VitePWA } from "file:///sessions/cool-nice-allen/mnt/Ponto%20de%20Carregamento/ev-charging-scheduler/node_modules/vite-plugin-pwa/dist/index.js";
var vite_config_default = defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      manifest: false,
      // usamos public/manifest.json próprio (ver arquivo)
      // "injectManifest" em vez do "generateSW" padrão: precisamos de um
      // service worker próprio (src/sw.js) pra reagir a eventos `push` e
      // `notificationclick` (RF-23, RF-24) — o modo automático gera o SW
      // inteiro sozinho e não deixa espaço pra código customizado.
      strategies: "injectManifest",
      srcDir: "src",
      filename: "sw.js",
      injectManifest: {
        globPatterns: ["**/*.{js,css,html,ico,png,svg}"]
      },
      devOptions: {
        enabled: true,
        // permite testar o service worker em `vite dev`
        type: "module"
      }
    })
  ],
  server: {
    port: 5173
  }
});
export {
  vite_config_default as default
};
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsidml0ZS5jb25maWcuanMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbImNvbnN0IF9fdml0ZV9pbmplY3RlZF9vcmlnaW5hbF9kaXJuYW1lID0gXCIvc2Vzc2lvbnMvY29vbC1uaWNlLWFsbGVuL21udC9Qb250byBkZSBDYXJyZWdhbWVudG8vZXYtY2hhcmdpbmctc2NoZWR1bGVyXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ZpbGVuYW1lID0gXCIvc2Vzc2lvbnMvY29vbC1uaWNlLWFsbGVuL21udC9Qb250byBkZSBDYXJyZWdhbWVudG8vZXYtY2hhcmdpbmctc2NoZWR1bGVyL3ZpdGUuY29uZmlnLmpzXCI7Y29uc3QgX192aXRlX2luamVjdGVkX29yaWdpbmFsX2ltcG9ydF9tZXRhX3VybCA9IFwiZmlsZTovLy9zZXNzaW9ucy9jb29sLW5pY2UtYWxsZW4vbW50L1BvbnRvJTIwZGUlMjBDYXJyZWdhbWVudG8vZXYtY2hhcmdpbmctc2NoZWR1bGVyL3ZpdGUuY29uZmlnLmpzXCI7aW1wb3J0IHsgZGVmaW5lQ29uZmlnIH0gZnJvbSBcInZpdGVcIjtcbmltcG9ydCByZWFjdCBmcm9tIFwiQHZpdGVqcy9wbHVnaW4tcmVhY3RcIjtcbmltcG9ydCB7IFZpdGVQV0EgfSBmcm9tIFwidml0ZS1wbHVnaW4tcHdhXCI7XG5cbi8vIFJORi0wMTogZW50cmVnYSBjb21vIFBXQSBpbnN0YWxcdTAwRTF2ZWwsIGNvbSBzZXJ2aWNlIHdvcmtlciBwYXJhIGNhY2hlXG4vLyBiXHUwMEUxc2ljbyBlIHJlY2ViaW1lbnRvIGRlIG5vdGlmaWNhXHUwMEU3XHUwMEY1ZXMgcHVzaC5cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyh7XG4gIHBsdWdpbnM6IFtcbiAgICByZWFjdCgpLFxuICAgIFZpdGVQV0Eoe1xuICAgICAgcmVnaXN0ZXJUeXBlOiBcImF1dG9VcGRhdGVcIixcbiAgICAgIG1hbmlmZXN0OiBmYWxzZSwgLy8gdXNhbW9zIHB1YmxpYy9tYW5pZmVzdC5qc29uIHByXHUwMEYzcHJpbyAodmVyIGFycXVpdm8pXG4gICAgICAvLyBcImluamVjdE1hbmlmZXN0XCIgZW0gdmV6IGRvIFwiZ2VuZXJhdGVTV1wiIHBhZHJcdTAwRTNvOiBwcmVjaXNhbW9zIGRlIHVtXG4gICAgICAvLyBzZXJ2aWNlIHdvcmtlciBwclx1MDBGM3ByaW8gKHNyYy9zdy5qcykgcHJhIHJlYWdpciBhIGV2ZW50b3MgYHB1c2hgIGVcbiAgICAgIC8vIGBub3RpZmljYXRpb25jbGlja2AgKFJGLTIzLCBSRi0yNCkgXHUyMDE0IG8gbW9kbyBhdXRvbVx1MDBFMXRpY28gZ2VyYSBvIFNXXG4gICAgICAvLyBpbnRlaXJvIHNvemluaG8gZSBuXHUwMEUzbyBkZWl4YSBlc3BhXHUwMEU3byBwcmEgY1x1MDBGM2RpZ28gY3VzdG9taXphZG8uXG4gICAgICBzdHJhdGVnaWVzOiBcImluamVjdE1hbmlmZXN0XCIsXG4gICAgICBzcmNEaXI6IFwic3JjXCIsXG4gICAgICBmaWxlbmFtZTogXCJzdy5qc1wiLFxuICAgICAgaW5qZWN0TWFuaWZlc3Q6IHtcbiAgICAgICAgZ2xvYlBhdHRlcm5zOiBbXCIqKi8qLntqcyxjc3MsaHRtbCxpY28scG5nLHN2Z31cIl0sXG4gICAgICB9LFxuICAgICAgZGV2T3B0aW9uczoge1xuICAgICAgICBlbmFibGVkOiB0cnVlLCAvLyBwZXJtaXRlIHRlc3RhciBvIHNlcnZpY2Ugd29ya2VyIGVtIGB2aXRlIGRldmBcbiAgICAgICAgdHlwZTogXCJtb2R1bGVcIixcbiAgICAgIH0sXG4gICAgfSksXG4gIF0sXG4gIHNlcnZlcjoge1xuICAgIHBvcnQ6IDUxNzMsXG4gIH0sXG59KTtcbiJdLAogICJtYXBwaW5ncyI6ICI7QUFBaVosU0FBUyxvQkFBb0I7QUFDOWEsT0FBTyxXQUFXO0FBQ2xCLFNBQVMsZUFBZTtBQUl4QixJQUFPLHNCQUFRLGFBQWE7QUFBQSxFQUMxQixTQUFTO0FBQUEsSUFDUCxNQUFNO0FBQUEsSUFDTixRQUFRO0FBQUEsTUFDTixjQUFjO0FBQUEsTUFDZCxVQUFVO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBLE1BS1YsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsZ0JBQWdCO0FBQUEsUUFDZCxjQUFjLENBQUMsZ0NBQWdDO0FBQUEsTUFDakQ7QUFBQSxNQUNBLFlBQVk7QUFBQSxRQUNWLFNBQVM7QUFBQTtBQUFBLFFBQ1QsTUFBTTtBQUFBLE1BQ1I7QUFBQSxJQUNGLENBQUM7QUFBQSxFQUNIO0FBQUEsRUFDQSxRQUFRO0FBQUEsSUFDTixNQUFNO0FBQUEsRUFDUjtBQUNGLENBQUM7IiwKICAibmFtZXMiOiBbXQp9Cg==
