import React from "react";
import { Check } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COLOR_SWATCHES, tint } from "./StoreConfig";
import { cn } from "@/lib/utils";

// Emoji grid + free-text field so any emoji (or short text logo) works.
export function IconPicker({ icons, value, onChange, color }) {
  return (
    <div>
      <Label className="text-sm font-medium text-slate-600">Logo</Label>
      <div className="mt-1.5 grid grid-cols-10 gap-1">
        {icons.map((icon) => (
          <button
            key={icon}
            type="button"
            onClick={() => onChange(icon)}
            aria-label={`Use ${icon} as logo`}
            className={cn(
              "h-9 rounded-lg text-lg flex items-center justify-center transition-all hover:scale-110",
              value === icon ? "ring-2 ring-offset-1 scale-110" : "bg-slate-50"
            )}
            style={
              value === icon
                ? { backgroundColor: tint(color, 0.18), "--tw-ring-color": color }
                : undefined
            }
          >
            {icon}
          </button>
        ))}
      </div>
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value.slice(0, 4))}
        placeholder="…or type any emoji / initials"
        className="mt-2 h-10 rounded-xl border-slate-200 bg-white"
      />
    </div>
  );
}

// Color swatches + native color picker for any custom color.
export function ColorPicker({ value, onChange }) {
  return (
    <div>
      <Label className="text-sm font-medium text-slate-600">Color</Label>
      <div className="mt-1.5 flex flex-wrap items-center gap-2">
        {COLOR_SWATCHES.map((swatch) => (
          <button
            key={swatch}
            type="button"
            onClick={() => onChange(swatch)}
            aria-label={`Use color ${swatch}`}
            className={cn(
              "w-8 h-8 rounded-full flex items-center justify-center transition-transform hover:scale-110",
              value?.toLowerCase() === swatch && "ring-2 ring-offset-2 ring-slate-400 scale-110"
            )}
            style={{ backgroundColor: swatch }}
          >
            {value?.toLowerCase() === swatch && <Check className="w-4 h-4 text-white" />}
          </button>
        ))}
        <label
          className="relative w-8 h-8 rounded-full cursor-pointer overflow-hidden ring-1 ring-slate-300 bg-white flex items-center justify-center text-slate-500 text-base leading-none hover:scale-110 transition-transform"
          title="Pick any color"
        >
          +
          <input
            type="color"
            value={value || "#64748B"}
            onChange={(e) => onChange(e.target.value)}
            className="absolute inset-0 opacity-0 cursor-pointer"
            aria-label="Pick any color"
          />
        </label>
      </div>
    </div>
  );
}
