import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The booking's three steps as house-number plates on one thread. The thread is sewn up to the
 * current step; finished steps carry a tick. `step` past the last one means everything is done.
 */
export function Stepper({ steps, step, label }: { steps: string[]; step: number; label: string }) {
  return (
    <ol className="steps" aria-label={label}>
      {steps.map((name, i) => {
        const n = i + 1;
        const state = n < step ? "done" : n === step ? "now" : "next";
        return (
          <li key={name} data-state={state} aria-current={state === "now" ? "step" : undefined}>
            <span className={cn("step-plate", state === "next" ? "step-plate-blank" : "plate")}>
              {state === "done" ? <Check className="h-5 w-5" strokeWidth={3} aria-hidden /> : n}
            </span>
            <span className="step-name">{name}</span>
          </li>
        );
      })}
    </ol>
  );
}
