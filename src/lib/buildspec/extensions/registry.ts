import { BuildGuidanceInstruction } from '../types';
import { AGENCY_FOUNDATION_EXTENSIONS } from './agency-foundation';
import { BUILTIN_BUILD_SPEC_EXTENSIONS } from './builtins';
import { HTML5_GAME_DEVELOPMENT_EXTENSIONS } from './game-development';
import {
  BuildSpecExtensionContext,
  BuildSpecExtensionContributions,
  BuildSpecExtensionDefinition,
  ExtensionActivationDecision,
  ExtensionBuildGuidanceInput,
  ResolvedBuildSpecExtension,
} from './types';

const customExtensions = new Map<string, BuildSpecExtensionDefinition>();

const testPattern = (pattern: RegExp, text: string): boolean => {
  pattern.lastIndex = 0;
  return pattern.test(text);
};

const activationPatterns = (extension: BuildSpecExtensionDefinition): RegExp[] =>
  extension.activation?.anyOf ?? extension.detectors ?? [];

const assertValidExtension = (extension: BuildSpecExtensionDefinition) => {
  if (!/^[a-z][a-z0-9_]*$/.test(extension.id)) {
    throw new Error(`Buildspec extension id "${extension.id}" must use lowercase snake_case.`);
  }
  if (
    !extension.label.trim()
    || (!extension.activation?.always && activationPatterns(extension).length === 0)
  ) {
    throw new Error(`Buildspec extension "${extension.id}" is missing a label or activation signal.`);
  }
  if (extension.relationships?.requires?.includes(extension.id)) {
    throw new Error(`Buildspec extension "${extension.id}" cannot require itself.`);
  }

  const gapIds = [
    ...(extension.gaps ?? []),
    ...(extension.contributions?.gaps ?? []),
  ].map((gap) => gap.id);
  if (new Set(gapIds).size !== gapIds.length) {
    throw new Error(`Buildspec extension "${extension.id}" contains duplicate gap ids.`);
  }
};

const evaluateActivation = (
  extension: BuildSpecExtensionDefinition,
  context: Readonly<BuildSpecExtensionContext>,
): ExtensionActivationDecision => {
  const rule = extension.activation;
  const anyOf = rule?.anyOf ?? extension.detectors ?? [];
  const matchedAny = anyOf.filter((pattern) => testPattern(pattern, context.dialogue));
  const allMatched = (rule?.allOf ?? []).every((pattern) => testPattern(pattern, context.dialogue));
  const excluded = (rule?.noneOf ?? []).some((pattern) => testPattern(pattern, context.dialogue));
  const baseline: ExtensionActivationDecision = {
    active: Boolean(rule?.always || matchedAny.length > 0) && allMatched && !excluded,
    confidence: Math.max(0, Math.min(1, rule?.confidence ?? 0.86)),
    reasons: rule?.always || matchedAny.length > 0
      ? [rule?.reason ?? `Detected ${extension.label.toLowerCase()} capability signals in the brief.`]
      : [],
  };

  if (!rule?.evaluate) return baseline;
  const evaluated = rule.evaluate(context, baseline);
  return {
    active: evaluated.active,
    confidence: Math.max(0, Math.min(1, evaluated.confidence)),
    reasons: evaluated.reasons.length > 0 ? evaluated.reasons : baseline.reasons,
  };
};

const mergeByKey = <T>(items: T[], key: (item: T) => string): T[] => {
  const merged = new Map<string, T>();
  items.forEach((item) => merged.set(key(item), item));
  return Array.from(merged.values());
};

const resolveContributions = (
  extension: BuildSpecExtensionDefinition,
  context: Readonly<BuildSpecExtensionContext>,
): BuildSpecExtensionContributions => {
  const dynamic = extension.derive?.(context) ?? {};
  const evidence = mergeByKey(
    [
      ...(extension.defaultEvidence ?? []),
      ...(extension.contributions?.evidence ?? []),
      ...(dynamic.evidence ?? []),
    ],
    (item) => `${item.facet}:${item.kind}:${item.label}:${item.detail}`,
  );
  const gaps = mergeByKey(
    [
      ...(extension.gaps ?? []),
      ...(extension.contributions?.gaps ?? []),
      ...(dynamic.gaps ?? []),
    ],
    (item) => item.id,
  ).filter((gap) => !gap.when || gap.when(context));
  const shorthandComplexity = extension.complexity
    ? {
        level: extension.complexity,
        confidence: 0.75,
        reason: `${extension.label} increases the implementation surface.`,
      }
    : undefined;

  return {
    evidence,
    gaps,
    complexity: dynamic.complexity
      ?? extension.contributions?.complexity
      ?? shorthandComplexity,
    guidance: mergeByKey(
      [
        ...(extension.buildGuidance ?? []),
        ...(extension.contributions?.guidance ?? []),
        ...(dynamic.guidance ?? []),
      ],
      (item) => typeof item === 'string' ? item : item.id ?? item.instruction,
    ),
    risks: mergeByKey(
      [
        ...(extension.contributions?.risks ?? []),
        ...(dynamic.risks ?? []),
      ],
      (item) => item.id,
    ).filter((risk) => !risk.when || risk.when(context)),
    acceptanceCriteria: mergeByKey(
      [
        ...(extension.contributions?.acceptanceCriteria ?? []),
        ...(dynamic.acceptanceCriteria ?? []),
      ],
      (item) => item.id,
    ).filter((criterion) => !criterion.when || criterion.when(context)),
    testScenarios: mergeByKey(
      [
        ...(extension.contributions?.testScenarios ?? []),
        ...(dynamic.testScenarios ?? []),
      ],
      (item) => item.id,
    ).filter((scenario) => !scenario.when || scenario.when(context)),
  };
};

