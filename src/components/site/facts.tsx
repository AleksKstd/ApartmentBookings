import { BedDouble, DoorOpen, Bath, Ruler, Users } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { PricingSettings, PropertyInfo } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The apartment's numbers, ruled straight onto the plaster: rows when compact, one line of columns otherwise. */
export function Facts({ property, pricing, t, compact = false }: { property: PropertyInfo; pricing: PricingSettings; t: Dictionary; compact?: boolean }) {
  const facts = [
    { icon: Users, label: t.common.guests, value: `${t.common.upTo} ${pricing.maxGuests}` },
    { icon: DoorOpen, label: t.common.bedrooms, value: property.bedrooms },
    { icon: BedDouble, label: t.common.beds, value: property.beds },
    { icon: Bath, label: t.common.bathrooms, value: property.bathrooms },
    { icon: Ruler, label: t.common.area, value: `${property.areaSqm} ${t.common.sqm}` },
  ];
  return (
    <dl className={cn("ruled border-t-2 border-sea-700", !compact && "sm:grid sm:grid-cols-5 sm:gap-x-6 sm:border-b sm:border-b-sand-300")}>
      {facts.map(({ icon: Icon, label, value }) => (
        <div key={label} className={cn("flex items-center gap-3 border-b border-sand-300 py-3", !compact && "sm:flex-wrap sm:border-b-0 sm:py-4")}>
          <Icon className="h-5 w-5 shrink-0 text-clay-500" aria-hidden />
          <dt className="text-ink-muted">{label}</dt>
          <dd className={cn("ml-auto font-display text-2xl font-extrabold leading-none tabular-nums text-sea-700", !compact && "sm:ml-0 sm:w-full sm:text-3xl sm:leading-none")}>{value}</dd>
        </div>
      ))}
    </dl>
  );
}
