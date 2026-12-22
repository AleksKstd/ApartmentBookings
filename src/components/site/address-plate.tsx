import { langFor } from "@/lib/utils";

/** The address on its own enamel plaque, like the house-number plates on Bulgarian façades. */
export function AddressPlate({ address }: { address: string }) {
  if (!address.trim()) return null;
  return (
    <p className="plate inline-block max-w-full">
      <span lang={langFor(address)} className="plate-face block px-4 py-2.5 font-display text-lg font-bold leading-snug">{address}</span>
    </p>
  );
}
