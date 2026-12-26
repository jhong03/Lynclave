import { createRoot } from "react-dom/client";
import "@fontsource-variable/inter";
import "@fontsource-variable/space-grotesk";
import "../resources/css/app.css";
import "../resources/css/service.css";
import "../public/brand/lynclave.css";
import { initializeTheme } from "@/hooks/use-appearance";
import Welcome from "@/pages/welcome";
import Company from "@/pages/service/company";
import { storyIds } from "@/service/showcase-copy";
initializeTheme();
const query = new URLSearchParams(location.search);
const industry = query.get("industry");
const section = location.pathname.split("/")[1].replace(/\.html$/, "");
const channels = {
    email: import.meta.env.VITE_PUBLIC_EMAIL || "lynclavepg@gmail.com",
    whatsapp: import.meta.env.VITE_PUBLIC_WHATSAPP || "60164269621",
    meeting: import.meta.env.VITE_PUBLIC_MEETING_URL,
};
createRoot(document.getElementById("app")).render(
    section && section !== "index" ? (
        <Company
            section={section}
            standardAvailable={false}
            channels={channels}
        />
    ) : (
        <Welcome
            standardAvailable={false}
            initialStory={storyIds.includes(industry) ? industry : "service"}
            initialProject={
                query.get("project") === "omniscale" ? "omniscale" : "orrery"
            }
            previewOrbit={false}
        />
    ),
);
if (location.hash)
    requestAnimationFrame(() =>
        requestAnimationFrame(() =>
            document.getElementById(location.hash.slice(1))?.scrollIntoView(),
        ),
    );
