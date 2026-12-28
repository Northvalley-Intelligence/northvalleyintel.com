import { howWeWork } from "@/lib/site";

/**
 * The drawing of how a project runs. Small screens get a taller one so that the
 * words in it stay readable. Sources: docs/pictures/.
 */
export function HowWeWorkPicture({ priority }: { priority?: boolean }) {
  return (
    <picture>
      <source
        media="(max-width: 639px)"
        srcSet={howWeWork.image.smallSrc}
        width={780}
        height={1100}
      />
      <img
        src={howWeWork.image.src}
        alt={howWeWork.image.alt}
        width={1536}
        height={1024}
        fetchPriority={priority ? "high" : "auto"}
        loading={priority ? "eager" : "lazy"}
        className="h-auto w-full object-contain lg:max-h-[420px]"
      />
    </picture>
  );
}
