"use client";

/*
 * TEMPLATE: the central interactive.
 *
 * Replace this with the exhibit's own experiment. Keep the pattern:
 * one clear action, an immediate visible result, and live findings that the
 * explanations below can refer to. Keep mathematics in pure functions
 * (see ./math.ts) so it can be checked separately from the UI.
 */

import { useState } from "react";
import { LabCard, Pill, Segmented, Slider, Stat, StatGrid } from "@/components";
import { oddNumbers, sum } from "./math";

const COLORS = ["#8b0028", "#d69a11", "#1e7537", "#074785"];

export default function Interactive() {
  const [n, setN] = useState(4);
  const [prediction, setPrediction] = useState<"square" | "triangle" | "none" | null>(null);
  const odds = oddNumbers(n);
  const total = sum(odds);
  const cell = 100 / Math.max(n, 1);

  return (
    <LabCard
      stage={
        <>
          <div className="grid gap-2 text-sm text-ink-2">
            <p className="m-0">
              <strong className="font-medium text-ink">Predict first:</strong> add up the first few odd numbers. What
              kind of number do you always get?
            </p>
            <Segmented
              label="Your prediction"
              value={prediction}
              onChange={setPrediction}
              options={[
                { value: "square", label: "A square number" },
                { value: "triangle", label: "A triangle number" },
                { value: "none", label: "No pattern" },
              ]}
            />
          </div>
          <div className="mx-auto aspect-square w-full max-w-sm rounded-xl border border-line bg-blue-50 p-3">
            <svg
              viewBox="0 0 100 100"
              role="img"
              aria-label={`${n} nested L-shapes of dots forming a ${n} by ${n} square`}
            >
              {Array.from({ length: n }, (_, k) =>
                // The k-th odd number, 2k + 1, is an L-shape wrapping a k-by-k square.
                Array.from({ length: 2 * k + 1 }, (_, i) => {
                  const x = i <= k ? i : k;
                  const y = i <= k ? k : 2 * k - i;
                  return (
                    <circle
                      key={`${k}-${i}`}
                      cx={(x + 0.5) * cell}
                      cy={(y + 0.5) * cell}
                      r={cell * 0.34}
                      fill={COLORS[k % 4]}
                    />
                  );
                }),
              )}
            </svg>
          </div>
          <Slider label="How many odd numbers" min={1} max={12} value={n} onChange={setN} display={n} />
        </>
      }
      findings={
        <>
          <p className="m-0 text-lg font-medium text-ink">{odds.join(" + ")}</p>
          {prediction && (
            <Pill tone={prediction === "square" ? "ok" : "warn"}>
              {prediction === "square" ? "Your prediction holds so far" : "Look at the picture again"}
            </Pill>
          )}
          <StatGrid>
            <Stat label="Odd numbers" value={n} />
            <Stat label="Total" value={total} />
            <Stat label="n × n" value={n * n} note={total === n * n ? "matches the total" : undefined} />
            <Stat label="Next to add" value={2 * n + 1} />
          </StatGrid>
          <p className="m-0 text-xs text-ink-3">
            Checking twelve cases is evidence, not proof. The picture is the proof: see{" "}
            <a href="#why" className="text-blue">
              Why it works
            </a>
            .
          </p>
        </>
      }
    />
  );
}
