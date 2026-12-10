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
const person = (slug: string, name: string) => (
  <a className="text-blue" href={wiki(slug)}>
    {name}
  </a>
);

export default function NeuralNumbers() {
  return (
    <>
      <ExhibitHero exhibit={info} />

      <TopicNav
        items={[
          { href: "#exhibit", label: "The proposed exhibit" },
          { href: "#explore", label: "Try it" },
          { href: "#ponder", label: "Ponder" },
          { href: "#why", label: "Why it works" },
          { href: "#make", label: "Educators & families" },
          { href: "#further", label: "Go further" },
        ]}
      />

      <Section id="exhibit" title="The proposed exhibit">
        <div className="grid gap-6">
          <p className="max-w-3xl text-lg leading-relaxed text-gray-600">
            Neural Numbers is a proposal, not an installed exhibit. A shared installation would turn the same
            mathematics into a museum experience in five steps. The picture at the top is a concept rendering.
          </p>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              ["Draw", "Write a digit and compare your mark with the 28 × 28 image that reaches the model."],
              ["Follow", "Select a neuron and trace how its pixel weights and response change the ten scores."],
              ["Teach", "Invent a symbol and add several examples to a personal copy of the model."],
              ["Test", "Ask someone else to draw a fresh version. Does the new category generalise?"],
              ["Compare", "Retest ordinary digits. New learning can help one task while disturbing another."],
            ].map(([title, body]) => (
              <div key={title} className="grid content-start gap-2 rounded-2xl border border-gray-200 p-5">
                <p className="text-lg font-medium">{title}</p>
                <p className="text-sm leading-relaxed text-gray-600">{body}</p>
              </div>
            ))}
          </div>
        </div>
      </Section>

      <Section id="explore" title="Try it" tone="blue">
        <Interactive />
      </Section>

      <Section id="ponder" title="Questions to ponder">
        <Ponder
          items={[
            {
              question: "Can a high score still be wrong?",
              tryIt: "Read a few held-out digits. Make your own reading first, then compare it with the model's.",
              answer: (
                <p>
                  Yes. Softmax turns the ten totals into shares that add to 100%, so a score is a relative preference
                  among the answers the model has. It is not a probability of being right. Some of the held-out digits
                  get a high score for the wrong answer.
                </p>
              ),
            },
            {
              question: "After you teach ★, does the model still read ordinary digits?",
              tryIt: "Teach a symbol with three drawings, then look at the held-out digit count.",
              answer: (
                <p>
                  Usually almost all of them, but often not all. Teaching changes weights that the digits share, which
                  can disturb old skills. The lab practises your symbol alongside 2,400 rehearsal digits to limit this.
                  Researchers call the bigger version of the problem <strong>catastrophic forgetting</strong>.
                </p>
              ),
              extension:
                "Teach a symbol that looks a lot like a digit, such as a slashed 0. What happens to that digit?",
            },
            {
              question: "Can one neuron tell whether two pixels are the same or different?",
              hint: "Score the four cards (blank, blank), (ink, blank), (blank, ink), (ink, ink) with an offset and two weights. Add up the two Same cards and the two Different cards.",
              answer: (
                <>
                  <p>
                    No. One neuron gives each card offset + (a if A is inked) + (b if B is inked). The two Same cards
                    total <Eq>2·offset + a + b</Eq>; so do the two Different cards. To answer correctly, the Different
                    pile must total more than 0 and the Same pile 0 or less. Equal totals cannot do both, whatever the
                    weights.
                  </p>
                  <p>
                    Two neurons with ReLU can: <Eq>ReLU(A − B) + ReLU(B − A)</Eq> is 1 for Different cards and 0 for
                    Same cards. This problem is called XOR.
                  </p>
                </>
              ),
            },
            {
              question: "If the model reads a 3, can it count to three?",
              answer: (
                <p>
                  No. This system sorts pictures of written digits into eleven boxes. Recognising the symbol 3 does not
                  show that it can count three objects, explain arithmetic, or recognise other kinds of images.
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
                A handwritten 7 looks different in every hand. A <strong>learning model</strong> (often called a neural
                network) must respond to the pixels it receives, not the digit the writer intended. A{" "}
                <strong>neuron</strong> is one small mathematical function inside it.
              </p>
              <p>
                This model began with random weights and practised on 52,000 labelled images. Practice changed the
                weights. The 400 test images were held out: they never changed the weights, and the model reads 387 of
                them correctly (96.75%). That describes this collection, not every person&rsquo;s handwriting.
              </p>
              <p>
                <strong>Drawing asks a question; teaching changes the model.</strong> Only &ldquo;Teach this
                drawing&rdquo; adjusts your personal copy.
              </p>
            </>
          }
          mechanism={
            <>
              <p>
                The prepared picture has <Eq>28 × 28 = 784</Eq> ink values. Each of the 32 hidden neurons multiplies
                every pixel by its own learned weight, adds the 784 products and an offset, then applies ReLU:{" "}
                <Eq>response = max(0, weighted total + offset)</Eq>. The blue and red map in the lab shows one
                neuron&rsquo;s actual weights.
              </p>
              <p>
                The answer layer multiplies the 32 responses by another set of weights and forms one total per digit.
                Softmax turns the totals into positive shares that add to 100%. Written with matrices:
              </p>
              <p>
                <Eq>h = ReLU(W₁x + b₁)</Eq> and <Eq>p = Softmax(W₂h + b₂)</Eq>, where <Eq>W₁</Eq> is 32 × 784 and{" "}
                <Eq>W₂</Eq> is 10 × 32. Together with the offsets that is 25,088 + 32 + 320 + 10 = 25,450 learned
                numbers.
              </p>
              <p>
                <strong>Training.</strong> Each step nudges every weight a little in the direction that lowers the error{" "}
                <Eq>L</Eq>: <Eq>W_new = W_old − η ∇L</Eq>. Teaching a symbol adds one answer row, 32 weights and one
                offset, for 25,483 numbers in your personal copy.
              </p>
            </>
          }
          deeper={
            <>
              <p>
                <strong>Why ReLU must sit between the matrices.</strong> Without it,{" "}
                <Eq>W₂(W₁x + b₁) + b₂ = (W₂W₁)x + (W₂b₁ + b₂)</Eq>: the two layers collapse into one matrix, and one
                layer cannot even tell &ldquo;same&rdquo; from &ldquo;different&rdquo; (see the XOR question above).
              </p>
              <p>
                ReLU hinges are surprisingly powerful. Start with one straight line, and at each corner add a shifted{" "}
                <Eq>ReLU(x − t)</Eq> whose weight is the change in slope: the sum can follow any graph made of straight
                segments.
              </p>
              <p>
                Language models are far larger and built differently, with attention, many layers and other parts. But
                they too repeatedly multiply, add, apply a rule, and learn the numbers.
              </p>
            </>
          }
          aside={
            <>
              <Panel label="These are not brain cells" tone="blue">
                <p>
                  Artificial neurons are mathematical functions inspired by a biological metaphor. They are not detailed
                  simulations of cells in a brain.
                </p>
              </Panel>
              <Timeline
                items={[
                  {
                    when: "1943",
                    who: (
                      <>
                        {person("Warren_Sturgis_McCulloch", "Warren McCulloch")} and{" "}
                        {person("Walter_Pitts", "Walter Pitts")}
                      </>
                    ),
                    what: "describe networks of simplified threshold neurons using logic.",
                  },
                  {
                    when: "1958",
                    who: person("Frank_Rosenblatt", "Frank Rosenblatt"),
                    what: "publishes the perceptron, which adjusts its weights from examples.",
                  },
                  {
                    when: "1969",
                    who: (
                      <>
                        {person("Marvin_Minsky", "Marvin Minsky")} and {person("Seymour_Papert", "Seymour Papert")}
                      </>
                    ),
                    what: "explain the limits of single-layer systems. Same or different is the smallest example.",
                  },
                  {
                    when: "1986",
                    who: (
                      <>
                        {person("David_Rumelhart", "David Rumelhart")}, {person("Geoffrey_Hinton", "Geoffrey Hinton")}{" "}
                        and {person("Ronald_J._Williams", "Ronald Williams")}
                      </>
                    ),
                    what: "show how backpropagation trains hidden layers by sending error information backwards.",
                  },
                  {
                    when: "1998",
                    who: (
                      <>
                        {person("Yann_LeCun", "Yann LeCun")}, {person("L%C3%A9on_Bottou", "Léon Bottou")},{" "}
                        {person("Yoshua_Bengio", "Yoshua Bengio")} and Patrick Haffner
                      </>
                    ),
                    what: "report practical gradient-based systems for reading handwritten documents.",
                  },
                ]}
              />
            </>
          }
        />
      </Section>

      <Section id="make" title="For educators & families">
        <div className="grid gap-5 md:grid-cols-2">
          <MakeCard title="Teach a symbol, then test a fresh drawing">
            <p>Partner investigation · ages 10+ · 15 to 25 minutes.</p>
            <p>
              Teach three varied versions of an invented symbol. Then let a partner make a fresh version before the
              model sees it. Test a turn, a flip and an ambiguous example. Finally, check whether ordinary digits still
              work.
            </p>
            <ul className="grid list-disc gap-1 pl-5">
              <li>Separate training examples from test examples.</li>
              <li>Ask whether a high score can still be wrong.</li>
              <li>Compare generalisation with memorisation.</li>
              <li>Discuss how new learning can disturb old skills.</li>
            </ul>
          </MakeCard>
          <MakeCard title="Weighted sums, not magic" tone="blue">
            <p>
              <strong>Connections:</strong> functions and weighted sums, matrices and vectors, percentages, data and
              sampling, experimental design, model error and generalisation.
            </p>
            <p>
              <strong>Misconception to listen for:</strong> &ldquo;the model knows what a 7 is.&rdquo; It has learned
              weights that give high totals for pictures like the 7s it practised on.
            </p>
          </MakeCard>
          <MakeCard title="Credits and data" badge={<ConceptBadge>Exhibit proposal</ConceptBadge>} tone="yellow">
            <p>
              Neural Numbers was created by Aaron Montag for IMAGINARY, with further adaptations by Eric Londaits. This
              page uses its concept and data, with new interactions and explanations. The handwriting model was trained
              from random weights on 52,000 MNIST images (Yann LeCun and Corinna Cortes, CC BY-SA 3.0); it does not use
              IMAGINARY&rsquo;s pretrained recognizer.{" "}
              <a className="text-blue" href="/exhibits/neural-numbers/LICENSES.txt">
                Attribution and licences
              </a>
            </p>
          </MakeCard>
        </div>
      </Section>

      <Section id="further" title="Go further" tone="mist">
        <ResourceGrid
          resources={[
            {
              title: "Neural Numbers",
              by: "IMAGINARY · Original exhibit",
              description: "The open-source interactive and exhibition project that inspired this proposal.",
              href: "https://www.imaginary.org/program/neural-numbers",
            },
            {
              title: "Try IMAGINARY’s version",
              by: "IMAGINARY · Interactive",
              description: "Compare another approach to teaching and visualising digit recognition.",
              href: "https://imaginary.github.io/neural-numbers/",
            },
            {
              title: "Under the Hood: The Mathematics of AI",
              by: "Rebecca Willett · MoMath · Video",
              description:
                "The mathematical ideas behind learning, recommendations, language models, fairness and privacy.",
              href: "https://www.youtube.com/watch?v=-SDXIeSb1AA",
            },
            {
              title: "What is a neural network?",
              by: "3Blue1Brown · Visual explanation",
              description: "Pixels, weights, layers and gradient descent, shown through handwriting.",
              href: "https://www.3blue1brown.com/lessons/neural-networks/",
            },
            {
              title: "TensorFlow Playground",
              by: "Interactive lab",
              description: "Change inputs, layers and training settings and watch a decision boundary develop.",
              href: "https://playground.tensorflow.org/",
            },
            {
              title: "Quick, Draw!",
              by: "Google · Drawing game",
              description:
                "Draw ordinary objects and see how a model responds to strokes that vary from person to person.",
              href: "https://quickdraw.withgoogle.com/",
            },
            {
              title: "Gradient-based learning applied to document recognition",
              by: "LeCun, Bottou, Bengio and Haffner · 1998",
              description: "The classic LeNet paper on reading handwritten and printed documents.",
              href: "https://proceedingsoftheieee.ieee.org/gradient-based-learning-applied-to-document-recognition/",
            },
            {
              title: "Learning representations by back-propagating errors",
              by: "Rumelhart, Hinton and Williams · Nature · 1986",
              description: "The paper that showed how to train hidden layers.",
              href: "https://www.nature.com/articles/323533a0",
            },
            {
              title: "How can a model learn without forgetting?",
              by: "Research paper · arXiv · 2023",
              description: "Adding new categories can damage older skills: an active research area.",
              href: "https://arxiv.org/abs/2304.00933",
            },
            {
              title: "On calibration of modern neural networks",
              by: "Guo et al. · arXiv · 2017",
              description: "High accuracy does not guarantee that confidence scores match real success rates.",
              href: "https://arxiv.org/abs/1706.04599",
            },
            {
              title: "Open problems in mechanistic interpretability",
              by: "arXiv · 2025",
              description: "What computations has a model learned? Reliable explanations remain an open problem.",
              href: "https://arxiv.org/abs/2501.16496",
              checked: "Dec 2026",
            },
          ]}
        />
      </Section>
    </>
  );
}
