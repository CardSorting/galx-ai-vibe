import { BriefGap, DynamicBuildSpec, ScopeEvidence, ScopeFacet } from './types';

const FACET_TITLES: Record<ScopeFacet, string> = {
  intent: 'Product intent',
  audience: 'Audience',
  experience: 'Core experience',
  features: 'Features',
  structure: 'Structure and pages',
  visual_direction: 'Visual direction',
  content: 'Content',
  data: 'Data',
  integrations: 'Integrations',
  operations: 'Operations',
  constraints: 'Constraints',
  success_criteria: 'Success criteria',
};

const groupByFacet = (items: ScopeEvidence[]): Map<ScopeFacet, ScopeEvidence[]> => {
  const grouped = new Map<ScopeFacet, ScopeEvidence[]>();
  items.forEach((item) => {
    grouped.set(item.facet, [...(grouped.get(item.facet) ?? []), item]);
  });
  return grouped;
};

const formatEvidence = (items: ScopeEvidence[]): string => {
  let output = '';
  groupByFacet(items).forEach((facetItems, facet) => {
    output += `${FACET_TITLES[facet]}:\n`;
    facetItems.forEach((item) => {
      output += `  - ${item.detail}\n`;
    });
  });
  return output;
};

const formatGapDefault = (gap: BriefGap): string =>
  `  - [${gap.severity.toUpperCase()}] ${gap.label}: ${gap.suggestedDefault}\n`;

