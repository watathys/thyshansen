import { CreativesShowcase } from "@/components/creatives/creatives-showcase";
import type { HeroSlideData } from "@/components/projects/hero-slide";

/**
 * Editorial body rendered below the shared-element hero when opening the
 * "Creatives" card overlay on desktop. The same showcase renders on
 * `/gallery`, so both entry points stay identical.
 */
export function CreativesOverlayBody({ slide }: { slide: HeroSlideData }) {
  return (
    <div className="bg-background text-foreground">
      <CreativesShowcase
        eyebrow={slide.eyebrow}
        description={slide.description}
        accent={slide.accent}
      />
    </div>
  );
}
