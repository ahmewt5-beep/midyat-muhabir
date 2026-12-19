import { getActiveAdBanner } from "@/lib/data";
import { AdBannerItem, AdPlacement } from "@/lib/mock-data";
import AdBannerClient from "./AdBannerClient";

interface AdBannerProps {
  placement: AdPlacement;
  className?: string;
  ad?: AdBannerItem | null;
}

export default async function AdBanner({
  placement,
  className = "",
  ad,
}: AdBannerProps) {
  const resolvedAd = ad !== undefined ? ad : await getActiveAdBanner(placement);
  if (!resolvedAd) return null;

  return <AdBannerClient ad={resolvedAd} placement={placement} className={className} />;
}
