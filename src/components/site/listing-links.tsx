import { ExternalLink } from "lucide-react";
import { activeListings } from "@/lib/listings";
import type { ExternalListings } from "@/lib/types";

/** Links to the property's pages on other platforms. Opens in a new tab without referrer/opener. */
export function ListingLinks({ listings, className = "btn-outline" }: { listings: ExternalListings; className?: string }) {
  const items = activeListings(listings);
  if (!items.length) return null;
  return (
    <ul className="flex flex-wrap gap-3">
      {items.map((l) => (
        <li key={l.key}>
          <a href={l.url} target="_blank" rel="noopener noreferrer nofollow" className={className} data-testid={`listing-${l.key}`}>
            {l.name}
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </li>
      ))}
    </ul>
  );
}
