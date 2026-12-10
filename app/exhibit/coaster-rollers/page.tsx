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
import { reuleaux, toPath, WIDTH_MM } from "./math";
import Interactive from "./Interactive";

const info = exhibitJson as ExhibitInfo;

export const metadata = exhibitMetadata(info);

const bio = (slug: string) => `https://mathshistory.st-andrews.ac.uk/Biographies/${slug}/`;

export default function CoasterRollers() {
  const S = 4;
  const cx = 150;
  const cy = 120;
  const r = WIDTH_MM / Math.sqrt(3);
  const pts = reuleaux(3, WIDTH_MM);
  const top: [number, number] = [cx, cy - r * S]; // the corner at the top
  const bottomY = top[1] + WIDTH_MM * S; // the arc opposite touches the lower line
  const corners = [0, 1, 2].map((i) => {
    const a = Math.PI / 2 + (i * 2 * Math.PI) / 3;
    return [cx + r * S * Math.cos(a), cy - r * S * Math.sin(a)];
  });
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
              question: "Could you put an axle through the middle of a Reuleaux triangle and use it as a wheel?",
              tryIt:
                "Pick the Reuleaux triangle and watch the gold dot near a corner. Where is the centre when a corner points down?",
              hint: "Compare the distance from the centre to a corner with the distance from the centre to the middle of an arc.",
              answer: (
                <p className="m-0">
                  No. The centre is about 23.1 mm from each corner but only 16.9 mm from the middle of each arc, so an
                  axle through it would bob by about 6.2 mm. Constant width keeps the <em>gap</em> fixed, not the
                  centre. That is why the exhibit carries the ride on top of the rollers instead of on axles.
                </p>
              ),
            },
            {
              question: "Every constant-width roller in the lab has the same perimeter. Coincidence?",
              tryIt: "Compare the Perimeter readout for the circle and the two Reuleaux shapes.",
              answer: (
                <p className="m-0">
                  No. Barbier&rsquo;s theorem (1860) says every curve of constant width <Eq>w</Eq> has perimeter{" "}
                  <Eq>πw</Eq>, exactly like a circle of diameter <Eq>w</Eq>.
                </p>
              ),
              extension:
                "The straight triangle and square do not have constant width. Do their perimeters come out above or below π × 40 mm?",
            },
            {
              question: "Why is there no Reuleaux square?",
              hint: "In a square, what lies directly opposite a corner?",
              answer: (
                <p className="m-0">
                  The construction draws each side as an arc centred on the opposite corner. With an even number of
                  corners, a corner sits opposite another corner instead of a side, so the arcs cannot join up. Regular
                  Reuleaux polygons always have an odd number of sides.
                </p>
              ),
            },
            {
              question: "Of all shapes of width 40 mm, which encloses the least area?",
              answer: (
                <p className="m-0">
                  The Reuleaux triangle: its area is <Eq>(π − √3) w² / 2 ≈ 0.705 w²</Eq>, against{" "}
                  <Eq>π w² / 4 ≈ 0.785 w²</Eq> for the circle, which encloses the most. This is the Blaschke–Lebesgue
                  theorem.
                </p>
              ),
            },
          ]}
        />
      </Section>

      <Section id="why" title="Why it works" tone="mist">
        <WhyItWorks
          intuition={
            <>
              <p className="m-0">
                The floor and the board are two parallel lines squeezing the roller. The gap between them is the
                roller&rsquo;s <strong className="font-medium text-ink">width</strong> in the up-down direction. If that
                width is the same at every angle, the board cannot move up or down, whatever the shape looks like.
              </p>
              <p className="m-0">
                A shape whose width is the same in every direction is called a{" "}
                <strong className="font-medium text-ink">shape of constant width</strong>. The circle is one. The
                Reuleaux triangle is another.
              </p>
            </>
          }
          mechanism={
            <>
              <p className="m-0">
                Build a Reuleaux triangle from an equilateral triangle with sides <Eq>w</Eq>: replace each side with an
                arc of radius <Eq>w</Eq> centred on the opposite corner.
              </p>
              <p className="m-0">
                <strong className="font-medium text-ink">Proof sketch.</strong> Squeeze the shape between two parallel
                lines in any direction. At least one of them touches an arc (or the end of one). The radius from that
                arc&rsquo;s centre corner to the touching point meets the line at right angles, so it points straight
                across to the other line. Every point of the shape lies within <Eq>w</Eq> of that corner, so nothing
                reaches past the corner: the second line touches the shape there. The gap is the radius, exactly{" "}
                <Eq>w</Eq>, and the argument works for every direction.
              </p>
              <p className="m-0 text-sm">
                The lab measured the gap at 360 angles. That is evidence. The argument above covers every angle at once:
                that is proof.
              </p>
            </>
          }
          deeper={
            <>
              <p className="m-0">
                Describe a convex shape by its support function <Eq>h(θ)</Eq>: how far its edge reaches in direction{" "}
                <Eq>θ</Eq>. Constant width means <Eq>h(θ) + h(θ + π) = w</Eq> for all <Eq>θ</Eq>. Integrating around the
                circle gives Barbier&rsquo;s theorem: perimeter <Eq>= πw</Eq>.
              </p>
              <p className="m-0">
                In three dimensions the ride needs solids of constant width. Spinning a Reuleaux triangle about its axis
                of symmetry gives one; Meissner&rsquo;s tetrahedra, built from a regular tetrahedron with three edges
                rounded, are others. Which solid of constant width has the least volume is still an open problem.
              </p>
            </>
          }
          aside={
            <>
              <Panel label="Corner to opposite arc is always w">
                {/* Exact diagram: one pair of parallel support lines and the radius between them. */}
                <svg
                  viewBox="0 0 300 250"
                  className="w-full"
                  role="img"
                  aria-label="A Reuleaux triangle between two horizontal lines. A dashed radius from the top corner to the bottom arc is exactly the width."
                >
                  <line x1="20" x2="280" y1={top[1]} y2={top[1]} stroke="#1e7537" strokeWidth="2" />
                  <line x1="20" x2="280" y1={bottomY} y2={bottomY} stroke="#1e7537" strokeWidth="2" />
                  <path
                    d={`M${corners.map((c) => c.join(" ")).join("L")}Z`}
                    fill="none"
                    stroke="#92aa99"
                    strokeDasharray="3 4"
                  />
                  <path d={toPath(pts, cx, cy, S)} fill="rgb(7 71 133 / 0.12)" stroke="#074785" strokeWidth="2.5" />
                  <line
                    x1={top[0]}
                    x2={top[0]}
                    y1={top[1]}
                    y2={bottomY}
                    stroke="#8b0028"
                    strokeWidth="2"
                    strokeDasharray="6 4"
                  />
                  {corners.map((c, i) => (
                    <circle key={i} cx={c[0]} cy={c[1]} r="4" fill="#074785" />
                  ))}
                  <text x={top[0] + 8} y={(top[1] + bottomY) / 2} fontSize="13" fill="#8b0028">
                    w
                  </text>
                </svg>
              </Panel>
              <Timeline
                items={[
                  {
                    when: "1781",
                    who: (
                      <a className="text-blue" href={bio("Euler")}>
                        Leonhard Euler
                      </a>
                    ),
                    what: "studies curves of constant width, which he calls orbiforms.",
                  },
                  {
                    when: "1860",
                    who: (
                      <a className="text-blue" href={bio("Barbier")}>
                        Joseph-Émile Barbier
                      </a>
                    ),
                    what: "proves they all have perimeter πw.",
                  },
                  {
                    when: "1875",
                    who: (
                      <a className="text-blue" href={bio("Reuleaux")}>
                        Franz Reuleaux
                      </a>
                    ),
                    what: "uses the curved triangle in machine design; it now carries his name.",
                  },
                  {
                    when: "1912",
                    who: "Ernst Meissner and Friedrich Schilling",
                    what: "describe and build Meissner’s tetrahedra.",
                  },
                  {
                    when: "1914–15",
                    who: (
                      <>
                        <a className="text-blue" href={bio("Lebesgue")}>
                          Henri Lebesgue
                        </a>{" "}
                        and{" "}
                        <a className="text-blue" href={bio("Blaschke")}>
                          Wilhelm Blaschke
                        </a>
                      </>
                    ),
                    what: "show the Reuleaux triangle has the least area.",
                  },
                ]}
              />
            </>
          }
        />
      </Section>

      <Section id="make" title="For educators & families">
        <div className="grid gap-5 md:grid-cols-2">
          <MakeCard title="Draw a Reuleaux triangle with a compass">
            <p className="m-0">One compass, some card, two books. About 20 minutes; ages 8+ with an adult.</p>
            <ol className="m-0 grid gap-1.5 pl-5">
              <li>Draw an equilateral triangle with sides of 6 cm on thin card.</li>
              <li>Set the compass to 6 cm. Put the point on one corner and draw the arc joining the other two.</li>
              <li>Repeat from the other two corners, then cut out the shape.</li>
              <li>
                Make three or four, line them up, and roll a book across them. Then try triangles with straight sides.
              </li>
            </ol>
          </MakeCard>
          <MakeCard title="Width is not the same as radius" tone="blue">
            <p className="m-0">
              <strong className="font-medium text-ink">Connections:</strong> compass constructions, circles and arcs,
              measuring perimeter, convincing argument versus checking cases.
            </p>
            <p className="m-0">
              <strong className="font-medium text-ink">Misconception to listen for:</strong> &ldquo;it rolls smoothly,
              so it must work as a wheel.&rdquo; The centre bobs; see the first question to ponder.
            </p>
            <p className="m-0">
              <strong className="font-medium text-ink">Ask:</strong> What changed as the roller turned, and what stayed
              the same? Can you find a shape we haven&rsquo;t tried that also keeps the board level?
            </p>
          </MakeCard>
        </div>
      </Section>

      <Section id="further" title="Go further" tone="mist">
        <ResourceGrid
          resources={[
            {
              title: "Shapes and solids of constant width",
              by: "Numberphile · Video",
              description: "Rollers, coins and drill bits: a hands-on tour of shapes that roll like circles.",
              href: "https://numberphile.com/videos/shapes-and-solids-of-constant-width",
            },
            {
              title: "Curve of constant width",
              by: "Wikipedia · Reference",
              description:
                "Constructions, coins such as the British 20p and 50p, and the theorems of Barbier and Blaschke–Lebesgue.",
              href: "https://en.wikipedia.org/wiki/Curve_of_constant_width",
            },
            {
              title: "Mathematicians reinvent the wheel in higher dimensions",
              by: "Scientific American · News",
              description: "Constant-width bodies in high dimensions with far smaller volume than a ball.",
              href: "https://www.scientificamerican.com/article/mathematicians-reinvent-the-wheel-in-higher-dimensions-to-solve-decades-old/",
              checked: "Dec 2026",
            },
          ]}
        />
      </Section>
    </>
  );
}
