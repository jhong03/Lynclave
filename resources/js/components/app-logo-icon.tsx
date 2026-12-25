export default function AppLogoIcon({
    className = "",
}: {
    className?: string;
}) {
    return (
        <img
            className={`lynclave-logo ${className}`}
            src="/brand/lynclave-lynx.webp"
            alt=""
            width={256}
            height={256}
        />
    );
}
