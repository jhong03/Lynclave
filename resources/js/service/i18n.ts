import { usePage } from "@inertiajs/react";

export type Locale = "en" | "ms" | "zh-Hans";
export const languages: Record<Locale, string> = {
    en: "English",
    ms: "Bahasa Malaysia",
    "zh-Hans": "简体中文",
};
export type Translate = (key: string) => string;

export function useWords() {
    const { locale, name, notice, words } = usePage<{
        locale: Locale;
        name: string;
        notice: string | null;
        words: Record<string, string>;
    }>().props;
    const t: Translate = (key) => words?.[key] ?? key;
    return { locale, t, name, notice };
}