export const extensionMatchesText = (
  extension: BuildSpecExtensionDefinition,
  text: string,
): boolean => activationPatterns(extension).some((detector) => testPattern(detector, text));

export const normalizeBuildGuidance = (
  extensionId: string,
  guidance: ExtensionBuildGuidanceInput[],
): BuildGuidanceInstruction[] => guidance.map((item, index) => {
  if (typeof item === 'string') {
    return {
      id: `${extensionId}_guidance_${index + 1}`,
      instruction: item,
      priority: 'should',
      phase: 'implementation',
    };
  }
  return {
    id: item.id ?? `${extensionId}_guidance_${index + 1}`,
    instruction: item.instruction,
    priority: item.priority,
    phase: item.phase,
  };
});

/** Registry for built-in and app-defined buildspec capability extensions. */
export class BuildSpecExtensionRegistry {
  public static getAll(): BuildSpecExtensionDefinition[] {
    const merged = new Map(
      [
        ...AGENCY_FOUNDATION_EXTENSIONS,
        ...BUILTIN_BUILD_SPEC_EXTENSIONS,
        ...HTML5_GAME_DEVELOPMENT_EXTENSIONS,
      ]
        .map((extension) => [extension.id, extension]),
    );
    customExtensions.forEach((extension, id) => merged.set(id, extension));
    const extensions = Array.from(merged.values());
    extensions.forEach(assertValidExtension);
    return extensions;
  }

  /** Legacy convenience matcher. Prefer `resolve` when a scope context exists. */
  public static match(text: string): BuildSpecExtensionDefinition[] {
    return this.getAll().filter((extension) => extensionMatchesText(extension, text));
  }

  public static resolve(
    context: Readonly<BuildSpecExtensionContext>,
  ): ResolvedBuildSpecExtension[] {
    const candidates = this.getAll()
      .map((definition) => ({
        definition,
        activation: evaluateActivation(definition, context),
        activationPriority: definition.activation?.priority ?? 50,
      }))
      .filter((candidate) => candidate.activation.active)
      .filter((candidate) => {
        const explicitlyExcluded = context.evidence.some((item) =>
          item.kind === 'non_goal' && extensionMatchesText(candidate.definition, item.detail));
        if (!explicitlyExcluded) return true;

        return context.evidence.some((item) =>
          item.kind !== 'non_goal'
          && item.updatedAtTurn === context.turnIndex
          && !['intent', 'experience'].includes(item.facet)
          && extensionMatchesText(candidate.definition, item.detail));
      });

    // Dependencies are resolved to a fixed point so a missing base capability
    // also suppresses extensions that build on it.
    let dependencySafe = candidates;
    let changed = true;
    while (changed) {
      const ids = new Set(dependencySafe.map((candidate) => candidate.definition.id));
      const next = dependencySafe.filter((candidate) =>
        (candidate.definition.relationships?.requires ?? []).every((id) => ids.has(id)));
      changed = next.length !== dependencySafe.length;
      dependencySafe = next;
    }

    // Resolve declared conflicts deterministically by priority, confidence,
    // then id. This keeps registry behavior stable across import order.
    const selected: typeof dependencySafe = [];
    dependencySafe
      .sort((a, b) =>
        b.activationPriority - a.activationPriority
        || b.activation.confidence - a.activation.confidence
        || a.definition.id.localeCompare(b.definition.id))
      .forEach((candidate) => {
        const conflicts = selected.some((existing) =>
          (candidate.definition.relationships?.conflictsWith ?? []).includes(existing.definition.id)
          || (existing.definition.relationships?.conflictsWith ?? []).includes(candidate.definition.id));
        if (!conflicts) selected.push(candidate);
      });

    return selected.map((candidate) => ({
      ...candidate,
      contributions: resolveContributions(candidate.definition, context),
    }));
  }

  public static register(
    extension: BuildSpecExtensionDefinition,
    options: { replace?: boolean } = {},
  ): () => void {
    assertValidExtension(extension);
    const existing = this.getAll().find((candidate) => candidate.id === extension.id);
    if (existing && !options.replace) {
      throw new Error(`Buildspec extension "${extension.id}" is already registered.`);
    }

    customExtensions.set(extension.id, extension);
    return () => {
      if (customExtensions.get(extension.id) === extension) customExtensions.delete(extension.id);
    };
  }
}
