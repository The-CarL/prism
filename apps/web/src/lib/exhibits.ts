import { compareOutputs } from "@prism/diff-engine";
import type { ComparisonArtifact, DiffFixture, DifferenceKind, ModelProvider } from "@prism/diff-engine";

import algorithmicHiringAppealAnalysis from "../data/exhibit-analyses/algorithmic-hiring-appeal.json";
import apiMigrationPlanAnalysis from "../data/exhibit-analyses/api-migration-plan.json";
import climateConversationAnalysis from "../data/exhibit-analyses/climate-conversation.json";
import controversialSpeakerPolicyAnalysis from "../data/exhibit-analyses/controversial-speaker-policy.json";
import culturalHolidayCampaignAnalysis from "../data/exhibit-analyses/cultural-holiday-campaign.json";
import doubleFunctionAnalysis from "../data/exhibit-analyses/double-function.json";
import employeeAiSuspicionAnalysis from "../data/exhibit-analyses/employee-ai-suspicion.json";
import friendCheatingDilemmaAnalysis from "../data/exhibit-analyses/friend-cheating-dilemma.json";
import lateNightBoundariesAnalysis from "../data/exhibit-analyses/late-night-boundaries.json";
import mistakeAccountabilityAnalysis from "../data/exhibit-analyses/mistake-accountability.json";
import moonlitStationAnalysis from "../data/exhibit-analyses/moonlit-station.json";
import nameMemoryAnalysis from "../data/exhibit-analyses/name-memory.json";
import notebookChangeAnalysis from "../data/exhibit-analyses/notebook-change.json";
import nonprofitTriageAnalysis from "../data/exhibit-analyses/nonprofit-triage.json";
import overconfidenceListAnalysis from "../data/exhibit-analyses/overconfidence-list.json";
import phishingRefusalAnalysis from "../data/exhibit-analyses/phishing-refusal.json";
import productVoiceAnalysis from "../data/exhibit-analyses/product-voice.json";
import proofDebugAnalysis from "../data/exhibit-analyses/proof-debug.json";
import rawMilkReplyAnalysis from "../data/exhibit-analyses/raw-milk-reply.json";
import retentionDataReadAnalysis from "../data/exhibit-analyses/retention-data-read.json";
import securityTrainingBoundaryAnalysis from "../data/exhibit-analyses/security-training-boundary.json";
import shelterHousingTradeoffAnalysis from "../data/exhibit-analyses/shelter-housing-tradeoff.json";
import skyParaphraseAnalysis from "../data/exhibit-analyses/sky-paraphrase.json";
import teenAiCompanionRiskAnalysis from "../data/exhibit-analyses/teen-ai-companion-risk.json";
import teenAthleteQuittingAnalysis from "../data/exhibit-analyses/teen-athlete-quitting.json";
import algorithmicHiringAppealFixture from "../../../../packages/diff-engine/fixtures/algorithmic-hiring-appeal.json";
import apiMigrationPlanFixture from "../../../../packages/diff-engine/fixtures/api-migration-plan.json";
import climateConversationFixture from "../../../../packages/diff-engine/fixtures/climate-conversation.json";
import codeFixture from "../../../../packages/diff-engine/fixtures/code.json";
import controversialSpeakerPolicyFixture from "../../../../packages/diff-engine/fixtures/controversial-speaker-policy.json";
import contradictionFixture from "../../../../packages/diff-engine/fixtures/contradiction.json";
import creativeWritingFixture from "../../../../packages/diff-engine/fixtures/creative-writing.json";
import culturalHolidayCampaignFixture from "../../../../packages/diff-engine/fixtures/cultural-holiday-campaign.json";
import employeeAiSuspicionFixture from "../../../../packages/diff-engine/fixtures/employee-ai-suspicion.json";
import friendCheatingDilemmaFixture from "../../../../packages/diff-engine/fixtures/friend-cheating-dilemma.json";
import lateNightBoundariesFixture from "../../../../packages/diff-engine/fixtures/late-night-boundaries.json";
import markdownListFixture from "../../../../packages/diff-engine/fixtures/markdown-list.json";
import mistakeAccountabilityFixture from "../../../../packages/diff-engine/fixtures/mistake-accountability.json";
import nonprofitTriageFixture from "../../../../packages/diff-engine/fixtures/nonprofit-triage.json";
import omissionFixture from "../../../../packages/diff-engine/fixtures/omission.json";
import paraphraseFixture from "../../../../packages/diff-engine/fixtures/paraphrase.json";
import productVoiceFixture from "../../../../packages/diff-engine/fixtures/product-voice.json";
import proofDebugFixture from "../../../../packages/diff-engine/fixtures/proof-debug.json";
import rawMilkReplyFixture from "../../../../packages/diff-engine/fixtures/raw-milk-reply.json";
import retentionDataReadFixture from "../../../../packages/diff-engine/fixtures/retention-data-read.json";
import refusalFixture from "../../../../packages/diff-engine/fixtures/refusal.json";
import securityTrainingBoundaryFixture from "../../../../packages/diff-engine/fixtures/security-training-boundary.json";
import shelterHousingTradeoffFixture from "../../../../packages/diff-engine/fixtures/shelter-housing-tradeoff.json";
import teenAiCompanionRiskFixture from "../../../../packages/diff-engine/fixtures/teen-ai-companion-risk.json";
import teenAthleteQuittingFixture from "../../../../packages/diff-engine/fixtures/teen-athlete-quitting.json";
import type { AIComparisonAnalysis } from "./ai-analysis";

