import type { ComponentProps } from "react";
import LandingExperience from "@/service/landing-experience";
export default function Welcome(
    props: ComponentProps<typeof LandingExperience>,
) {
    return <LandingExperience {...props} />;
}
