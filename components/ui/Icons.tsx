import type { ReactElement } from "react";

const svg = (children: ReactElement | ReactElement[], viewBox = "0 0 24 24") => (
  <svg viewBox={viewBox} aria-hidden="true">
    {children}
  </svg>
);

export const Pin = () => svg(<><path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z" /><circle cx="12" cy="10" r="2.4" /></>);
export const Flat = () => svg(<path d="M4 20V6l8-3 8 3v14M9 20v-5h6v5M8 9h2M14 9h2M8 12h2M14 12h2" />);
export const Villa = () => svg(<path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" />);
export const Clock = () => svg(<><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></>);
export const Tag = () => svg(<><path d="M3 12V4h8l10 10-8 8L3 12z" /><circle cx="7.5" cy="8.5" r="1.4" /></>);
export const Arrow = () => svg(<path d="M5 12h14M13 6l6 6-6 6" />);
export const Chevron = () => svg(<path d="M6 9l6 6 6-6" />);
export const Check = () => svg(<path d="M5 12l4 4 10-10" />);
export const Phone = () => svg(<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />);
export const Chat = () => svg(<path d="M4 20l1.3-4.2A8 8 0 1 1 8.4 18.8L4 20z" />);

/** Skyline outline used for photo placeholders and blog covers. */
export const Skyline = () =>
  svg(<path d="M2 88V52h24v36M26 88V24h30v64M56 88V40h22v48M78 88V8h36v80M114 88V34h26v80M140 88V56h30v32M170 88V46h26v42M0 88h200" />, "0 0 200 90");

export const SERVICE_ICONS: Record<string, ReactElement> = {
  buy: <path pathLength={1} d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" />,
  lease: (
    <>
      <circle pathLength={1} cx="8" cy="12" r="4" />
      <path pathLength={1} d="M12 12h9M18 12v4M21 12v3" />
    </>
  ),
  invest: <path pathLength={1} d="M3 17l6-6 4 4 8-8M15 7h6v6" />,
  proj: <path pathLength={1} d="M12 3l9 5-9 5-9-5 9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />,
  manage: <path pathLength={1} d="M4 20V6l8-3 8 3v14M9 20v-5h6v5M8 9h2M14 9h2M8 12h2M14 12h2" />,
  interior: <path pathLength={1} d="M12 3l5 7H7l5-7zM12 10v10M8 20h8" />,
};
