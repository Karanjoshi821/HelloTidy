import type { VideoReview } from "@/config/video-reviews";

const length = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.round(seconds % 60)).padStart(2, "0")}`;

/**
 * Real customer clips under a guide: proof that the method works on a real
 * surface. Plain <video> with native controls and preload="none", so nothing
 * downloads until the reader presses play.
 */
export function GuideVideos({ heading, videos }: { heading: string; videos: VideoReview[] }) {
  if (!videos.length) return null;
  return (
    <section aria-labelledby="guide-videos">
      <h2 id="guide-videos">{heading}</h2>
      <p>Short clips that Hello Tidy customers shared with us, shown with their permission.</p>
      <div className="mb-6 grid max-w-xl grid-cols-2 gap-4 sm:gap-6">
        {videos.map((v) => (
          <figure key={v.id} className="m-0">
            <video
              controls
              playsInline
              preload="none"
              poster={v.poster}
              aria-label={`Customer video: ${v.title}`}
              className="aspect-[9/16] w-full rounded-2xl bg-ink object-cover"
            >
              <source src={v.src} type="video/mp4" />
              {v.captions && <track kind="captions" src={v.captions} srcLang="en" label="English" default />}
            </video>
            <figcaption className="mt-2 text-sm leading-snug">
              <span className="block font-semibold text-ink">&ldquo;{v.title}&rdquo;</span>
              <span className="text-muted">
                {v.name ?? "Hello Tidy customer"} · {length(v.duration)}
              </span>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
