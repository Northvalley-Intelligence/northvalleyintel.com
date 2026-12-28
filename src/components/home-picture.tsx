import { homePicture } from "@/lib/site";

/**
 * The homepage drawing: a request, the founder and the agents. Small screens get
 * a square one so that the words stay readable. Sources: docs/pictures/.
 */
export function HomePicture() {
  return (
    <picture>
      <source
        media="(max-width: 639px)"
        srcSet={homePicture.smallSrc}
        width={780}
        height={780}
      />
      <img
        src={homePicture.src}
        alt={homePicture.alt}
        width={1200}
        height={900}
        fetchPriority="high"
        loading="eager"
        className="h-auto w-full rounded-xl"
      />
    </picture>
  );
}
