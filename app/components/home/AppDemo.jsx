"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";

const watchTheme = (notify) => {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
};
const readTheme = () => document.documentElement.dataset.theme;

/**
 * A recording of the app over its own first frame. The still shows until the video can
 * play, and stays if it never does. `clock` keeps the position across themes and the lightbox.
 */
export default function AppDemo({ name, alt, playing, near = false, clock }) {
  const video = useRef(null);
  const theme = useSyncExternalStore(watchTheme, readTheme, () => null);
  const started = useRef(false);
  if (playing || near) started.current = true;

  useEffect(() => {
    const el = video.current;
    if (!el) return undefined;
    if (!playing) {
      if (!el.paused) {
        clock.current = el.currentTime;
        el.pause();
      }
      return undefined;
    }
    // The card and the lightbox take turns, so pick up where the other one stopped
    if (el.readyState && Math.abs(el.currentTime - clock.current) > 0.3) {
      el.currentTime = clock.current;
    }
    // Low Power Mode refuses to start video by itself, so try again on the first tap
    const retry = () => el.play().catch(() => {});
    el.play().catch((error) => {
      if (error.name === "NotAllowedError") window.addEventListener("click", retry, { once: true });
    });
    return () => window.removeEventListener("click", retry);
  }, [playing, theme, clock]);

  return (
    <span className="app-demo">
      {["light", "dark"].map((version) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          key={version}
          src={`/home/${name}-${version}.webp`}
          alt={alt}
          width={1920}
          height={1200}
          loading="lazy"
          className={version === "light" ? "dark:hidden" : "hidden dark:block"}
        />
      ))}
      {started.current && theme && (
        <video
          key={theme}
          ref={video}
          src={`/home/${name}-${theme}.mp4`}
          muted
          loop
          playsInline
          preload="auto"
          disablePictureInPicture
          aria-hidden="true"
          tabIndex={-1}
          onLoadedMetadata={(event) => {
            if (clock.current) event.currentTarget.currentTime = clock.current;
          }}
          onTimeUpdate={(event) => {
            if (!event.currentTarget.paused) clock.current = event.currentTarget.currentTime;
          }}
        />
      )}
    </span>
  );
}
