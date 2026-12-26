import { build } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
import { resolve } from "node:path";
import { cpSync, unlinkSync, readFileSync, writeFileSync } from "node:fs";
const read = (file) => readFileSync(file, "utf8");
const dir = "dist";
await build({
    configFile: false,
    publicDir: false,
    envDir: false,
    plugins: [react(), tailwind()],
    resolve: {
        alias: {
            "@": resolve("resources/js"),
            "@inertiajs/react": resolve("cloudflare/navigation.jsx"),
        },
    },
    build: {
        outDir: dir,
        emptyOutDir: true,
        rollupOptions: { input: resolve("cloudflare/index.html") },
    },
});
for (const path of ["brand", "media/showcase", "robots.txt", "favicon.ico"])
    cpSync("public/" + path, dir + "/" + path, { recursive: true });
const template = read(dir + "/cloudflare/index.html");
unlinkSync(dir + "/cloudflare/index.html");
const blade = read("resources/views/partials/brand-intro.blade.php");
const intro = blade
    .slice(blade.indexOf('<div id="lynclave-intro"'), blade.indexOf("@if"))
    .replace(/{{.*?}}/, " lynclave-intro-header");
if (!intro.includes("lynclave-intro-header"))
    throw Error("Check the intro markup");
const animation =
    "<script>(()=>{" +
    read("resources/js/header-motion.js") +
    "\n" +
    read("resources/js/intro-home.js") +
    "})();</script>";
for (const page of ["index", "services", "products", "education", "contact"]) {
    writeFileSync(
        dir + "/" + page + ".html",
        template.replace("<!--intro-->", () =>
            page === "index" ? intro + animation : "",
        ),
    );
}
