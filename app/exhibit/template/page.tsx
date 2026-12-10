/*
 * EXHIBIT TEMPLATE
 *
 * Copy this folder with `npm run new-exhibit -- <slug>` rather than by hand.
 * Everything an exhibit owns lives in its folder:
 *
 *   app/exhibit/<slug>/
 *     exhibit.json      title, tagline, description, image: renders the hero,
 *                       the landing tile and the page metadata
 *     page.tsx          the page: composes shared sections (this file)
 *     Interactive.tsx   the central client-side experiment
 *     math.ts           pure mathematics, no UI
 *   public/exhibits/<slug>/
 *     thumbnail.svg     hero and tile image, plus any other static assets
 *
 * Shared building blocks come from "@/components". Do not edit shared
 * components from an exhibit change. Sections are a flexible structure:
 * delete any that do not earn their place for this topic.
 */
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

export default function TemplateExhibit() {
  return (
    <>
      {/* A. Exhibit opener: rendered entirely from exhibit.json. */}
      <ExhibitHero exhibit={info} />

      <TopicNav
        items={[
          { href: "#explore", label: "Try it" },
          { href: "#ponder", label: "Ponder" },
          { href: "#why", label: "Why it works" },
          { href: "#educators", label: "Educators & families" },
          { href: "#further", label: "Go further" },
        ]}
      />

      {/* C. Central interactive: Guided discovery → Explore & experiment. */}
      <Section id="explore" title="Try it" tone="blue">
        <Interactive />
      </Section>

      {/* C4. Questions to Ponder: Try it, hint, answer with reason, extension. */}
      <Section id="ponder" title="Questions to ponder">
        <Ponder
          items={[
            {
              question: "What do the first 100 odd numbers add up to?",
              tryIt: "Set the slider to a few values and look for the rule before you calculate.",
              hint: "How many dots along each side of the square?",
              answer: (
                <p className="m-0">
                  10,000. The first <Eq>n</Eq> odd numbers make an <Eq>n × n</Eq> square, so 100 of them make{" "}
                  <Eq>100² = 10,000</Eq>.
                </p>
              ),
              extension: "What do the first n even numbers add up to? Draw it.",
            },
            {
              question: "Is every square number a sum of consecutive odd numbers starting at 1?",
              answer: (
                <p className="m-0">
                  Yes. Peel the L-shapes off any <Eq>n × n</Eq> square, outermost first: their sizes are <Eq>2n − 1</Eq>
                  , <Eq>2n − 3</Eq>, …, <Eq>1</Eq>.
                </p>
              ),
            },
          ]}
        />
      </Section>

      {/* D. Why it works: three levels, at least one proof, a short human history. */}
      <Section id="why" title="Why it works" tone="mist">
        <WhyItWorks
          intuition={
            <p className="m-0">
              Each new odd number wraps an L-shape around the square you already have, and makes it one bigger in each
              direction.
            </p>
          }
          mechanism={
            <p className="m-0">
              Going from a <Eq>k × k</Eq> square to a <Eq>(k + 1) × (k + 1)</Eq> square adds{" "}
              <Eq>(k + 1)² − k² = 2k + 1</Eq> dots: exactly the next odd number.
            </p>
          }
          deeper={
            <p className="m-0">
              This is a proof by induction in pictures. The same idea, adding a layer and counting it, gives formulas
              for triangle numbers, cubes and higher-dimensional shapes.
            </p>
          }
          aside={
            <>
              <Panel label="Evidence or proof?">
                <p className="m-0">
                  The slider checks twelve cases. The L-shape argument covers every case at once. Keep that distinction
                  visible in every exhibit.
                </p>
              </Panel>
              <Timeline
                items={[
                  {
                    when: "about 500 BCE",
                    who: "Pythagoreans",
                    what: "arranged pebbles in figures and studied the numbers they made.",
                  },
                  {
                    when: "1225",
                    who: (
                      <a href="https://mathshistory.st-andrews.ac.uk/Biographies/Fibonacci/" className="text-blue">
                        Fibonacci
                      </a>
                    ),
                    what: "built squares from sums of odd numbers in his Book of Squares.",
                  },
                ]}
              />
            </>
          }
        />
      </Section>

      {/* E + F. For educators & families; take the idea home. */}
      <Section id="educators" title="For educators & families">
        <div className="grid gap-5 md:grid-cols-2">
          <MakeCard title="Build squares from L-shapes">
            <p className="m-0">Classroom investigation · ages 9+ · 20 minutes</p>
            <p className="m-0">
              One excellent investigation beats many overlapping lesson formats. Describe it here, with curriculum
              connections and a common misconception to listen for.
            </p>
          </MakeCard>
          <MakeCard
            title="Placeholder product concept"
            badge={<ConceptBadge>Product concept</ConceptBadge>}
            tone="gold"
          >
            <p className="m-0">
              Only include a product when it has a genuine mathematical connection. Label concepts clearly and send real
              purchases to the MoMath store.
            </p>
          </MakeCard>
        </div>
      </Section>

      {/* G. Go further: every resource says what it contributes. */}
      <Section id="further" title="Go further" tone="mist">
        <ResourceGrid
          resources={[
            {
              title: "MoMath exhibits",
              by: "National Museum of Mathematics",
              description: "The official list of exhibits at the museum in New York.",
              href: "https://momath.org/explore/exhibits/",
            },
          ]}
        />
      </Section>
    </>
  );
}
