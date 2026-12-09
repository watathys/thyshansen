import type { Metadata } from "next";
import { site } from "@/content/site";
import { CreativesShowcase } from "@/components/creatives/creatives-showcase";

export const metadata: Metadata = {
  title: "Gallery",
  description: `Photos and videos from ${site.name}.`,
};

export default function GalleryPage() {
  return (
    <div className="theme-creatives">
      <CreativesShowcase
        eyebrow={site.heroCreatives.eyebrow}
        description={site.heroCreatives.description}
      />
    </div>
  );
}
