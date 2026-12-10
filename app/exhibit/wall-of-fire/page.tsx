/* eslint-disable @next/next/no-img-element -- a small local SVG diagram */
import {
  ConceptBadge,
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

const wiki = (slug: string) => `https://en.wikipedia.org/wiki/${slug}`;

export default function WallOfFire() {
  return (
    <>
      <ExhibitHero exhibit={info} />

      <TopicNav
        items={[
          { href: "#exhibit", label: "At the exhibit" },
          { href: "#explore", label: "Try it" },
          { href: "#ponder", label: "Ponder" },
          { href: "#why", label: "Why it works" },
          { href: "#make", label: "Educators & families" },
          { href: "#further", label: "Go further" },
        ]}
      />

      <Section id="exhibit" title="At the exhibit">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Look", "Hold a cube in the red plane. The glowing outline is exactly where the plane meets the solid."],
            [
              "Predict",
              "Before you turn or slide the cube, predict how many sides the next slice will have: 3, 4, 5 or 6.",
            ],
            ["Try", "Find slices with 3, 4, 5 and 6 sides. Count first; name each shape afterwards."],
            [
              "Ask",
              "Could one flat slice through a cube ever have seven sides? Use the cube’s six faces to explain your answer.",
            ],
          ].map(([title, body]) => (
            <div key={title} className="grid content-start gap-2 rounded-2xl border border-gray-200 p-5">
              <p className="text-lg font-medium">{title}</p>
              <p className="text-sm leading-relaxed text-gray-600">{body}</p>
            </div>
          ))}
        </div>
      </Section>

      <Section id="explore" title="Try it" tone="blue">
        <Interactive />
      </Section>

      <Section id="ponder" title="Questions to ponder">
        <Ponder
          items={[
            {
              question: "How many sides can a flat slice of a cube have: 3, 4, 5, 6 or 7?",
              tryIt:
                "Pick the cube and sweep the plane through it at a few different angles. Count the sides each time.",
              hint: "Where does each side of the slice come from?",
              answer: (
                <p>
                  3, 4, 5 or 6, never 7. Each side lies in one face of the cube, and one flat face can give at most one
                  side, because two planes meet in a single line. A cube has six faces, so six sides is the most.
                </p>
              ),
              extension: "What is the most sides a slice of a dodecahedron can have?",
            },
            {
              question: "We found a symmetric pentagon inside the cube. Can a different cut make it regular?",
              tryIt: "Find the pentagon, then change the tilt and slide a little. Which properties change?",
              hint: "Five sides need five of the cube’s six faces. What do you know about pairs of opposite faces?",
              answer: (
                <p>
                  Symmetric, yes. Regular, no. Five of the six faces must include two pairs of opposite, parallel faces,
                  and a plane meets two parallel faces in two parallel lines. So every pentagonal slice of a cube has
                  two pairs of parallel sides. A regular pentagon has none.
                </p>
              ),
              extension: "A dodecahedron has regular pentagonal faces. What happens when you cut parallel to one?",
            },
            {
              question: "Is the regular hexagon the largest slice of a cube?",
              tryIt: "Compare the area readout for the regular hexagon and the diagonal rectangle.",
              answer: (
                <p>
                  No. For a cube with edge 1, the hexagon has area <Eq>3√3/4 ≈ 1.299</Eq>, but the diagonal rectangle, 1
                  by √2, has area <Eq>√2 ≈ 1.414</Eq>. Keith Ball proved in 1986 that no flat slice through the centre
                  of a unit cube, in any dimension, is larger than √2.
                </p>
              ),
            },
            {
              question: "Every face of a tetrahedron is a triangle. Can a slice of it be a square?",
              tryIt: "Pick the tetrahedron and look for a cut halfway between two opposite edges.",
              answer: (
                <p>
                  Yes. The plane halfway between two opposite edges passes through the midpoints of the other four
                  edges, and those four points form a square. The boundary of a slice need not look like any face of the
                  solid.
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
              <p>
                Imagine slicing an apple. The shape you see depends on where you cut. The same is true of a cube, even
                though all its faces are squares.
              </p>
              <p>
                The laser marks one perfectly flat slice. A corner can reveal a triangle. A cut through the middle, at
                just the right angle, can reveal a regular hexagon. Change the angle and position of the plane and the
                flat shape grows, changes its number of sides, and disappears.
              </p>
            </>
          }
          mechanism={
            <>
              <p>
                Where a plane crosses a flat face, they meet in a straight line. So a slice of a polyhedron gets its
                sides from the faces it crosses, at most one side from each face.
              </p>
              <p>
                <strong>Proof that a cube slice has at most six sides.</strong> Every side lies where the cutting plane
                meets one face. One face gives at most one side, since two planes meet in one line. A cube has six
                faces, so a seven-sided slice is impossible.
              </p>
              <p>
                <strong>Why the central hexagon is regular.</strong> The plane through the centre, perpendicular to a
                body diagonal, meets six edges at their midpoints. A one-third turn about that diagonal maps the cube
                and the plane to themselves, and so does a half-turn about the centre. Together they turn the slice by
                60° onto itself, so its six sides and six angles are all equal. For the cube with corners{" "}
                <Eq>(±1, ±1, ±1)</Eq>, the plane <Eq>x + y + z = 0</Eq> meets the edges at the six arrangements of{" "}
                <Eq>(1, −1, 0)</Eq>.
              </p>
            </>
          }
          deeper={
            <>
              <p>
                A plane is the set of points with <Eq>ax + by + cz = d</Eq>. The coefficients set its direction;
                changing <Eq>d</Eq> slides it through space. That is exactly what the tilt, turn and slide controls do.
              </p>
              <p>
                For a cone, the curved surface gives a <strong>conic section</strong>. A level cut gives a circle;
                tilting gives an ellipse, then a parabola when the plane is parallel to a straight line on the cone,
                then a hyperbola. A plane through the tip meets the cone in two straight lines. Our cone has a base,
                which closes a parabolic or hyperbolic arc with a straight edge: the infinite conic and the bounded
                slice are related, but different objects.
              </p>
              <p>
                In the lab, cylinders and cones are drawn with 128 flat facets. The shape names come from the exact
                angle of the plane, not from the facets.
              </p>
            </>
          }
          aside={
            <>
              <Panel label="Six edge midpoints. One regular hexagon.">
                <img
                  src="/exhibits/wall-of-fire/hexagon-diagram.svg"
                  alt="A cube seen along a body diagonal. The central slice passes through six edge midpoints and is a regular hexagon."
                  className="w-full rounded-xl"
                />
              </Panel>
              <Timeline
                items={[
                  {
                    when: "c. 350 BCE",
                    who: (
                      <a className="text-blue" href={wiki("Menaechmus")}>
                        Menaechmus
                      </a>
                    ),
                    what: "used sections of cones while studying the problem of doubling the cube.",
                  },
                  {
                    when: "c. 200 BCE",
                    who: (
                      <a className="text-blue" href={wiki("Apollonius_of_Perga")}>
                        Apollonius of Perga
                      </a>
                    ),
                    what: "developed a systematic theory of conic sections and named the ellipse, parabola and hyperbola.",
                  },
                  {
                    when: "1635",
                    who: (
                      <a className="text-blue" href={wiki("Bonaventura_Cavalieri")}>
                        Bonaventura Cavalieri
                      </a>
                    ),
                    what: "compared volumes by comparing their cross-sections.",
                  },
                  {
                    when: "1917",
                    who: (
                      <a className="text-blue" href={wiki("Johann_Radon")}>
                        Johann Radon
                      </a>
                    ),
                    what: "showed how measurements from many directions can rebuild an interior: the mathematics behind CT scans.",
                  },
                  {
                    when: "1970s",
                    who: (
                      <>
                        <a className="text-blue" href={wiki("Allan_MacLeod_Cormack")}>
                          Allan Cormack
                        </a>{" "}
                        and{" "}
                        <a className="text-blue" href={wiki("Godfrey_Hounsfield")}>
                          Godfrey Hounsfield
                        </a>
                      </>
                    ),
                    what: "developed computed tomography and shared the 1979 Nobel Prize in Physiology or Medicine.",
                  },
                  {
                    when: "2025",
                    who: "Marie-Charlotte Brandenburg and Chiara Meroni",
                    what: "classified the combinatorial types of cube slices up to dimension six.",
                  },
                ]}
              />
            </>
          }
        />
      </Section>

      <Section id="make" title="For educators & families">
        <div className="grid gap-5 md:grid-cols-2">
          <MakeCard title="Cross-section hunt">
            <p>Pairs or families · ages 10 to adult · 20 to 40 minutes · one device per pair and a pencil.</p>
            <p>
              Choose a target shape: triangle, square, pentagon, hexagon or ellipse. Predict which solid and which plane
              could produce it, sketch your prediction, then find a match in the lab. Finally, explain which faces or
              surfaces form each side of the boundary.
            </p>
            <p>
              Away from the screen, shape a cube from modelling clay and cut it with taut thread. Count the faces each
              slice meets.
            </p>
          </MakeCard>
          <MakeCard title="Count first, then name" tone="blue">
            <p>
              <strong>Connections:</strong> 2D and 3D geometry, polygons, symmetry, coordinate planes, conic sections,
              volume by slicing, conjecture, evidence and proof.
            </p>
            <p>
              <strong>Misconception to listen for:</strong> &ldquo;a slice of a cube must be a square or a
              rectangle.&rdquo; The shape of a slice need not match any face.
            </p>
            <p>
              <strong>Ask:</strong> Which faces did your plane cross? Could you make a slice with more sides than that?
            </p>
          </MakeCard>
          <MakeCard title="Print both pieces of any cut">
            <p>
              Move the plane in the lab, then download one STL file with both closed pieces side by side, each lying on
              its flat cut face. Check size, supports and thin features in your slicer before printing.
            </p>
          </MakeCard>
          <MakeCard title="The Sliced Cube Puzzle" badge={<ConceptBadge>Product concept</ConceptBadge>} tone="yellow">
            <p>
              One familiar solid. Six unexpected pieces. Take a 90 mm cube apart, discover the shapes inside, then find
              your way back to the beginning. An imagined product for the MoMath store.
            </p>
          </MakeCard>
        </div>
      </Section>

      <Section id="further" title="Go further" tone="mist">
        <ResourceGrid
          resources={[
            {
              title: "The Wall of Fire Theorem",
              by: "Jim Propp · MoMath Math Encounters · Video",
              description: "A museum question about successive cube slices leads to new mathematics.",
              href: "https://www.youtube.com/watch?index=24&list=PLBC7544C3215C63A0&v=10IH3ENwLAo",
            },
            {
              title: "Ring of Fire",
              by: "MoMath · Video",
              description: "Visitors use the related travelling exhibit to search for slices in five solids.",
              href: "https://www.youtube.com/watch?v=Sb4ZkJUB83I",
            },
            {
              title: "Cut the Cube",
              by: "University of Luxembourg · Interactive",
              description: "Investigate which polygons a cube can produce and explain them using its faces.",
              href: "https://math.uni.lu/olympiade/cutthecube/index.html",
            },
            {
              title: "Why slicing a cone gives an ellipse",
              by: "3Blue1Brown · Visual explanation",
              description: "Dandelin spheres show why the curve has the defining distance property of an ellipse.",
              href: "https://www.3blue1brown.com/lessons/dandelin-spheres/",
            },
            {
              title: "Ways to cross-section a cube",
              by: "Khan Academy · Video",
              description: "A slower route through triangles, quadrilaterals, pentagons and hexagons in a cube.",
              href: "https://www.khanacademy.org/math/geometry-home/geometry-volume-surface-area/cross-sections/v/ways-to-cut-a-cube",
            },
            {
              title: "Build a solid from slices",
              by: "John Sharp · Templates",
              description: "Printable sliceform templates turn intersecting flat sections into 3D forms.",
              href: "https://sliceforms.wordpress.com/2010/04/16/templates-for-downloading/",
            },
            {
              title: "Conic sections with laser light",
              by: "Swiss Science Center Technorama · Exhibit",
              description:
                "A rotating laser traces a cone while a screen reveals circles, ellipses, parabolas and hyperbolas.",
              href: "https://explorer.technorama.ch/en/exhibit/conic-sections-with-laser",
            },
            {
              title: "Determining volumes by slicing",
              by: "OpenStax Calculus · Textbook",
              description: "Thin cross-sections lead to the slicing, disc and washer methods for volume.",
              href: "https://openstax.org/books/calculus-volume-1/pages/6-2-determining-volumes-by-slicing",
            },
            {
              title: "Cube slicing in Rⁿ",
              by: "Keith Ball · Proceedings of the AMS · 1986",
              description: "The proof that no central slice of a unit cube has area or volume larger than √2.",
              href: "https://doi.org/10.1090/S0002-9939-1986-0840631-0",
            },
            {
              title: "Combinatorics of cube slices",
              by: "Brandenburg and Meroni · arXiv preprint · 2025",
              description: "A certified computation of the possible types of cube slices through dimension six.",
              href: "https://arxiv.org/abs/2510.09265",
              checked: "Dec 2026",
            },
          ]}
        />
      </Section>
    </>
  );
}
