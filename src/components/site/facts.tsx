import { BedDouble, DoorOpen, Bath, Ruler, Users } from "lucide-react";
import type { Dictionary } from "@/i18n";
import type { PricingSettings, PropertyInfo } from "@/lib/types";

/** The apartment's numbers, ruled straight onto the plaster. */
export function Facts({ property, pricing, t }: { property: PropertyInfo; pricing: PricingSettings; t: Dictionary }) {
  const facts = [
    { icon: Users, label: t.common.guests, value: `${t.common.upTo} ${pricing.maxGuests}` },
    { icon: DoorOpen, label: t.common.bedrooms, value: property.bedrooms },
    { icon: BedDouble, label: t.common.beds, value: property.beds },
    { icon: Bath, label: t.common.bathrooms, value: property.bathrooms },
    { icon: Ruler, label: t.common.area, value: `${property.areaSqm} ${t.common.sqm}` },
  ];
  return (
    <dl className="ruled border-t-2 border-sea-700">
      {facts.map(({ icon: Icon, label, value }) => (
        <div key={label} className="flex items-center gap-3 border-b border-sand-300 py-3">
          <Icon className="sewn-icon h-5 w-5 shrink-0 text-clay-500" aria-hidden />
          <dt className="text-ink-muted">{label}</dt>
          <dd className="fact-value ml-auto font-display text-2xl font-extrabold leading-none tabular-nums text-sea-700">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
