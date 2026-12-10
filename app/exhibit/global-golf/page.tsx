import {
  ConceptBadge,
  Eq,
  ExhibitHero,
  ExhibitName,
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
import Game from "./Game";

const info = exhibitJson as ExhibitInfo;

export const metadata = exhibitMetadata(info);

const bio = (slug: string) => `https://mathshistory.st-andrews.ac.uk/Biographies/${slug}/`;

export default function GlobalGolf() {
  return (
    <>
      <ExhibitHero exhibit={info} />

      <TopicNav
        items={[
          { href: "#play", label: "Play" },
          { href: "#ponder", label: "Ponder" },
          { href: "#why", label: "Why it works" },
          { href: "#make", label: "Educators & families" },
          { href: "#further", label: "Go further" },
        ]}
      />

      <Section id="play" title="Play" tone="blue">
        <Game />
        <p className="mt-4 text-xs text-ink-3">
          This game was designed for the digital annex. It shares its idea, not its software, with the exhibit at the
          museum. The Earth is treated as a perfect sphere.
        </p>
      </Section>

      <Section id="ponder" title="Questions to ponder">
        <Ponder
          items={[
            {
              question: "Is there any direction where a shot is straight on the globe and on the map?",
              tryIt: "Aim due north, then due south, then try a shot from a city on the equator.",
              answer: (
                <p className="m-0">
                  Yes: due north or due south from anywhere (along a meridian), and due east or west from a point on the
                  equator. Those are the only great circles that are also lines of constant compass heading, so they are
                  the only ones Mercator draws straight.
                </p>
              ),
            },
            {
              question: "You aimed due west from New York. Why didn't the ball stay on New York's latitude?",
              hint: "Would a pole-to-pole string pulled tight across the globe follow a circle of latitude?",
              answer: (
                <p className="m-0">
                  A ball keeps going straight ahead, which on a sphere means along a great circle: a circle whose centre
                  is the centre of the Earth. The 40th parallel is a smaller circle, so following it means turning
                  steadily toward the North Pole. A west-aimed shot only <em>starts</em> heading west, then drifts south
                  across the latitudes.
                </p>
              ),
            },
            {
              question: "What happens if you hit the ball 180° in any direction?",
              answer: (
                <p className="m-0">
                  It lands at the antipode, the point exactly opposite, about 20,015 km away, whichever way you aim.
                  Every great circle through a point also passes through its antipode. Hit it 360° and it comes back to
                  where it started.
                </p>
              ),
              extension: "Find a hole where two very different directions both reach the green.",
            },
            {
              question: "How much longer is the constant-compass route from New York to Beijing?",
              tryIt: "Tick Constant-compass route on hole 1 and compare the readouts.",
              answer: (
                <p className="m-0">
                  The shortest route is about 10,990 km. Holding one compass heading (just south of west) takes about
                  14,380 km, roughly 31% further.
                </p>
              ),
            },
          ]}
        />
      </Section>

      <Section id="why" title="Why it works" tone="mist">
        <WhyItWorks
          intuition={
            <p className="m-0">
              On a ball, &ldquo;straight ahead&rdquo; means a{" "}
              <strong className="font-medium text-ink">great circle</strong>: the line where a plane through the
              Earth&rsquo;s centre cuts the surface. Pull a string tight between two cities on a globe and it lies along
              one. A flat map cannot show every great circle as a straight line, so most of them come out curved.
            </p>
          }
          mechanism={
            <>
              <p className="m-0">
                Mercator&rsquo;s map puts longitude <Eq>λ</Eq> straight across and stretches latitude <Eq>φ</Eq> to{" "}
                <Eq>y = ln tan(π/4 + φ/2)</Eq>. Near latitude <Eq>φ</Eq> everything is magnified by <Eq>1 / cos φ</Eq>,
                the same amount in every direction, so angles are true and a constant compass heading draws a straight
                line. The price: the shortest routes, which change heading as they go, come out curved.
              </p>
              <p className="m-0">
                The game computes each swing exactly. From latitude <Eq>φ₁</Eq> on bearing <Eq>θ</Eq> for an arc{" "}
                <Eq>δ</Eq>: <Eq>sin φ₂ = sin φ₁ cos δ + cos φ₁ sin δ cos θ</Eq>.
              </p>
            </>
          }
          deeper={
            <>
              <p className="m-0">
                Great circles are the <strong className="font-medium text-ink">geodesics</strong> of the sphere: no
                shorter path joins two points. A proof sketch: any path between two points can be squashed onto the
                great circle through them, rotating each point about the axis perpendicular to that circle, without
                making it longer.
              </p>
              <p className="m-0">
                Gauss&rsquo;s <em>Theorema Egregium</em> (1827) shows why every flat map must distort something: a
                sphere has curvature that no bending can remove, so no map can keep all distances true.
              </p>
            </>
          }
          aside={
            <>
              <Panel label="Evidence or proof?" tone="blue">
                <p className="m-0">
                  The game shows that the shortest routes you find are curved on the map. That is evidence. The geodesic
                  argument and Gauss&rsquo;s theorem explain why it must be so for every map and every pair of cities.
                </p>
              </Panel>
              <Timeline
                items={[
                  {
                    when: "1537",
                    who: (
                      <a className="text-blue" href={bio("Nunes")}>
                        Pedro Nunes
                      </a>
                    ),
                    what: "shows that a constant compass heading is not a great circle: it spirals toward the pole.",
                  },
                  {
                    when: "1569",
                    who: (
                      <a className="text-blue" href={bio("Mercator")}>
                        Gerardus Mercator
                      </a>
                    ),
                    what: "publishes his world map for navigators.",
                  },
                  {
                    when: "1599",
                    who: (
                      <a className="text-blue" href={bio("Wright_Edward")}>
                        Edward Wright
                      </a>
                    ),
                    what: "explains the mathematics behind Mercator's spacing of latitudes.",
                  },
                  {
                    when: "1827",
                    who: (
                      <a className="text-blue" href={bio("Gauss")}>
                        Carl Friedrich Gauss
                      </a>
                    ),
                    what: "proves no flat map can keep distances true.",
                  },
                ]}
              />
            </>
          }
        />
      </Section>

      <Section id="make" title="For educators & families">
        <div className="grid gap-5 md:grid-cols-2">
          <MakeCard
            title="Put the flat map to the test"
            actions={
              <>
                <a
                  href="/exhibits/global-golf/paper-globe-gores.png"
                  download
                  className="rounded-lg bg-burgundy px-5 py-3 text-sm font-medium text-white hover:bg-burgundy-700"
                >
                  Paper globe: twelve gores
                </a>
                <a
                  href="/exhibits/global-golf/mercator-course-map.png"
                  download
                  className="rounded-lg border border-[#b6c6d2] px-5 py-3 text-sm font-medium text-blue hover:bg-blue-50"
                >
                  Mercator map with both routes
                </a>
              </>
            }
          >
            <p className="m-0">
              Print twelve gores and tape them into a paper globe (no printer? use an orange, a marker and a piece of
              string). Pull a string tight between two cities on the paper globe to find the shortest route. Copy that
              route, city by city, onto the flat map. Is it still straight? Now draw the straight line on the map and
              copy it back onto the globe.
            </p>
          </MakeCard>
          <MakeCard
            title="The Great Circle Globe & Map set"
            tone="gold"
            badge={<ConceptBadge>Product concept</ConceptBadge>}
          >
            <p className="m-0">
              An imagined MoMath set: a wipe-clean globe, a matching map mat, a cord marked in degrees, and course cards
              for <ExhibitName>Global Golf</ExhibitName> at the table. Not yet for sale; see{" "}
              <a href="https://shop.momath.org/" className="text-blue" target="_blank" rel="noopener noreferrer">
                MoMath&rsquo;s existing store
              </a>
              .
            </p>
          </MakeCard>
        </div>
      </Section>

      <Section id="further" title="Go further" tone="mist">
        <ResourceGrid
          resources={[
            {
              title: "Peeling the World: A plane way to look at spheres",
              by: "David Swart · Math Encounters, MoMath · 2014",
              description: "How a sphere's surface can be flattened, and what map-makers give up when they do it.",
              href: "https://www.youtube.com/watch?v=sXgJSqRWOTo",
            },
            {
              title: "Infinitesimally Similar: The art and science of conformal mapping",
              by: "Akshay Venkatesh · Math Encounters, MoMath · 2025",
              description: "Maps like Mercator's that keep shapes true up close, from map-making into art and science.",
              href: "https://www.youtube.com/watch?v=t7k84dXKsEw",
            },
            {
              title: "Great-circle navigation",
              by: "Wikipedia · Reference",
              description: "The formulas behind flight paths, and why long-haul routes arc toward the poles.",
              href: "https://en.wikipedia.org/wiki/Great-circle_navigation",
            },
          ]}
        />
      </Section>
    </>
  );
}
