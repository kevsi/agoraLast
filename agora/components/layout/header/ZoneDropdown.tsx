"use client";

import React, { memo } from "react";
import Link from "next/link";
import type { ZoneItem } from "@/config/navigation";

interface ZoneDropdownProps {
  zone: ZoneItem;
  open: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}

// Composant optimisé avec React.memo pour éviter les re-rendus inutiles
const ZoneDropdown = memo(function ZoneDropdown({
  zone,
  open,
  onMouseEnter,
  onMouseLeave,
}: ZoneDropdownProps) {
  return (
    <div
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      role="menu"
      aria-hidden={!open}
      className={`
        absolute top-full left-1/2 -translate-x-1/2 w-[calc(100vw-2rem)] md:w-[680px] max-w-[680px]
        bg-gray-950 border ${zone.borderColor} rounded-2xl shadow-2xl shadow-black/60
        grid grid-cols-[1fr_220px] overflow-hidden z-50
        transition-all duration-200 ease-out
        ${
          open
            ? "opacity-100 translate-y-1 pointer-events-auto"
            : "opacity-0 translate-y-3 pointer-events-none"
        }
      `}
    >
      {/* Left — sub items */}
      <div className="p-4 flex flex-col gap-1">
        <p className="text-xs font-black tracking-[0.2em] uppercase text-gray-600 px-3 mb-2">
          {zone.emoji} Catégories
        </p>
        {zone.subItems.map((item) => (
          <Link
            key={item.label}
            href={item.href}
            scroll={true}
            className="flex items-start gap-3 px-3 py-2.5 rounded-xl hover:bg-white/5 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:bg-white/5 transition-colors group/item"
            role="menuitem"
          >
            <span className="text-xl mt-0.5 group-hover/item:scale-110 transition-transform" aria-hidden="true">
              {item.emoji}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-gray-100">{item.label}</span>
                {item.tag && (
                  <span className={`text-[10px] font-black tracking-widest uppercase px-2 py-0.5 rounded-full ${zone.accent} text-white`}>
                    {item.tag}
                  </span>
                )}
              </div>
              <p className="text-xs text-gray-500 mt-0.5 leading-relaxed">{item.description}</p>
            </div>
            <span className="text-gray-700 group-hover/item:text-gray-400 group-hover/item:translate-x-0.5 transition-all text-xs mt-1">
              →
            </span>
          </Link>
        ))}
      </div>

      {/* Right — featured */}
      <div className={`bg-gradient-to-b ${zone.featured.bg} p-5 flex flex-col justify-between border-l border-white/5`}>
        <div>
          <div className="text-4xl mb-3">{zone.featured.emoji}</div>
          <h4 className="text-sm font-black text-white mb-2 leading-tight">{zone.featured.title}</h4>
          <p className="text-xs text-gray-500 leading-relaxed">{zone.featured.description}</p>
        </div>
        <Link
          href={zone.featured.href}
          scroll={true}
          className={`mt-4 inline-flex items-center justify-center text-xs font-black tracking-wide px-4 py-2.5 rounded-xl ${zone.accent} text-white hover:opacity-90 transition-opacity`}
        >
          {zone.featured.cta}
        </Link>
      </div>
    </div>
  );
});

export default ZoneDropdown;
