"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
} from "react";
import { createPortal } from "react-dom";

export interface FilterOption {
  value: string;
  label: string;
}

interface FilterDropdownProps {
  value: string;
  options: FilterOption[];
  onChange: (value: string) => void;
  ariaLabel: string;
  /** "ghost" renders a borderless trigger for inline filter bars. */
  variant?: "default" | "ghost";
  menuWidth?: number;
  style?: CSSProperties;
}

const HK = 'var(--font-hk, "Hanken Grotesk"), system-ui, sans-serif';

/**
 * Custom, theme-styled dropdown. The menu renders in a portal so it is not
 * clipped by scrollable modals or filter bars, and opens up or down based on
 * the available viewport space.
 */
export function FilterDropdown({
  value,
  options,
  onChange,
  ariaLabel,
  variant = "default",
  menuWidth = 220,
  style,
}: FilterDropdownProps) {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const [menuStyle, setMenuStyle] = useState<CSSProperties>({});
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = options.find((opt) => opt.value === value) || options[0];

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.min(
      Math.max(rect.width, menuWidth),
      Math.max(160, window.innerWidth - 16)
    );
    const left = Math.max(8, Math.min(rect.left, window.innerWidth - width - 8));
    const estimatedHeight = Math.min(300, options.length * 42 + 16);
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < estimatedHeight + 12 && spaceAbove > spaceBelow;
    const top = openUp
      ? Math.max(8, rect.top - estimatedHeight - 8)
      : Math.min(rect.bottom + 8, Math.max(8, window.innerHeight - estimatedHeight - 8));
    setMenuStyle({
      position: "fixed",
      top,
      left,
      width,
      maxHeight: 300,
      zIndex: 11000,
    });
  }, [menuWidth, options.length]);

  useLayoutEffect(() => {
    if (open) updatePosition();
  }, [open, updatePosition]);

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);

    document.addEventListener("mousedown", onOutside);
    document.addEventListener("keydown", onKey);
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", onScroll);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open, updatePosition]);

  const selectOption = (nextValue: string) => {
    onChange(nextValue);
    setOpen(false);
    setActiveIndex(-1);
  };

  const moveActive = (direction: 1 | -1) => {
    setActiveIndex((prev) => {
      if (options.length === 0) return -1;
      if (prev < 0) {
        const current = options.findIndex((opt) => opt.value === value);
        return direction === 1
          ? (current + 1) % options.length
          : (current <= 0 ? options.length : current) - 1;
      }
      return (prev + direction + options.length) % options.length;
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      if (!open) setOpen(true);
      moveActive(1);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      moveActive(-1);
    } else if (e.key === "Enter" && open && activeIndex >= 0 && options[activeIndex]) {
      e.preventDefault();
      selectOption(options[activeIndex].value);
    } else if (e.key === "Escape" && open) {
      e.preventDefault();
      setOpen(false);
    }
  };

  const isGhost = variant === "ghost";

  const triggerStyle: CSSProperties = isGhost
    ? {
        width: "100%",
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 6,
        padding: "6px 6px",
        background: open || hovered ? "rgba(18, 68, 70, 0.06)" : "transparent",
        border: "1px solid transparent",
        borderRadius: 8,
        color: "#124446",
        fontFamily: HK,
        fontSize: 14,
        fontWeight: 400,
        lineHeight: "20px",
        cursor: "pointer",
        textAlign: "left",
        transition: "background 150ms ease",
      }
    : {
        width: "100%",
        minWidth: 0,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 8,
        padding: "10px 12px",
        background: "#FFFFFF",
        border: open || hovered ? "1px solid #D3A479" : "1px solid rgba(18, 68, 70, 0.22)",
        borderRadius: 10,
        color: "#124446",
        fontFamily: HK,
        fontSize: 14,
        fontWeight: 500,
        lineHeight: "20px",
        cursor: "pointer",
        textAlign: "left",
        boxShadow: open
          ? "0 0 0 3px rgba(211, 164, 121, 0.2)"
          : "0 1px 2px rgba(18, 68, 70, 0.05)",
        transition: "border-color 150ms ease, box-shadow 150ms ease, background 150ms ease",
        boxSizing: "border-box",
      };

  return (
    <div style={{ position: "relative", width: "100%", minWidth: 0, ...style }}>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={ariaLabel}
        style={triggerStyle}
      >
        <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
          {selected?.label ?? ""}
        </span>
        <svg
          width={14}
          height={14}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#124446"
          strokeWidth="2"
          style={{
            flexShrink: 0,
            transform: open ? "rotate(180deg)" : "none",
            transition: "transform 150ms ease",
          }}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label={ariaLabel}
            style={{
              ...menuStyle,
              background: "#FFFFFF",
              border: "1px solid rgba(18, 68, 70, 0.16)",
              borderRadius: 12,
              boxShadow: "0 16px 40px rgba(18, 68, 70, 0.18)",
              padding: 6,
              overflowY: "auto",
              boxSizing: "border-box",
              fontFamily: HK,
            }}
          >
            {options.map((option, idx) => {
              const isSelected = option.value === value;
              const isActive = idx === activeIndex;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => selectOption(option.value)}
                  style={{
                    width: "100%",
                    minWidth: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 10,
                    padding: "10px 12px",
                    borderRadius: 8,
                    border: "none",
                    cursor: "pointer",
                    textAlign: "left",
                    background: isActive
                      ? "rgba(18, 68, 70, 0.08)"
                      : isSelected
                        ? "rgba(211, 164, 121, 0.16)"
                        : "transparent",
                    color: isSelected ? "#124446" : "#2f4f51",
                    fontFamily: HK,
                    fontSize: 14,
                    fontWeight: isSelected ? 600 : 400,
                    lineHeight: "20px",
                    transition: "background 120ms ease",
                  }}
                >
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {option.label}
                  </span>
                  {isSelected && (
                    <span style={{ color: "#D3A479", fontWeight: 700, flexShrink: 0 }}>✓</span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
