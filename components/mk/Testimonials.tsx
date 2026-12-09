"use client";

import { useState } from "react";

export interface TestimonialVideo {
  id: string;
  title: string;
}

/**
 * Client testimonial videos from YouTube: one wide player and a list beside it. Nothing is requested from YouTube until the visitor
 * presses play, so no data goes there before that. Picking another item in the list plays it in the player.
 */
export function Testimonials({ videos }: { videos: TestimonialVideo[] }) {
  const [sel, setSel] = useState(0);
  const [playing, setPlaying] = useState(false);
  const cur = videos[sel];
  if (!cur) return null;
  return (
    <div className="tm">
      <div className="vid">
        {playing ? (
          <iframe
            key={cur.id}
            src={`https://www.youtube-nocookie.com/embed/${cur.id}?autoplay=1&rel=0&playsinline=1`}
            title={cur.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" className="vid-play" onClick={() => setPlaying(true)} aria-label={`Play video: ${cur.title}`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/images/logo.png" alt="" width={72} height={72} />
            <span className="vid-btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
            <span className="vid-cap">{cur.title}</span>
          </button>
        )}
      </div>
      <ul className="tm-list" aria-label="Client testimonials">
        {videos.map((v, i) => (
          <li key={v.id}>
            <button
              type="button"
              className={`tm-item${i === sel ? " on" : ""}`}
              aria-current={i === sel}
              onClick={() => {
                setSel(i);
                setPlaying(true);
              }}
            >
              <span className="tm-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="tm-t">{v.title}<small>Client testimonial</small></span>
              <span className="tm-go" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