export class BuildSpecPromptCompiler {
  /**
   * Compiles the living brief into a build contract. Open questions are never
   * silently discarded: when a user chooses to build, each becomes a named,
   * reversible agency assumption.
   */
  public static compileToPrompt(spec: DynamicBuildSpec): string {
    const activeItems = Object.values(spec.scopeLedger).filter(
      (item) => item.status !== 'superseded',
    );
    const confirmed = activeItems.filter(
      (item) => item.status === 'confirmed' && item.kind !== 'non_goal',
    );
    const inferred = activeItems.filter((item) => item.status === 'inferred');
    const acceptedAssumptions = activeItems.filter((item) => item.status === 'assumed');
    const nonGoals = activeItems.filter((item) => item.kind === 'non_goal');
    const openGaps = Object.values(spec.gapRegistry).filter((gap) => gap.status === 'open');
    const activeExtensions = Object.values(spec.extensions ?? {}).filter(
      (extension) => extension.status === 'active',
    );
    const activeRisks = Object.values(spec.riskRegister ?? {}).filter(
      (risk) => risk.status !== 'inactive',
    );
    const acceptanceCriteria = Object.values(spec.acceptanceCriteria ?? {}).filter(
      (criterion) => criterion.active,
    );
    const testScenarios = Object.values(spec.testScenarios ?? {}).filter(
      (scenario) => scenario.active,
    );

    let output = '===================================================\n';
    output += `LIVING AGENCY BUILD BRIEF: ${spec.inferredContext.primaryConcept.toUpperCase()}\n`;
    output += `Version ${spec.version} | Decision coverage ${spec.readiness.coveragePercent}% | ${spec.readiness.status.replaceAll('_', ' ')}\n`;
    output += '===================================================\n\n';

    output += 'BUILD MANDATE\n';
    output += '- Build a coherent, usable first version now. Decision coverage is diagnostic context, not a quality score or permission threshold.\n';
    output += '- Preserve confirmed requirements. Treat inferred decisions as proposals that must remain easy to revise.\n';
    output += '- For every open decision, use the explicit agency default below. Do not omit the entire experience because discovery was incomplete.\n';
    output += '- Prefer a strong primary journey over speculative feature breadth. Do not invent production integrations, credentials, or claims of real transactions.\n';
    output += '- Apply baseline agency standards automatically: responsive behavior, accessible semantics and contrast, useful loading/empty/error states, and maintainable component boundaries.\n\n';
    output += '- Treat the acceptance criteria and validation scenarios below as part of implementation, not optional post-build documentation.\n\n';

    output += 'PROJECT SIGNAL\n';
    output += `Concept: ${spec.inferredContext.primaryConcept}\n`;
    output += `Shape: ${spec.inferredContext.perceivedComplexity}\n`;
    output += `Archetypes: ${spec.inferredContext.projectArchetypes.join(', ') || 'custom / not yet classified'}\n`;
    output += `Readiness note: ${spec.readiness.summary}\n\n`;

    if (activeExtensions.length > 0) {
      output += 'ACTIVE CAPABILITY EXTENSIONS\n';
      activeExtensions.forEach((extension) => {
        output += `- ${extension.label} v${extension.version} [${extension.category.replaceAll('_', ' ')}]\n`;
        output += `  ${extension.description}\n`;
        if (extension.activationReasons.length > 0) {
          output += `  Activated because: ${extension.activationReasons.join(' ')}\n`;
        }
        extension.buildGuidance.forEach((guidance) => {
          output += `  - [${guidance.priority.toUpperCase()} / ${guidance.phase}] ${guidance.instruction}\n`;
        });
      });
      output += '\n';
    }

    if (confirmed.length > 0) {
      output += 'CONFIRMED SCOPE — DO NOT OVERRIDE\n';
      output += formatEvidence(confirmed);
      output += '\n';
    }

    if (nonGoals.length > 0) {
      output += 'EXPLICIT NON-GOALS / EXCLUSIONS\n';
      nonGoals.forEach((item) => {
        output += `  - ${item.detail}\n`;
      });
      output += '\n';
    }

    if (inferred.length > 0) {
      output += 'AGENCY INFERENCES — IMPLEMENT AS REVERSIBLE PROPOSALS\n';
      output += formatEvidence(inferred);
      output += '\n';
    }

    if (acceptedAssumptions.length > 0) {
      output += 'USER-DELEGATED AGENCY DECISIONS\n';
      output += formatEvidence(acceptedAssumptions);
      output += '\n';
    }

    if (openGaps.length > 0) {
      output += 'OPEN DECISIONS — APPLY THESE DEFAULTS FOR THIS BUILD\n';
      openGaps
        .sort((a, b) => {
          const severity = { blocking: 0, important: 1, advisory: 2 } as const;
          return severity[a.severity] - severity[b.severity];
        })
        .forEach((gap) => {
          output += formatGapDefault(gap);
          const extension = gap.extensionId
            ? activeExtensions.find((candidate) => candidate.id === gap.extensionId)
            : undefined;
          if (extension) output += `    Contributed by: ${extension.label}\n`;
          if (gap.defaultMode) output += `    Default mode: ${gap.defaultMode.replaceAll('_', ' ')}\n`;
          output += `    Reason this was flagged: ${gap.whyItMatters}\n`;
        });
      output += '\n';
    }

    if (activeRisks.length > 0) {
      const riskRank = { critical: 0, high: 1, medium: 2, low: 3 } as const;
      output += 'DELIVERY & PRODUCT RISK REGISTER\n';
      activeRisks
        .sort((a, b) => riskRank[a.severity] - riskRank[b.severity])
        .forEach((risk) => {
          output += `- [${risk.severity.toUpperCase()} / ${risk.likelihood}] ${risk.title}\n`;
          output += `  Risk: ${risk.description}\n`;
          output += `  Mitigation: ${risk.mitigation}\n`;
        });
      output += '\n';
    }

    if (acceptanceCriteria.length > 0) {
      output += 'VERIFIABLE ACCEPTANCE CONTRACT\n';
      acceptanceCriteria.forEach((criterion) => {
        output += `- [${criterion.priority.toUpperCase()} / ${criterion.category}] ${criterion.statement}\n`;
        output += `  Verify: ${criterion.verification}\n`;
      });
      output += '\n';
    }

    if (testScenarios.length > 0) {
      output += 'VALIDATION SCENARIOS\n';
      testScenarios.forEach((scenario) => {
        output += `- [${scenario.kind.replaceAll('_', ' ').toUpperCase()}] ${scenario.name}\n`;
        output += `  Setup: ${scenario.setup}\n`;
        output += `  Action: ${scenario.action}\n`;
        output += `  Expected: ${scenario.expectedOutcome}\n`;
      });
      output += '\n';
    }

    output += 'DISCOVERY RECORD\n';
    spec.rawDialogueHistory.forEach((turn, index) => {
      output += `${index + 1}. ${turn}\n`;
    });

    return output;
  }
}
