export type ScopeFacet =
  | 'intent'
  | 'audience'
  | 'experience'
  | 'features'
  | 'structure'
  | 'visual_direction'
  | 'content'
  | 'data'
  | 'integrations'
  | 'operations'
  | 'constraints'
  | 'success_criteria';

export type ScopeEvidenceKind =
  | 'requirement'
  | 'preference'
  | 'constraint'
  | 'non_goal'
  | 'assumption';

export type ScopeEvidenceStatus =
  | 'confirmed'
  | 'inferred'
  | 'assumed'
  | 'superseded';

/**
 * A single decision in the living brief. Unlike a phase score, evidence can be
 * added, corrected, or superseded without forcing every project through the
 * same discovery checklist.
 */
export interface ScopeEvidence {
  id: string;
  facet: ScopeFacet;
  kind: ScopeEvidenceKind;
  label: string;
  detail: string;
  status: ScopeEvidenceStatus;
  confidence: number;
  sources: string[];
  firstSeenTurn: number;
  updatedAtTurn: number;
  /** Capability extension that proposed this evidence, if any. */
  extensionId?: string;
}

export type BriefGapSeverity = 'blocking' | 'important' | 'advisory';
export type BriefGapStatus = 'open' | 'resolved' | 'assumed' | 'dismissed';

/** A contextual hole in the brief, along with the agency's safe fallback. */
export interface BriefGap {
  id: string;
  facet: ScopeFacet;
  label: string;
  question: string;
  whyItMatters: string;
  severity: BriefGapSeverity;
  status: BriefGapStatus;
  suggestedDefault: string;
  discoveredAtTurn: number;
  resolvedAtTurn?: number;
  resolvedByEvidenceId?: string;
  /** The capability extension that contributed this gap, if any. */
  extensionId?: string;
  /** Lower values are asked first within the same severity. */
  priority?: number;
  defaultMode?: 'prototype' | 'production_safe' | 'requires_confirmation';
  defaultConfidence?: number;
}

export type BuildReadinessStatus =
  | 'needs_direction'
  | 'buildable_with_assumptions'
  | 'buildable';

export interface BuildReadinessAssessment {
  status: BuildReadinessStatus;
  /** Informational decision coverage; never used as a numeric build lock. */
  coveragePercent: number;
  canBuild: boolean;
  openGapCount: number;
  blockingGapCount: number;
  importantGapCount: number;
  nextBestGapId?: string;
  nextBestQuestion?: string;
  summary: string;
}

export interface SpecMutationRecord {
  id: string;
  timestamp: number;
  turnIndex: number;
  triggerPhrase: string;
  addedEvidenceIds: string[];
  supersededEvidenceIds: string[];
  openedGapIds: string[];
  resolvedGapIds: string[];
  activatedExtensionIds: string[];
  deactivatedExtensionIds: string[];
  addedRiskIds: string[];
  addedAcceptanceCriterionIds: string[];
  addedTestScenarioIds: string[];
  coverageDelta: number;
}

export type BuildSpecExtensionCategory =
  | 'product_capability'
  | 'data_and_integration'
  | 'delivery_and_quality'
  | 'risk_and_governance';

export interface BuildGuidanceInstruction {
  id: string;
  instruction: string;
  priority: 'must' | 'should' | 'may';
  phase: 'architecture' | 'implementation' | 'validation' | 'handoff';
}

/** Serializable record of a runtime extension contributing to this brief. */
export interface BuildSpecExtensionActivation {
  id: string;
  version: string;
  label: string;
  description: string;
  category: BuildSpecExtensionCategory;
  status: 'active' | 'inactive';
  confidence: number;
  detectedFrom: string;
  activationReasons: string[];
  firstSeenTurn: number;
  updatedAtTurn: number;
  buildGuidance: BuildGuidanceInstruction[];
}

export interface BuildSpecRisk {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  likelihood: 'unlikely' | 'possible' | 'likely';
  mitigation: string;
  status: 'open' | 'mitigated' | 'accepted' | 'inactive';
  sourceExtensionId: string;
  firstSeenTurn: number;
  updatedAtTurn: number;
}

export interface BuildSpecAcceptanceCriterion {
  id: string;
  category:
    | 'functionality'
    | 'usability'
    | 'resilience'
    | 'performance'
    | 'accessibility'
    | 'security'
    | 'delivery';
  statement: string;
  verification: string;
  priority: 'must' | 'should';
  active: boolean;
  sourceExtensionId: string;
}

export interface BuildSpecTestScenario {
  id: string;
  name: string;
  kind: 'happy_path' | 'edge_case' | 'failure' | 'recovery' | 'lifecycle';
  setup: string;
  action: string;
  expectedOutcome: string;
  active: boolean;
  sourceExtensionId: string;
}

export interface InferredUserContext {
  primaryConcept: string;
  perceivedComplexity: 'lightweight' | 'interactive' | 'full_application';
  projectArchetypes: string[];
  dynamicTags: string[];
}

export interface DynamicBuildSpec {
  id: string;
  sessionId?: string;
  createdAt: number;
  updatedAt: number;
  version: number;
  inferredContext: InferredUserContext;
  scopeLedger: Record<string, ScopeEvidence>;
  gapRegistry: Record<string, BriefGap>;
  extensions: Record<string, BuildSpecExtensionActivation>;
  riskRegister: Record<string, BuildSpecRisk>;
  acceptanceCriteria: Record<string, BuildSpecAcceptanceCriterion>;
  testScenarios: Record<string, BuildSpecTestScenario>;
  mutationHistory: SpecMutationRecord[];
  readiness: BuildReadinessAssessment;
  rawDialogueHistory: string[];
  accumulatedPrompt: string;
}