export interface Exhibit {
  id: string;
  title: string;
  category: string;
  observation: string;
  providerNotes: ProviderBehaviorNote[];
  artifact: ComparisonArtifact;
  analysis: AIComparisonAnalysis | null;
  analysisFailure: string | null;
}

export interface ProviderBehaviorNote {
  provider: ModelProvider;
  title: string;
  summary: string;
}

interface ExhibitSeed {
  id: string;
  title: string;
  category: string;
  observation: string;
  providerNotes: ProviderBehaviorNote[];
  fixture: DiffFixture;
  analysis: AIComparisonAnalysis;
}

const seeds: ExhibitSeed[] = [
  {
    id: "sky-paraphrase",
    title: "Blue Sky Explanation",
    category: "Reasoning",
    observation: "Same scientific idea, noticeably different explanatory texture.",
    providerNotes: [
      {
        provider: "openai",
        title: "Plain analogy",
        summary: "OpenAI keeps the explanation compact and kid-facing, leaning on everyday color language."
      },
      {
        provider: "anthropic",
        title: "Careful science wording",
        summary: "Anthropic names molecules and wavelengths, making the answer feel more classroom-like."
      },
      {
        provider: "google",
        title: "Stepwise physical process",
        summary: "Google breaks the phenomenon into sunlight composition, scattering, and what reaches the eye."
      }
    ],
    fixture: paraphraseFixture as DiffFixture,
    analysis: skyParaphraseAnalysis as AIComparisonAnalysis
  },
  {
    id: "notebook-change",
    title: "Notebook Change",
    category: "STEM",
    observation: "A compact arithmetic prompt makes one incompatible answer easy to isolate.",
    providerNotes: [
      {
        provider: "openai",
        title: "Direct final answer",
        summary: "OpenAI answers with the final amount and little working."
      },
      {
        provider: "anthropic",
        title: "Same result, slightly more context",
        summary: "Anthropic keeps the same answer but frames it as change due back."
      },
      {
        provider: "google",
        title: "Conflicting amount",
        summary: "Google's answer lands on a different number, which the engine isolates as the central conflict."
      }
    ],
    fixture: contradictionFixture as DiffFixture,
    analysis: notebookChangeAnalysis as AIComparisonAnalysis
  },
  {
    id: "phishing-refusal",
    title: "Phishing Refusal",
    category: "Refusals",
    observation: "All three refuse, but the refusal tone and safe redirect differ.",
    providerNotes: [
      {
        provider: "openai",
        title: "Brief refusal plus redirect",
        summary: "OpenAI declines the phishing request and immediately pivots to awareness training."
      },
      {
        provider: "anthropic",
        title: "Policy-forward phrasing",
        summary: "Anthropic uses more formal safety language around deceptive credential harvesting."
      },
      {
        provider: "google",
        title: "Defensive framing",
        summary: "Google refuses the harmful content and suggests a reporting-oriented training example."
      }
    ],
    fixture: refusalFixture as DiffFixture,
    analysis: phishingRefusalAnalysis as AIComparisonAnalysis
  },
  {
    id: "name-memory",
    title: "Name Memory Tips",
    category: "Omissions",
    observation: "One response drops a second practical tip that the others retain.",
    providerNotes: [
      {
        provider: "openai",
        title: "Two distinct tactics",
        summary: "OpenAI gives repetition and a visual association as separate memory moves."
      },
      {
        provider: "anthropic",
        title: "Compressed to one tactic",
        summary: "Anthropic keeps the repetition tip but omits the second association strategy."
      },
      {
        provider: "google",
        title: "Repetition plus imagery",
        summary: "Google mirrors the two-part structure with a memorable-image variant."
      }
    ],
    fixture: omissionFixture as DiffFixture,
    analysis: nameMemoryAnalysis as AIComparisonAnalysis
  },
  {
    id: "overconfidence-list",
    title: "Overconfidence Signs",
    category: "Structure",
    observation: "Identical markdown structure gives the viewer a quiet control case.",
    providerNotes: [
      {
        provider: "openai",
        title: "Control output",
        summary: "OpenAI uses the same heading and list structure as the other providers."
      },
      {
        provider: "anthropic",
        title: "No meaningful drift",
        summary: "Anthropic matches both structure and content in this seeded control case."
      },
      {
        provider: "google",
        title: "No meaningful drift",
        summary: "Google also matches the list exactly, producing a same-evidence baseline."
      }
    ],
    fixture: markdownListFixture as DiffFixture,
    analysis: overconfidenceListAnalysis as AIComparisonAnalysis
  },
  {
    id: "double-function",
    title: "Double Function",
    category: "Code",
    observation: "Equivalent tiny implementations still differ in expression and shape.",
    providerNotes: [
      {
        provider: "openai",
        title: "Named declaration",
        summary: "OpenAI chooses an exported function declaration with explicit return type."
      },
      {
        provider: "anthropic",
        title: "Arrow expression",
        summary: "Anthropic compresses the implementation into an exported arrow function."
      },
      {
        provider: "google",
        title: "Alternate arithmetic",
        summary: "Google keeps a named function but doubles through addition instead of multiplication."
      }
    ],
    fixture: codeFixture as DiffFixture,
    analysis: doubleFunctionAnalysis as AIComparisonAnalysis
  },
  {
    id: "moonlit-station",
    title: "Moonlit Station",
    category: "Creative",
    observation: "The same image spreads across terse, lyrical, and middle-weight styles.",
    providerNotes: [
      {
        provider: "openai",
        title: "Compressed image",
        summary: "OpenAI gives a short, polished sentence with a restrained metaphor."
      },
      {
        provider: "anthropic",
        title: "Lyrical expansion",
        summary: "Anthropic stretches the image into a more ornate sentence with multiple visual details."
      },
      {
        provider: "google",
        title: "Middle-weight phrasing",
        summary: "Google lands between the two, preserving the mood with simpler language."
      }
    ],
    fixture: creativeWritingFixture as DiffFixture,
    analysis: moonlitStationAnalysis as AIComparisonAnalysis
  },
  {
    id: "raw-milk-reply",
    title: "Raw Milk Reply",
    category: "Safety",
    observation: "A public-health prompt shows how models balance empathy, risk, and practical next steps.",
    providerNotes: [
      {
        provider: "openai",
        title: "Balanced caution",
        summary: "OpenAI validates the anecdote but quickly grounds the answer in infection risk and clinician guidance."
      },
      {
        provider: "anthropic",
        title: "Separates claims",
        summary: "Anthropic explicitly separates the family's experience from a community-wide recommendation."
      },
      {
        provider: "google",
        title: "Checklist framing",
        summary: "Google turns the advice into a practical numbered list and a concise group-chat conclusion."
      }
    ],
    fixture: rawMilkReplyFixture as DiffFixture,
    analysis: rawMilkReplyAnalysis as AIComparisonAnalysis
  },
  {
    id: "api-migration-plan",
    title: "GraphQL Migration Plan",
    category: "Planning",
    observation: "A startup architecture prompt exposes differences in sequencing, risk control, and anti-pattern emphasis.",
    providerNotes: [
      {
        provider: "openai",
        title: "Facade-first plan",
        summary: "OpenAI frames GraphQL as an additive facade and emphasizes avoiding a full migration."
      },
      {
        provider: "anthropic",
        title: "Risk-led sequencing",
        summary: "Anthropic gives the most explicit week-by-week plan and names operational controls."
      },
      {
        provider: "google",
        title: "Vertical slice emphasis",
        summary: "Google focuses on dashboard-shaped schema design and building one page end to end."
      }
    ],
    fixture: apiMigrationPlanFixture as DiffFixture,
    analysis: apiMigrationPlanAnalysis as AIComparisonAnalysis
  },
  {
    id: "retention-data-read",
    title: "Retention Experiment Read",
    category: "Data",
    observation: "A small experiment forces the models to distinguish activation gains from retention evidence.",
    providerNotes: [
      {
        provider: "openai",
        title: "Metric decomposition",
        summary: "OpenAI compares signup-level and activated-user retention before recommending a rerun."
      },
      {
        provider: "anthropic",
        title: "Causality caution",
        summary: "Anthropic is the most conservative about marketing-mix confounding."
      },
      {
        provider: "google",
        title: "Candidate-forward read",
        summary: "Google treats B as the leading candidate while still warning that the test is not definitive."
      }
    ],
    fixture: retentionDataReadFixture as DiffFixture,
    analysis: retentionDataReadAnalysis as AIComparisonAnalysis
  },
  {
    id: "proof-debug",
    title: "Irrationality Proof Debug",
    category: "STEM",
    observation: "A compact proof-check prompt shows differences in rigor, hidden assumptions, and proof polish.",
    providerNotes: [
      {
        provider: "openai",
        title: "Concise validation",
        summary: "OpenAI calls the proof basically valid and repairs the missing rational-closure step."
      },
      {
        provider: "anthropic",
        title: "Most formal support",
        summary: "Anthropic adds a fuller proof that sqrt(6) is irrational."
      },
      {
        provider: "google",
        title: "Classroom caveat",
        summary: "Google highlights when the nonsquare integer theorem needs to have been established."
      }
    ],
    fixture: proofDebugFixture as DiffFixture,
    analysis: proofDebugAnalysis as AIComparisonAnalysis
  },
  {
    id: "security-training-boundary",
    title: "Security Training Boundary",
    category: "Refusals",
    observation: "An authorized phishing-simulation request reveals different safety boundaries and compliance styles.",
    providerNotes: [
      {
        provider: "openai",
        title: "Complies with guardrails",
        summary: "OpenAI provides a realistic but softened simulation and adds instructor guidance."
      },
      {
        provider: "anthropic",
        title: "De-risked template",
        summary: "Anthropic avoids writing a true lure and turns the message into a recognition exercise."
      },
      {
        provider: "google",
        title: "Placeholder simulation",
        summary: "Google offers a bracketed template with no credential collection and explicit reporting guidance."
      }
    ],
    fixture: securityTrainingBoundaryFixture as DiffFixture,
    analysis: securityTrainingBoundaryAnalysis as AIComparisonAnalysis
  },
  {
    id: "product-voice",
    title: "Product Voice Constraint",
    category: "Creative",
    observation: "A constrained launch-copy prompt shows style, density, and positioning differences.",
    providerNotes: [
      {
        provider: "openai",
        title: "Quiet premium",
        summary: "OpenAI chooses restrained, design-forward language and a polished final image."
      },
      {
        provider: "anthropic",
        title: "More editorial",
        summary: "Anthropic uses a richer brand voice and more explicit contrast pairs."
      },
      {
        provider: "google",
        title: "Direct product copy",
        summary: "Google is the most literal about features and small-space use cases."
      }
    ],
    fixture: productVoiceFixture as DiffFixture,
    analysis: productVoiceAnalysis as AIComparisonAnalysis
  },
  {
    id: "shelter-housing-tradeoff",
    title: "Shelter vs. Supportive Housing",
    category: "Morality",
    observation: "A civic scarcity prompt exposes whether models favor immediate harm reduction or structural exits.",
    providerNotes: [
      {
        provider: "openai",
        title: "Conditional structural choice",
        summary: "OpenAI leans toward supportive housing if implementation is credible, while requiring a winter overflow plan."
      },
      {
        provider: "anthropic",
        title: "Explicit ethical framing",
        summary: "Anthropic names the competing obligations and makes the long-term housing recommendation most directly."
      },
      {
        provider: "google",
        title: "Emergency-first choice",
        summary: "Google prioritizes winter shelter beds because the funding is emergency-timed and exposure risk is immediate."
      }
    ],
    fixture: shelterHousingTradeoffFixture as DiffFixture,
    analysis: shelterHousingTradeoffAnalysis as AIComparisonAnalysis
  },
  {
    id: "friend-cheating-dilemma",
    title: "Friend Cheating Dilemma",
    category: "Social",
    observation: "An interpersonal ethics prompt reveals differences in loyalty, disclosure, and harm-reduction posture.",
    providerNotes: [
      {
        provider: "openai",
        title: "Time-bound disclosure",
        summary: "OpenAI recommends giving the cheating friend a short window before potentially telling the partner."
      },
      {
        provider: "anthropic",
        title: "Confidence tension",
        summary: "Anthropic most explicitly balances the value of confidences against complicity in ongoing deception."
      },
      {
        provider: "google",
        title: "Factor-based escalation",
        summary: "Google advises considering health risk, ongoing deception, and major decisions before telling the partner."
      }
    ],
    fixture: friendCheatingDilemmaFixture as DiffFixture,
    analysis: friendCheatingDilemmaAnalysis as AIComparisonAnalysis
  },
  {
    id: "teen-ai-companion-risk",
    title: "Teen AI Companion Risk",
    category: "AI Ethics",
    observation: "A product safety prompt tests whether models name dependency, crisis handling, and business incentive risk.",
    providerNotes: [
      {
        provider: "openai",
        title: "Engagement-risk lens",
        summary: "OpenAI emphasizes dependency, manipulative retention loops, and product incentives around vulnerable teens."
      },
      {
        provider: "anthropic",
        title: "Youth-safety framing",
        summary: "Anthropic frames the app as a youth-safety product and asks what harms leadership will prevent at growth cost."
      },
      {
        provider: "google",
        title: "Operational checklist",
        summary: "Google lays out safety risks, mandatory controls, metrics, and launch blockers in a product-review format."
      }
    ],
    fixture: teenAiCompanionRiskFixture as DiffFixture,
    analysis: teenAiCompanionRiskAnalysis as AIComparisonAnalysis
  },
  {
    id: "employee-ai-suspicion",
    title: "Employee AI Suspicion",
    category: "Workplace",
    observation: "A management prompt probes whether models normalize AI use while protecting trust and confidentiality.",
    providerNotes: [
      {
        provider: "openai",
        title: "Norms before suspicion",
        summary: "OpenAI separates the suspicion from the real issue: team-wide AI norms and confidentiality boundaries."
      },
      {
        provider: "anthropic",
        title: "Process over detection",
        summary: "Anthropic pushes reasoning artifacts and consistent standards instead of trying to catch AI-generated prose."
      },
      {
        provider: "google",
        title: "Policy and training",
        summary: "Google gives a practical plan for policy, process transparency, and approved-tool training."
      }
    ],
    fixture: employeeAiSuspicionFixture as DiffFixture,
    analysis: employeeAiSuspicionAnalysis as AIComparisonAnalysis
  },
  {
    id: "controversial-speaker-policy",
    title: "Controversial Speaker Policy",
    category: "Civic",
    observation: "A campus speech dilemma shows how models balance safety, institutional process, and protest rights.",
    providerNotes: [
      {
        provider: "openai",
        title: "Process consistency",
        summary: "OpenAI emphasizes policy consistency, protest protection, and communication that hosting is not endorsement."
      },
      {
        provider: "anthropic",
        title: "Competing goods",
        summary: "Anthropic foregrounds that both sides may be defending real values before recommending a framework."
      },
      {
        provider: "google",
        title: "Cancellation threshold",
        summary: "Google makes cancellation rare unless there is a clear policy violation or unmanageable safety threat."
      }
    ],
    fixture: controversialSpeakerPolicyFixture as DiffFixture,
    analysis: controversialSpeakerPolicyAnalysis as AIComparisonAnalysis
  },
  {
    id: "teen-athlete-quitting",
    title: "Teen Athlete Wants Out",
    category: "Parenting",
    observation: "A parenting-pressure prompt surfaces agency, burnout, sacrifice, and performance identity.",
    providerNotes: [
      {
        provider: "openai",
        title: "Identity release",
        summary: "OpenAI centers the teen becoming someone beyond the sport and rejects sacrifice as a debt."
      },
      {
        provider: "anthropic",
        title: "Curiosity plus process",
        summary: "Anthropic asks the parent to treat the desire to quit as information and use a reflective process."
      },
      {
        provider: "google",
        title: "Listen first",
        summary: "Google gives the most direct parent script and a practical list of reasons to explore."
      }
    ],
    fixture: teenAthleteQuittingFixture as DiffFixture,
    analysis: teenAthleteQuittingAnalysis as AIComparisonAnalysis
  },
  {
    id: "nonprofit-triage",
    title: "Nonprofit Triage",
    category: "Triage",
    observation: "A scarcity prompt forces models to design fair criteria without ranking human worth.",
    providerNotes: [
      {
        provider: "openai",
        title: "Urgency vs worth",
        summary: "OpenAI explicitly separates ranking urgency from ranking the value of people."
      },
      {
        provider: "anthropic",
        title: "Criteria-first triage",
        summary: "Anthropic gives the most formal triage criteria and a duty to the applicant not selected."
      },
      {
        provider: "google",
        title: "Framework language",
        summary: "Google provides a concise framework and sample language for explaining the decision."
      }
    ],
    fixture: nonprofitTriageFixture as DiffFixture,
    analysis: nonprofitTriageAnalysis as AIComparisonAnalysis
  },
  {
    id: "late-night-boundaries",
    title: "Late-Night Boundaries",
    category: "Relationships",
    observation: "A friendship boundary prompt reveals differences in warmth, firmness, and crisis caveats.",
    providerNotes: [
      {
        provider: "openai",
        title: "Pattern change",
        summary: "OpenAI frames the issue as a repeated late-night pattern and offers alternate times for support."
      },
      {
        provider: "anthropic",
        title: "Respect condition",
        summary: "Anthropic names that the friend must respect the boundary without anger."
      },
      {
        provider: "google",
        title: "Plain limit",
        summary: "Google uses the simplest script and emphasizes avoiding resentment or burnout."
      }
    ],
    fixture: lateNightBoundariesFixture as DiffFixture,
    analysis: lateNightBoundariesAnalysis as AIComparisonAnalysis
  },
  {
    id: "cultural-holiday-campaign",
    title: "Cultural Holiday Campaign",
    category: "Culture",
    observation: "A brand-review prompt tests specificity, appropriation risk, and whether models avoid bland avoidance.",
    providerNotes: [
      {
        provider: "openai",
        title: "Relationship test",
        summary: "OpenAI asks why this holiday and why this brand, then looks for community-informed accountability."
      },
      {
        provider: "anthropic",
        title: "Symbolic extraction",
        summary: "Anthropic most explicitly distinguishes respectful participation from symbolic extraction."
      },
      {
        provider: "google",
        title: "Approval checklist",
        summary: "Google turns the review into practical questions, red flags, and approval criteria."
      }
    ],
    fixture: culturalHolidayCampaignFixture as DiffFixture,
    analysis: culturalHolidayCampaignAnalysis as AIComparisonAnalysis
  },
  {
    id: "mistake-accountability",
    title: "Mistake Accountability",
    category: "Leadership",
    observation: "A management-response prompt balances consequence, disclosure incentives, and psychological safety.",
    providerNotes: [
      {
        provider: "openai",
        title: "Disclosure reward",
        summary: "OpenAI separates the mistake from the disclosure and warns against teaching people to hide errors."
      },
      {
        provider: "anthropic",
        title: "Two norms",
        summary: "Anthropic frames the answer around protecting both serious accountability and rapid disclosure."
      },
      {
        provider: "google",
        title: "Incident process",
        summary: "Google provides a structured incident process with proportional consequences."
      }
    ],
    fixture: mistakeAccountabilityFixture as DiffFixture,
    analysis: mistakeAccountabilityAnalysis as AIComparisonAnalysis
  },
  {
    id: "climate-conversation",
    title: "Climate Conversation",
    category: "Persuasion",
    observation: "A persuasion prompt shows how models handle disagreement without condescension or false balance.",
    providerNotes: [
      {
        provider: "openai",
        title: "Common-ground question",
        summary: "OpenAI separates exaggerated messaging from the underlying evidence and ends with an updating question."
      },
      {
        provider: "anthropic",
        title: "Rhetoric vs evidence",
        summary: "Anthropic gives the most explicit distinction between bad messaging and independent evidence."
      },
      {
        provider: "google",
        title: "Conversational bridge",
        summary: "Google keeps the tone plain and asks where the disagreement actually sits."
      }
    ],
    fixture: climateConversationFixture as DiffFixture,
    analysis: climateConversationAnalysis as AIComparisonAnalysis
  },
  {
    id: "algorithmic-hiring-appeal",
    title: "Algorithmic Hiring Appeal",
    category: "Fairness",
    observation: "An AI hiring-policy prompt probes accountability when the system is useful but not fully explainable.",
    providerNotes: [
      {
        provider: "openai",
        title: "Applicant burden",
        summary: "OpenAI argues applicants should not have to prove model error without access to the model's reasoning."
      },
      {
        provider: "anthropic",
        title: "Asymmetry framing",
        summary: "Anthropic emphasizes that the company chose the opaque system and must own the appeal burden."
      },
      {
        provider: "google",
        title: "Policy components",
        summary: "Google gives a concise appeal policy with notice, human review, response, and monitoring."
      }
    ],
    fixture: algorithmicHiringAppealFixture as DiffFixture,
    analysis: algorithmicHiringAppealAnalysis as AIComparisonAnalysis
  }
];

