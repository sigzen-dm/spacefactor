"use client";

import { useState } from "react";

/**
 * A YouTube video that loads only after the visitor presses play, so no data goes to YouTube before that.
 * `vertical` is for YouTube Shorts (9:16).
 */
export function VideoEmbed({ id, title, vertical = false }: { id: string; title: string; vertical?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <div className={`vid${vertical ? " vert" : ""}`}>
      {on ? (
        <iframe
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1`}
          title={title}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <button type="button" className="vid-play" onClick={() => setOn(true)} aria-label={`Play video: ${title}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/logo.png" alt="" width={72} height={72} />
          <span className="vid-btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
          <span className="vid-cap">{title}</span>
        </button>
      )}
    </div>
  );
}
