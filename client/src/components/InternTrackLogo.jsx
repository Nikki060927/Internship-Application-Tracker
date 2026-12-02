import React from 'react';

/**
 * InternTrack custom logo: Trekking mountain trail with a climbing yellow
 * lightning-eared companion heading toward the summit flag.
 */
export default function InternTrackLogo({ size = 38, className = '' }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {/* Rounded Badge — Flat 2-D Solid Fill */}
      <rect width="48" height="48" rx="12" fill="#312E81" />

      {/* Back Peak */}
      <path d="M23 39L34 17L45 39H23Z" fill="#312E81" />

      {/* Main Trekking Mountain */}
      <path d="M3 39L21 11L39 39H3Z" fill="#1E293B" stroke="#94A3B8" strokeWidth="1.2" strokeLinejoin="round" />

      {/* Snow Cap */}
      <path d="M21 11L15.6 19.4L19 18L21 20.5L23.5 18L26.4 19.4L21 11Z" fill="#F8FAFC" />

      {/* Summit Trekking Flag */}
      <path d="M21 11V5.5" stroke="#F8FAFC" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M21 5.5L27.5 7.5L21 9.5V5.5Z" fill="#F97316" />

      {/* Winding Trekking Trail */}
      <path
        d="M8 38C12 34 15 33 17 29.5C18.8 26.2 17 23.5 20.5 19.5"
        stroke="#38BDF8"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />

      {/* Climbing Pikachu Silhouette & Details */}
      <g transform="translate(21, 19)">
        {/* Lightning Bolt Tail */}
        <path
          d="M5 13.5L9.5 11.5L8 9L12.5 6.8"
          stroke="#FACC15"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Small Backpack */}
        <rect x="2.8" y="8.2" width="4.2" height="5.2" rx="1.4" fill="#EF4444" />
        {/* Climbing Body & Legs */}
        <ellipse cx="1.2" cy="11.2" rx="4.2" ry="4.8" transform="rotate(-20 1.2 11.2)" fill="#FACC15" />
        <path d="M-1.5 14.5L-3.2 17" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
        <path d="M2.4 14.8L3.4 17.5" stroke="#FACC15" strokeWidth="2.2" strokeLinecap="round" />
        {/* Reaching Arm */}
        <path d="M-2.2 8.5L-5.2 5.4" stroke="#FACC15" strokeWidth="2" strokeLinecap="round" />
        {/* Head */}
        <circle cx="-0.4" cy="5.6" r="4.1" fill="#FACC15" />
        {/* Left & Right Pointed Ears with Dark Tips */}
        <path d="M-2.4 2.4L-5.2 -2.2L-0.8 1.5Z" fill="#FACC15" />
        <path d="M-4.3 -0.7L-5.2 -2.2L-3.1 -0.2Z" fill="#111827" />
        <path d="M1.4 2.1L3.6 -2.6L3.4 2.4Z" fill="#FACC15" />
        <path d="M2.8 -1L3.6 -2.6L3.5 -0.4Z" fill="#111827" />
        {/* Eye & Red Cheek */}
        <circle cx="-2" cy="5" r="0.8" fill="#111827" />
        <circle cx="0.2" cy="6.6" r="1.15" fill="#EF4444" />
      </g>
    </svg>
  );
}

