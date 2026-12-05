type Size = "cover" | "picker" | "hud";

type Props = {
  size: Size;
};

export function Logo({ size }: Props) {
  return (
    // The wordmark is the accessible name of the heading that wraps it.
    // eslint-disable-next-line @next/next/no-img-element
    <img className={`brand-logo brand-logo-${size}`} src="/logo.webp" width={900} height={340} alt="Finding Us" />
  );
}
