import { ContactPage, type ContactChannels } from "@/service/contact-page";
import { ProductsPage } from "@/service/showcase-tools";
import { SolutionsPage } from "@/service/solutions-page";
import { CompanyFrame } from "@/service/company-frame";
import { useWords } from "@/service/i18n";

type Props = { standardAvailable: boolean } & (
    | { section: "contact"; channels: ContactChannels }
    | { section: "services" | "products"; channels: null }
);

export default function Company(props: Props) {
    const { locale } = useWords();
    return (
        <CompanyFrame
            section={props.section}
            standardAvailable={props.standardAvailable}
        >
            {props.section === "services" ? (
                <SolutionsPage locale={locale} />
            ) : props.section === "products" ? (
                <ProductsPage locale={locale} />
            ) : (
                <ContactPage locale={locale} channels={props.channels ?? {}} />
            )}
        </CompanyFrame>
    );
}
