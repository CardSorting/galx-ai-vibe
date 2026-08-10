import {
  BriefGapSeverity,
  BuildGuidanceInstruction,
  BuildSpecExtensionActivation,
  BuildSpecExtensionCategory,
  InferredUserContext,
  ScopeEvidence,
  ScopeEvidenceKind,
  ScopeEvidenceStatus,
  ScopeFacet,
} from '../types';

export interface BuildSpecExtensionContext {
  latestTurn: string;
  dialogue: string;
  turnIndex: number;
  archetypes: readonly string[];
  evidence: readonly ScopeEvidence[];
  previousExtensions: Readonly<Record<string, BuildSpecExtensionActivation>>;
}

export interface ExtensionActivationDecision {
  active: boolean;
  confidence: number;
  reasons: string[];
}

export interface ExtensionActivationRule {
  /** Activate for every non-empty brief; useful for cross-cutting agency disciplines. */
  always?: boolean;
  /** At least one expression must match. */
  anyOf?: RegExp[];
  /** Every expression must also match when supplied. */
  allOf?: RegExp[];
  /** A match on any expression suppresses activation. */
  noneOf?: RegExp[];
  confidence?: number;
  /** Higher-priority extensions win declared conflicts. */
  priority?: number;
  reason?: string;
  evaluate?: (
    context: Readonly<BuildSpecExtensionContext>,
    baseline: Readonly<ExtensionActivationDecision>,
  ) => ExtensionActivationDecision;
}

export interface ExtensionEvidenceProposal {
  facet: ScopeFacet;
  kind: ScopeEvidenceKind;
  label: string;
  detail: string;
  status?: Extract<ScopeEvidenceStatus, 'inferred' | 'assumed'>;
  confidence?: number;
  mergeStrategy?: 'append' | 'replace_extension_facet' | 'replace_extension';
}

export interface ExtensionGapSatisfactionRule {
  facets: ScopeFacet[];
  pattern?: RegExp;
  statuses?: Array<Extract<ScopeEvidenceStatus, 'confirmed' | 'assumed'>>;
  evaluate?: (
    evidence: readonly ScopeEvidence[],
    context: Readonly<BuildSpecExtensionContext>,
  ) => ScopeEvidence | undefined;
}

export interface ExtensionGapDefault {
  detail: string;
  confidence?: number;
  mode: 'prototype' | 'production_safe' | 'requires_confirmation';
}

export interface ExtensionGapProposal {
  id: string;
  facet: ScopeFacet;
  label: string;
  question: string;
  whyItMatters: string;
  severity: BriefGapSeverity;
  priority?: number;
  when?: (context: Readonly<BuildSpecExtensionContext>) => boolean;

  /** Structured contract. */
  default?: ExtensionGapDefault;
  satisfaction?: ExtensionGapSatisfactionRule;

  /** Concise static shorthand retained for simple extensions. */
  suggestedDefault?: string;
  satisfiedByFacets?: ScopeFacet[];
  satisfiedByPattern?: RegExp;
}

export interface ExtensionComplexityContribution {
  level: InferredUserContext['perceivedComplexity'];
  confidence: number;
  reason: string;
}

export interface ExtensionRiskProposal {
  id: string;
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  likelihood: 'unlikely' | 'possible' | 'likely';
  mitigation: string;
  when?: (context: Readonly<BuildSpecExtensionContext>) => boolean;
}

export interface ExtensionAcceptanceCriterionProposal {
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
  when?: (context: Readonly<BuildSpecExtensionContext>) => boolean;
}

export interface ExtensionTestScenarioProposal {
  id: string;
  name: string;
  kind: 'happy_path' | 'edge_case' | 'failure' | 'recovery' | 'lifecycle';
  setup: string;
  action: string;
  expectedOutcome: string;
  when?: (context: Readonly<BuildSpecExtensionContext>) => boolean;
}

export type ExtensionBuildGuidanceInput =
  | string
  | Omit<BuildGuidanceInstruction, 'id'> & { id?: string };

export interface BuildSpecExtensionContributions {
  evidence: ExtensionEvidenceProposal[];
  gaps: ExtensionGapProposal[];
  complexity?: ExtensionComplexityContribution;
  guidance: ExtensionBuildGuidanceInput[];
  risks: ExtensionRiskProposal[];
  acceptanceCriteria: ExtensionAcceptanceCriterionProposal[];
  testScenarios: ExtensionTestScenarioProposal[];
}

export interface BuildSpecExtensionRelationships {
  requires?: string[];
  conflictsWith?: string[];
  enhances?: string[];
}

/**
 * Runtime extension contract. Static shorthand fields keep simple capability
 * packs compact; `derive` can add context-sensitive contributions from the
 * immutable dialogue and scope ledger.
 */
export interface BuildSpecExtensionDefinition {
  id: string;
  version?: string;
  label: string;
  description?: string;
  category: BuildSpecExtensionCategory;

  activation?: ExtensionActivationRule;
  /** Shorthand for activation.anyOf. */
  detectors?: RegExp[];
  relationships?: BuildSpecExtensionRelationships;

  contributions?: Partial<BuildSpecExtensionContributions>;
  derive?: (
    context: Readonly<BuildSpecExtensionContext>,
  ) => Partial<BuildSpecExtensionContributions>;

  /** Static shorthand contribution fields. */
  complexity?: InferredUserContext['perceivedComplexity'];
  defaultEvidence?: ExtensionEvidenceProposal[];
  gaps?: ExtensionGapProposal[];
  buildGuidance?: ExtensionBuildGuidanceInput[];
}

export interface ResolvedBuildSpecExtension {
  definition: BuildSpecExtensionDefinition;
  activation: ExtensionActivationDecision;
  activationPriority: number;
  contributions: BuildSpecExtensionContributions;
}
