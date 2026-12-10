/**
 * Shared MoMath Digital Annex components.
 *
 * Exhibits import everything they need from "@/components" and keep
 * their own logic, copy and assets inside app/exhibit/<slug>/. If an exhibit
 * needs something reusable that is missing here, add it here in a separate
 * change rather than styling it ad hoc in the exhibit.
 */
export { ExhibitName, Eq, ConceptBadge } from "./Typography";
export { ExhibitHero, Section, withExhibitName } from "./Layout";
export { TopicNav } from "./TopicNav";
export { LabCard, Stat, StatGrid, Pill, Segmented, Slider } from "./Lab";
export { WhyItWorks, Panel, Timeline, Ponder } from "./Explain";
export type { PonderItem } from "./Explain";
export { ResourceGrid, MakeCard } from "./Resources";
export type { Resource } from "./Resources";