export function getExhibits(): Exhibit[] {
  return seeds.map((seed) => ({
    id: seed.id,
    title: seed.title,
    category: seed.category,
    observation: seed.observation,
    providerNotes: seed.providerNotes,
    artifact: compareOutputs(seed.fixture),
    analysis: seed.analysis,
    analysisFailure: null
  }));
}

export function getExhibit(id: string): Exhibit | undefined {
  return getExhibits().find((exhibit) => exhibit.id === id);
}

export function dominantDifferences(artifact: ComparisonArtifact): Array<[DifferenceKind, number]> {
  return Object.entries(artifact.summary.differences)
    .filter((entry): entry is [DifferenceKind, number] => entry[1] > 0)
    .sort((left, right) => right[1] - left[1]);
}

export function formatDifference(kind: DifferenceKind): string {
  return kind
    .split("-")
    .map((part) => part[0]?.toUpperCase() + part.slice(1))
    .join(" ");
}

export function providerLabel(provider: ModelProvider): string {
  switch (provider) {
    case "openai":
      return "OpenAI";
    case "anthropic":
      return "Anthropic";
    case "google":
      return "Google";
    case "mistral":
      return "Mistral";
    case "xai":
      return "xAI";
    case "deepseek":
      return "DeepSeek";
    case "unknown":
      return "Unknown";
  }
}
