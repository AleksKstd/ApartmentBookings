import { cn } from "@/lib/utils";

/**
 * Highlights as a signpost: one direction plate each, pointing alternately right and left off a
 * single post. The post is decoration.
 */
export function Signpost({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ul className="relative grid gap-3.5 py-4 before:absolute before:inset-y-0 before:left-1/2 before:w-3.5 before:-translate-x-1/2 before:rounded before:bg-sand-400 before:content-['']">
      {items.map((item, i) => {
        const right = i % 2 === 0; // the plate points right
        return (
          <li key={i} className={cn("relative w-[94%] sm:w-[86%]", !right && "justify-self-end")}>
            <div
              className={cn(
                "plate",
                // The point stops 7px short of the edge so the painted rule never shows at the tip.
                right ? "[clip-path:polygon(0_0,93%_0,calc(100%_-_7px)_50%,93%_100%,0_100%)]" : "[clip-path:polygon(7%_0,100%_0,100%_100%,7%_100%,7px_50%)]",
              )}
            >
              <div className={cn("plate-face py-4", right ? "pl-5 pr-10 sm:pl-7 sm:pr-14" : "pl-10 pr-5 sm:pl-14 sm:pr-7 sm:text-right")}>
                <h3 className="text-2xl font-extrabold leading-tight text-white sm:text-[1.75rem]">{item.title}</h3>
                {item.text && <p className="mt-1 text-base text-sea-100">{item.text}</p>}
              </div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
