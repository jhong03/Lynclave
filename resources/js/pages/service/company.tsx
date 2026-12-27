import { EducationPage } from "@/service/education-page";
import { ContactPage, type ContactChannels } from "@/service/contact-page";
import { ProductsPage } from "@/service/showcase-tools";
import LandingExperience from "@/service/landing-experience";
import { CompanyFrame } from "@/service/company-frame";
import { useWords } from "@/service/i18n";

type Props = { standardAvailable: boolean } & (
    | { section: "contact"; channels: ContactChannels }
    | { section: "services" | "products" | "education"; channels: null }
);

export default function Company(props: Props) {
    const { locale } = useWords();
    if (props.section === "services")
        return (
            <LandingExperience
                solutions
                standardAvailable={props.standardAvailable}
                initialStory="service"
                initialProject="orrery"
                previewOrbit={false}
            />
        );
    return (
        <CompanyFrame
            section={props.section}
            standardAvailable={props.standardAvailable}
        >
            {props.section === "products" ? (
                <ProductsPage locale={locale} />
            ) : props.section === "education" ? (
                <EducationPage locale={locale} />
            ) : (
                <ContactPage locale={locale} channels={props.channels ?? {}} />
            )}
        </CompanyFrame>
    );
}
