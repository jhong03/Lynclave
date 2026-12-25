// The four public pages use ordinary links and browser-local language preferences.
import { useSyncExternalStore } from "react";
export const Link = "a";
export function Head({ title, children }) {
    return (
        <>
            <title>{title}</title>
            {children}
        </>
    );
}
const labels = {
    en: ["Language", "Theme", "Light", "Dark", "System"],
    ms: ["Bahasa", "Tema", "Cerah", "Gelap", "Sistem"],
    "zh-Hans": ["语言", "主题", "浅色", "深色", "跟随系统"],
};
const event = "lynclave:language";
function subscribe(fn) {
    window.addEventListener(event, fn);
    return () => window.removeEventListener(event, fn);
}
function snapshot() {
    const value = localStorage.getItem("lynclave.locale");
    return Object.hasOwn(labels, value) ? value : "en";
}
export function usePage() {
    const locale = useSyncExternalStore(subscribe, snapshot);
    const [language, theme, light, dark, system] = labels[locale];
    return {
        props: {
            locale,
            name: "Lynclave",
            words: { language, theme, light, dark, system },
        },
    };
}
export const router = {
    post(path, { locale }) {
        if (path !== "/preferences" || !Object.hasOwn(labels, locale))
            throw Error("Unsupported public action");
        localStorage.setItem("lynclave.locale", locale);
        window.dispatchEvent(new Event(event));
    },
};
