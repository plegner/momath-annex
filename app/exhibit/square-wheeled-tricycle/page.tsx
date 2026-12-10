import {
  Eq,
  ExhibitHero,
  MakeCard,
  Panel,
  Ponder,
  ResourceGrid,
  Section,
  Timeline,
  TopicNav,
  WhyItWorks,
} from "@/components";
import { exhibitMetadata, type ExhibitInfo } from "@/components/exhibit";
import exhibitJson from "./exhibit.json";
import Interactive from "./Interactive";

const info = exhibitJson as ExhibitInfo;

export const metadata = exhibitMetadata(info);

const bio = (slug: string) => `https://mathshistory.st-andrews.ac.uk/Biographies/${slug}/`;

export default function SquareWheeledTricycle() {
  // Diagram: one arch y = −cosh(x) for |x| ≤ asinh(1), with the square's bottom side tangent at x = 0.4.
  const S = 70;
  const ox = 150;
  const oy = 40;
  const L = Math.asinh(1);
  const px = (x: number) => ox + x * S;
  const py = (y: number) => oy - y * S;
  const arch = Array.from({ length: 61 }, (_, i) => {
    const x = -L - 0.35 + ((2 * L + 0.7) * i) / 60;
    const k = Math.floor((x + L) / (2 * L));
    const u = x - k * 2 * L;
    return `${i ? "L" : "M"}${px(x).toFixed(1)} ${py(-Math.cosh(u)).toFixed(1)}`;
  }).join("");
  const u0 = 0.4;
  const yc = -Math.cosh(u0);
  const m = -Math.sinh(u0);
  const d = 1.1 / Math.sqrt(1 + m * m);
  // Foot of the perpendicular from the axle (u0, 0) to the tangent line.
  const fx = u0 + (m * (0 - yc)) / (1 + m * m);
  const fy = yc + (m * m * (0 - yc)) / (1 + m * m);

  return (
    <>
      <ExhibitHero exhibit={info} />

      <TopicNav
        items={[
          { href: "#explore", label: "Try it" },
          { href: "#ponder", label: "Ponder" },
          { href: "#why", label: "Why it works" },
          { href: "#make", label: "Educators & families" },
          { href: "#further", label: "Go further" },
        ]}
      />

      <Section id="explore" title="Try it" tone="blue">
        <Interactive />
      </Section>

      <Section id="ponder" title="Questions to ponder">
        <Ponder
          items={[
            {
              question: "Why can't a triangle ride on its own road?",
              tryIt: "Pick the triangle and roll it slowly. Watch the corner that has just left a dip.",
              hint: "Compare how steep the arches are for three sides and for four.",
              answer: (
                <p>
                  The axle would stay level, but the wheel cannot get there. A triangle&rsquo;s sides are long, so its
                  arches are wide and steep. As a corner climbs out of a dip, the next arch rises faster than the corner
                  does, and the corner cuts up to about 0.095 units into the road. Every polygon with four or more sides
                  clears the road; the triangle is the only one that fails.
                </p>
              ),
            },
            {
              question: "If you pedal at a steady rate, does the tricycle move forward at a steady speed?",
              tryIt: "Watch the turn rate while the wheel rolls forward at a steady speed.",
              answer: (
                <p>
                  No. The wheel turns <Eq>1 / cosh(u)</Eq> radians per unit forward, fastest when a side lies flat in
                  the middle of an arch. Turn the wheel steadily instead and the forward speed changes by a factor of{" "}
                  <Eq>cosh(L) = 1 / cos(π/n)</Eq>: for a square, √2 ≈ 1.41. The ride is level, but not steady.
                </p>
              ),
            },
            {
              question: "What happens to the road as the wheel gets more and more sides?",
              tryIt: "Compare the square, hexagon and octagon.",
              answer: (
                <p>
                  Each arch has half-width <Eq>asinh(tan(π/n))</Eq> and height <Eq>1/cos(π/n) − 1</Eq>. Both shrink to 0
                  as <Eq>n</Eq> grows: the wheel becomes a circle and the road becomes a flat floor.
                </p>
              ),
            },
            {
              question: "A square wheel has sides of 40 cm. How high and how wide is each bump?",
              hint: "In the lab, the distance from the axle to a side is 1. Here it is 20 cm.",
              answer: (
                <p>
                  Scale everything by 20 cm. Each arch is <Eq>2 · 20 · asinh(1) ≈ 35.3 cm</Eq> wide, and the top of an
                  arch is <Eq>20 · (√2 − 1) ≈ 8.3 cm</Eq> above the bottom of a dip.
                </p>
              ),
              extension: "Each arch is exactly as long as one side. Why must that be true?",
            },
          ]}
        />
      </Section>

      <Section id="why" title="Why it works" tone="mist">
        <WhyItWorks
          intuition={
            <>
              <p>
                A rolling wheel always pivots about the point where it touches the road. For the axle to move straight
                forward, never up or down, that point must be <strong>directly below the axle</strong>.
              </p>
              <p>
                The side touching the road lies along the road&rsquo;s tangent there, and the axle is always 1 unit from
                every side. So the road must be shaped so that, at every point, its tangent line passes exactly 1 unit
                below the level of the axle.
              </p>
            </>
          }
          mechanism={
            <>
              <p>
                Put the axle on the line <Eq>y = 0</Eq> and the road at <Eq>y = f(x)</Eq>, below it. The distance from
                the axle at <Eq>(x, 0)</Eq> to the tangent line at <Eq>(x, f(x))</Eq> is <Eq>|f(x)| / √(1 + f′(x)²)</Eq>
                . Setting that equal to 1 gives the equation <Eq>f² = 1 + f′²</Eq>.
              </p>
              <p>
                <Eq>f(x) = −cosh(x)</Eq> solves it, because <Eq>cosh² − sinh² = 1</Eq>. That curve is an upside-down{" "}
                <strong>catenary</strong>, the shape of a hanging chain.
              </p>
              <p>
                <strong>Rolling without slipping.</strong> From the bottom of an arch out to <Eq>x = L</Eq>, the arch
                has length <Eq>sinh(L)</Eq>. A side reaches from its midpoint to a corner over <Eq>tan(π/n)</Eq>. So cut
                each arch at <Eq>L = asinh(tan(π/n))</Eq>: then each side lays down exactly along one arch, and each
                corner arrives exactly in a dip, ready for the next arch.
              </p>
            </>
          }
          deeper={
            <>
              <p>
                The argument works for almost any wheel. Describe the wheel by its distance <Eq>r(θ)</Eq> from the axle
                to its rim; the matching road follows from a differential equation. Leon Hall and Stan Wagon worked out
                many pairs in 1992: an ellipse rolls on a sine-like road, and a cardioid has its own road too.
              </p>
              <p>
                The equation only guarantees a level axle at the point of contact. The wheel must also not cut into the
                road anywhere else, which is a separate check. It fails for the triangle: a reminder that a formula and
                a working machine are not the same thing.
              </p>
            </>
          }
          aside={
            <>
              <Panel label="The tangent is always 1 below the axle">
                <svg
                  viewBox="0 0 300 160"
                  className="w-full"
                  role="img"
                  aria-label="One arch of the road. A dashed line from the axle meets the tangent line at a right angle; its length is 1."
                >
                  <line x1="10" x2="290" y1={oy} y2={oy} className="stroke-red" strokeWidth="2" />
                  <path d={arch} className="fill-none stroke-gray-800" strokeWidth="2.5" />
                  <line
                    x1={px(u0 - d)}
                    y1={py(yc - m * d)}
                    x2={px(u0 + d)}
                    y2={py(yc + m * d)}
                    className="stroke-green"
                    strokeWidth="2.5"
                  />
                  <line
                    x1={px(u0)}
                    y1={py(0)}
                    x2={px(fx)}
                    y2={py(fy)}
                    className="stroke-blue"
                    strokeWidth="2"
                    strokeDasharray="5 4"
                  />
                  <line
                    x1={px(u0)}
                    y1={py(0)}
                    x2={px(u0)}
                    y2={py(yc)}
                    className="stroke-gray-500"
                    strokeWidth="1"
                    strokeDasharray="2 3"
                  />
                  <circle cx={px(u0)} cy={py(0)} r="5" className="fill-red" />
                  <circle cx={px(u0)} cy={py(yc)} r="4" className="fill-green" />
                  <text x={px((u0 + fx) / 2) + 6} y={py(fy / 2)} fontSize="13" className="fill-blue">
                    1
                  </text>
                  <text x="292" y={oy - 6} fontSize="11" textAnchor="end" className="fill-red">
                    axle path
                  </text>
                  <text x="292" y="150" fontSize="11" textAnchor="end" className="fill-gray-500">
                    y = −cosh(x)
                  </text>
                </svg>
              </Panel>
              <Timeline
                items={[
                  {
                    when: "1691",
                    who: (
                      <>
                        <a className="text-blue" href={bio("Leibniz")}>
                          Leibniz
                        </a>
                        ,{" "}
                        <a className="text-blue" href={bio("Huygens")}>
                          Huygens
                        </a>{" "}
                        and{" "}
                        <a className="text-blue" href={bio("Bernoulli_Johann")}>
                          Johann Bernoulli
                        </a>
                      </>
                    ),
                    what: "answer Jakob Bernoulli’s challenge and find the shape of a hanging chain: the catenary.",
                  },
                  {
                    when: "1992",
                    who: "Leon Hall and Stan Wagon",
                    what: "publish “Roads and Wheels”, matching roads to many wheel shapes.",
                  },
                  {
                    when: "1990s",
                    who: "Stan Wagon",
                    what: "builds a rideable square-wheeled tricycle at Macalester College.",
                  },
                  {
                    when: "2012",
                    who: "MoMath",
                    what: "opens in New York with square-wheeled tricycles on a catenary track.",
                  },
                ]}
              />
            </>
          }
        />
      </Section>

      <Section id="make" title="For educators & families">
        <div className="grid gap-5 md:grid-cols-2">
          <MakeCard title="Hang a chain, build a road">
            <p>A light chain, card, a square of stiff card with 10 cm sides. About 30 minutes; ages 10+.</p>
            <ol className="grid gap-1.5 pl-5">
              <li>Push two pins into a board 8.8 cm apart, at the same height.</li>
              <li>Hang the chain between them so its lowest point sags 2.1 cm below the pins. Trace it.</li>
              <li>That curve, turned upside down, is one arch for your square. Cut out four or five in a row.</li>
              <li>Roll the square along them, with a pencil through its centre. Does the pencil stay level?</li>
            </ol>
            <p className="text-sm">
              The numbers come from the formulas above with a distance of 5 cm from centre to side:{" "}
              <Eq>2 · 5 · asinh(1) ≈ 8.8</Eq> and <Eq>5 · (√2 − 1) ≈ 2.1</Eq>.
            </p>
          </MakeCard>
          <MakeCard title="Level or steady?" tone="blue">
            <p>
              <strong>Connections:</strong> tangent lines, distance from a point to a line, arc length, the hyperbolic
              identity <Eq>cosh² − sinh² = 1</Eq>, modelling with differential equations.
            </p>
            <p>
              <strong>Misconception to listen for:</strong> &ldquo;the bumps cancel the corners, so any bumpy road
              works.&rdquo; Only one shape of bump works for each wheel, and it must be lined up with the corners.
            </p>
            <p>
              <strong>Ask:</strong> What stays the same as the wheel rolls, and what changes? Why can&rsquo;t the
              triangle use its road?
            </p>
          </MakeCard>
        </div>
      </Section>

      <Section id="further" title="Go further" tone="mist">
        <ResourceGrid
          resources={[
            {
              title: "Riding on square wheels",
              by: "Ivars Peterson · Science News · 2004",
              description: "Stan Wagon’s square-wheeled tricycle, why the road is a catenary, and why triangles fail.",
              href: "https://www.sciencenews.org/article/riding-square-wheels",
            },
            {
              title: "Roads and Wheels",
              by: "Leon Hall and Stan Wagon · Mathematics Magazine · 1992",
              description:
                "The original paper: how to find the road for a given wheel, and the wheel for a given road.",
              href: "https://scholarsmine.mst.edu/math_stat_facwork/459",
            },
            {
              title: "Roads and Wheels",
              by: "Wolfram Demonstrations Project · Interactive",
              description: "Roll other wheel shapes, including ellipses, on their matching roads.",
              href: "https://demonstrations.wolfram.com/RoadsAndWheels/",
            },
            {
              title: "Bike with square wheels",
              by: "Harvey Mudd College Math Fun Facts",
              description: "A short version of the calculation, written for students.",
              href: "https://math.hmc.edu/funfacts/?p=172",
            },
            {
              title: "Catenary",
              by: "Wikipedia · Reference",
              description: "The hanging chain curve, its history, and arches built from it.",
              href: "https://en.wikipedia.org/wiki/Catenary",
            },
          ]}
        />
      </Section>
    </>
  );
}
