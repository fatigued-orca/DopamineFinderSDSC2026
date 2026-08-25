// ── Shared icon set ──────────────────────────────────────────────────────────
// Icons used by more than one feature (e.g. Navbar and TrackShipmentPage)
// live here so they aren't duplicated per page.
export const iconBase = (size = 16) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "currentColor" as const,
  strokeWidth: "2" as const,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
});

export function MenuIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <line x1="3" y1="6" x2="21" y2="6" />
      <line x1="3" y1="12" x2="21" y2="12" />
      <line x1="3" y1="18" x2="21" y2="18" />
    </svg>
  );
}

export function CloseIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}

export function HomeIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

export function BoxIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 003 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
      <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
      <line x1="12" y1="22.08" x2="12" y2="12" />
    </svg>
  );
}

export function IdCardIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <circle cx="8" cy="12" r="2" />
      <line x1="13" y1="10" x2="18" y2="10" />
      <line x1="13" y1="14" x2="18" y2="14" />
    </svg>
  );
}

export function UsersIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 00-3-3.87" />
      <path d="16 3.13a4 4 0 010 7.75" />
    </svg>
  );
}

export function SunIcon({ color }: { color: string }) {
  return (
    <svg {...iconBase(16)} stroke={color}>
      <circle cx="12" cy="12" r="5" />
      <line x1="12" y1="1" x2="12" y2="3" />
      <line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
      <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" />
      <line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
      <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  );
}

export function MoonIcon({ color }: { color: string }) {
  return (
    <svg {...iconBase(16)} stroke={color}>
      <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
    </svg>
  );
}

export function HeartIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
    </svg>
  );
}

export function GridIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="14" y="14" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
    </svg>
  );
}

export function StarIcon({ color }: { color: string }) {
  return (
    <svg width="13" height="13" viewBox="0 0 24 24" fill={color}>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

export function TruckIcon({ color }: { color: string }) {
  return (
    <svg width="16" height="13" viewBox="0 0 24 19" fill="none">
      <rect x="1" y="4" width="15" height="12" rx="1.5" fill={color} />
      <path d="M16 7h4.5L23 12v5h-7V7z" fill={color} />
      <circle
        cx="5.5"
        cy="17"
        r="2.2"
        fill="transparent"
        stroke={color === "#FFFFFF" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)"}
        strokeWidth="1.2"
      />
      <circle
        cx="19.5"
        cy="17"
        r="2.2"
        fill="transparent"
        stroke={color === "#FFFFFF" ? "rgba(255,255,255,0.5)" : "rgba(0,0,0,0.3)"}
        strokeWidth="1.2"
      />
      <rect
        x="3"
        y="7"
        width="5"
        height="3.5"
        rx="0.8"
        fill={color === "#FFFFFF" ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.2)"}
      />
    </svg>
  );
}

export function TruckMiniIcon({ color }: { color: string }) {
  return (
    <svg
      width="15"
      height="11"
      viewBox="0 0 22 16"
      fill="none"
      stroke={color}
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <rect x="1" y="3" width="13" height="10" rx="1" />
      <path d="M14 6h4l3 4v4h-7V6z" />
      <circle cx="5" cy="14" r="2" />
      <circle cx="18" cy="14" r="2" />
    </svg>
  );
}
export function ClockIcon({ color, size = 20 }: { color: string; size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0 }}
    >
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

export function ZapIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
    </svg>
  );
}

export function SparklesIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M12 3l1.5 4.5L18 9l-4.5 1.5L12 15l-1.5-4.5L6 9l4.5-1.5L12 3z" />
      <path d="M4.5 15l.75 2.25L7.5 18l-2.25.75L4.5 21l-.75-2.25L1.5 18l2.25-.75L4.5 15z" />
      <path d="M19.5 1l.75 2.25L22.5 4l-2.25.75L19.5 7l-.75-2.25L16.5 4l2.25-.75L19.5 1z" />
    </svg>
  );
}

export function CheckCircleIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M22 11.08V12a10 10 0 11-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}

export function XCircleIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <circle cx="12" cy="12" r="10" />
      <line x1="15" y1="9" x2="9" y2="15" />
      <line x1="9" y1="9" x2="15" y2="15" />
    </svg>
  );
}
export function LocationIcon({ color }: { color: string }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, marginTop: 2 }}
    >
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0118 0z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  );
}

export function LinkIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71" />
      <path d="M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71" />
    </svg>
  );
}

// Placeholder icon for the gifting feature — swap for a final design later.
export function GiftIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <rect x="5" y="12" width="14" height="9" rx="1" />
      <line x1="12" y1="8" x2="12" y2="21" />
      <path d="M12 8C10.5 4.5 8.5 3.5 7 3.5A2.25 2.25 0 004.75 5.75 2.25 2.25 0 007 8h5z" />
      <path d="M12 8c1.5-3.5 3.5-4.5 5-4.5a2.25 2.25 0 012.25 2.25A2.25 2.25 0 0117 8h-5z" />
    </svg>
  );
}

export function FireIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <path d="M8.5 14.5A2.5 2.5 0 0011 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 11-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 002.5 2.5z" />
    </svg>
  );
}

export function EnvelopeIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color}>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <polyline points="3 7 12 13 21 7" />
    </svg>
  );
}

export function CartIcon({ color, size = 16 }: { color: string; size?: number }) {
  return (
    <svg {...iconBase(size)} stroke={color} style={{ flexShrink: 0 }}>
      <circle cx="9" cy="21" r="1" />
      <circle cx="20" cy="21" r="1" />
      <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 001.98-1.75L23 6H6" />
    </svg>
  );
}

export function JoystickIcon({ color, size = 16 }: { color: string; size?: number }) {
  const strokeWidth = size / 4;

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 48 48"
      height={size}
      width={size}
      stroke={color}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path id="Vector 40" d="M44.865 33.492c-0.415 -9.61 -1.708 -15.937 -2.725 -19.566 -0.694 -2.474 -2.84 -4.11 -5.398 -4.357C33.848 9.291 29.5 8.998 24 8.998c-5.5 0 -9.847 0.293 -12.74 0.571 -2.559 0.247 -4.705 1.883 -5.399 4.357 -1.017 3.629 -2.31 9.956 -2.725 19.566 -0.171 3.943 2.218 7.506 6.164 7.506 0.524 0 1.014 -0.017 1.473 -0.045 3.17 -0.201 5.383 -2.716 6.373 -5.734l0.04 -0.117c0.33 -1.006 1.052 -1.84 2.077 -2.1 1.05 -0.269 2.63 -0.537 4.737 -0.537 2.108 0 3.688 0.268 4.738 0.536 1.025 0.262 1.748 1.095 2.078 2.101l0.038 0.117c0.99 3.018 3.205 5.533 6.374 5.733 0.458 0.03 0.95 0.046 1.472 0.046 3.947 0 6.336 -3.563 6.165 -7.506Z" />
      <path id="Vector 693" d="M15 17v8" />
      <path id="Vector 694" d="m19 21 -8 0" />
      <path id="Vector 695" d="m33 24 0 1" />
      <path id="Vector 698" d="m30 21 -1 0" />
      <path id="Vector 697" d="M33 17v1" />
      <path id="Vector 699" d="m37 21 -1 0" />
    </svg>
  );
}
