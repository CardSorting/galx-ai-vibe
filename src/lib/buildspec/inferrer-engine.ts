import {
  BriefGap,
  BriefGapSeverity,
  BuildSpecAcceptanceCriterion,
  BuildReadinessAssessment,
  BuildSpecExtensionActivation,
  BuildSpecRisk,
  BuildSpecTestScenario,
  DynamicBuildSpec,
  InferredUserContext,
  ScopeEvidence,
  ScopeEvidenceKind,
  ScopeEvidenceStatus,
  ScopeFacet,
  SpecMutationRecord,
} from './types';
import {
  BuildSpecExtensionContext,
  BuildSpecExtensionRegistry,
  normalizeBuildGuidance,
  ResolvedBuildSpecExtension,
} from './extensions';

interface ProjectArchetypeRule {
  id: string;
  matches: RegExp;
  complexity: InferredUserContext['perceivedComplexity'];
  inferredDefault?: {
    facet: ScopeFacet;
    label: string;
    detail: string;
  };
}

interface GapRequirement {
  gap: Omit<BriefGap, 'status' | 'discoveredAtTurn'>;
  satisfiedBy?: string;
}

const ARCHETYPE_RULES: ProjectArchetypeRule[] = [
  {
    id: 'commerce',
    matches: /\b(?:e-?commerce|storefront|online store|shop|cart|checkout|products?)\b/i,
    complexity: 'full_application',
    inferredDefault: {
      facet: 'features',
      label: 'Commerce journey',
      detail: 'Product discovery, product detail, cart, and checkout form the proposed core journey.',
    },
  },
  {
    id: 'dashboard',
    matches: /\b(?:dashboard|analytics|reporting|telemetry|admin panel|metrics?)\b/i,
    complexity: 'full_application',
    inferredDefault: {
      facet: 'structure',
      label: 'Dashboard information hierarchy',
      detail: 'An overview, filters, drill-down views, and clear empty/loading states are proposed.',
    },
  },
  {
    id: 'booking',
    matches: /\b(?:booking|reservation|appointment|schedule|calendar)\b/i,
    complexity: 'full_application',
    inferredDefault: {
      facet: 'features',
      label: 'Booking journey',
      detail: 'Availability selection, details capture, and confirmation are proposed as the core journey.',
    },
  },
  {
    id: 'marketplace',
    matches: /\b(?:marketplace|buyers? and sellers?|vendors?|listings?)\b/i,
    complexity: 'full_application',
    inferredDefault: {
      facet: 'features',
      label: 'Marketplace journey',
      detail: 'Listing discovery, listing detail, and a clear conversion path are proposed.',
    },
  },
  {
    id: 'community',
    matches: /\b(?:social network|community|members?|profiles?|feed|messaging|chat)\b/i,
    complexity: 'full_application',
    inferredDefault: {
      facet: 'features',
      label: 'Community foundation',
      detail: 'Profiles, publishing or messaging, and lightweight engagement states are proposed.',
    },
  },
  {
    id: 'content',
    matches: /\b(?:blog|publication|magazine|news|cms|articles?|documentation)\b/i,
    complexity: 'interactive',
    inferredDefault: {
      facet: 'structure',
      label: 'Content hierarchy',
      detail: 'A browsable index, detail pages, and useful navigation/search are proposed.',
    },
  },
  {
    id: 'portfolio',
    matches: /\b(?:portfolio|case stud(?:y|ies)|personal site|showcase)\b/i,
    complexity: 'lightweight',
    inferredDefault: {
      facet: 'structure',
      label: 'Portfolio narrative',
      detail: 'A work index, project stories, an about section, and a contact path are proposed.',
    },
  },
  {
    id: 'marketing',
    matches: /\b(?:landing page|marketing site|product page|waitlist|lead generation)\b/i,
    complexity: 'lightweight',
    inferredDefault: {
      facet: 'structure',
      label: 'Conversion narrative',
      detail: 'A focused hero, value proof, supporting detail, and primary call to action are proposed.',
    },
  },
  {
    id: 'interactive_tool',
    matches: /\b(?:generator|calculator|editor|planner|tracker|timer|quiz|game|visualizer|canvas)\b/i,
    complexity: 'interactive',
    inferredDefault: {
      facet: 'experience',
      label: 'Primary interactive loop',
      detail: 'A focused input, immediate result, and clear reset or next action are proposed.',
    },
  },
];

const ARCHETYPE_IDENTITY_PATTERNS: Record<string, RegExp> = {
  commerce: /\b(?:e-?commerce|storefront|online store|web shop)\b/i,
  dashboard: /\b(?:dashboard|analytics product|reporting product|admin panel)\b/i,
  booking: /\b(?:booking product|reservation product|appointment product|scheduling product)\b/i,
  marketplace: /\bmarketplace\b/i,
  community: /\b(?:social network|community product|community site)\b/i,
  content: /\b(?:blog|publication|magazine|news site|documentation site)\b/i,
  portfolio: /\b(?:portfolio|personal site|showcase site)\b/i,
  marketing: /\b(?:landing page|marketing site|product page)\b/i,
  interactive_tool: /\b(?:interactive tool|generator|calculator|editor|planner|tracker|timer|quiz|game|visualizer)\b/i,
};

const FACET_LABELS: Record<ScopeFacet, string> = {
  intent: 'Main Goal',
  audience: 'Target Audience',
  experience: 'Core Action',
  features: 'Features & Functions',
  structure: 'Layout & Pages',
  visual_direction: 'Visual Theme',
  content: 'Content & Copy',
  data: 'Data & Storage',
  integrations: 'Integrations & Services',
  operations: 'User Flow & Confirmations',
  constraints: 'Design Constraints',
  success_criteria: 'Key Success Criteria',
};

const SEVERITY_WEIGHT: Record<BriefGapSeverity, number> = {
  blocking: 4,
  important: 2,
  advisory: 1,
};

const genericConceptPattern = /^(?:(?:build|create|make|design)\s+)?(?:an?\s+)?(?:app|application|website|site|web app|something|custom application)$/i;

const stableHash = (value: string): string => {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
};

const normalize = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const compact = (value: string, maxLength = 180): string => {
  const singleLine = value.replace(/\s+/g, ' ').trim();
  return singleLine.length > maxLength
    ? `${singleLine.slice(0, maxLength - 1).trim()}…`
    : singleLine;
};

const activeEvidence = (ledger: Record<string, ScopeEvidence>): ScopeEvidence[] =>
  Object.values(ledger).filter((item) => item.status !== 'superseded');

const evidenceForFacet = (
  ledger: Record<string, ScopeEvidence>,
  facet: ScopeFacet,
  detailPattern?: RegExp,
): ScopeEvidence | undefined =>
  activeEvidence(ledger).find(
    (item) => item.kind !== 'non_goal'
      && item.facet === facet
      && (!detailPattern || detailPattern.test(item.detail)),
  );

const matchesAnyFacet = (
  ledger: Record<string, ScopeEvidence>,
  facets: ScopeFacet[],
): ScopeEvidence | undefined =>
  activeEvidence(ledger).find(
    (item) => item.kind !== 'non_goal' && facets.includes(item.facet),
  );

const classifyFacet = (text: string): ScopeFacet => {
  if (/\b(?:color|colour|font|typography|dark|light|neon|minimal|styl(?:e|ing)|visual|brand|theme|palette|layout|look|feel|pixel art|low-poly|cel-shaded|retro|hand-drawn)\b/i.test(text)) return 'visual_direction';
  if (/\b(?:audience|customers?|users?|members?|students?|parents?|teams?|businesses?|creators?|patients?|buyers?|sellers?)\b/i.test(text)) return 'audience';
  if (/\b(?:api|stripe|shopify|firebase|supabase|openai|mapbox|google|integration|webhook|oauth|phaser|pixi|three\.?js|babylon|rapier|matter\.?js|colyseus|nakama)\b/i.test(text)) return 'integrations';
  if (/\b(?:database|data|storage|persist|cms|content source|spreadsheet|csv|json|analytics)\b/i.test(text)) return 'data';
  if (/\b(?:page|screen|section|navigation|nav|sidebar|header|footer|modal|dashboard)\b/i.test(text)) return 'structure';
  if (/\b(?:copy|photos?|images?|video|articles?|inventory|products?|case studies|content)\b/i.test(text)) return 'content';
  if (/\b(?:deadline|budget|mobile|responsive|browser|performance|accessib|seo|offline|security|privacy)\b/i.test(text)) return 'constraints';
  if (/\b(?:conversion|success|metric|goal|kpi|increase|reduce|measure)\b/i.test(text)) return 'success_criteria';
  if (/\b(?:admin|moderation|approve|approval|review|confirmation|fulfillment|notification|email|workflow|roles?)\b/i.test(text)) return 'operations';
  return 'features';
};

export class DynamicBuildSpecInferrer {
  public static createInitialSpec(initialPrompt: string, sessionId?: string): DynamicBuildSpec {
    const clean = compact(initialPrompt) || 'Custom application';
    const timestamp = Date.now();
    const emptySpec: DynamicBuildSpec = {
      id: `bs_${stableHash(`${sessionId ?? 'local'}:${normalize(clean)}`)}`,
      sessionId,
      createdAt: timestamp,
      updatedAt: timestamp,
      version: 0,
      inferredContext: {
        primaryConcept: this.extractPrimaryConcept(clean),
        perceivedComplexity: 'interactive',
        projectArchetypes: [],
        dynamicTags: [],
      },
      scopeLedger: {},
      gapRegistry: {},
      extensions: {},
      riskRegister: {},
      acceptanceCriteria: {},
      testScenarios: {},
      mutationHistory: [],
      readiness: {
        status: 'needs_direction',
        coveragePercent: 0,
        canBuild: true,
        openGapCount: 0,
        blockingGapCount: 0,
        importantGapCount: 0,
        summary: 'Discovery has not started yet.',
      },
      rawDialogueHistory: [],
      accumulatedPrompt: '',
    };

    return this.inferFromUserTurn(emptySpec, clean);
  }

  public static extractPrimaryConcept(userText: string): string {
    let input = userText || '';
    if (input.includes('LIVING AGENCY BUILD BRIEF:')) {
      const match = input.match(/LIVING AGENCY BUILD BRIEF:\s*([^\n]+)/i);
      if (match && match[1]) {
        input = match[1].trim();
      }
    }
    if (input.includes('BUILD MANDATE') || input.includes('PROJECT SIGNAL')) {
      const match = input.match(/Concept:\s*([^\n]+)/i);
      if (match && match[1]) {
        input = match[1].trim();
      }
    }

    const clean = input
      .replace(/={3,}/g, '')
      .replace(/^(?:please\s+)?(?:build|create|make|generate|design)\s+(?:me\s+)?/i, '')
      .replace(/^(?:i\s+want|i'd\s+like|we\s+need)\s+(?:an?\s+)?/i, '')
      .replace(/[*_`#]/g, '')
      .trim();

    if (!clean) return 'interactive application';
    return clean.split(/\s+/).slice(0, 7).join(' ').toLowerCase();
  }

  public static isBuildRequest(text: string): boolean {
    const clean = text.trim().toLowerCase();
    if (!clean) return false;

    // Explicit build commands or triggers
    const buildKeywords = /\b(?:build|build\s+it|build\s+now|build\s+app|build\s+the\s+app|let['’]?s\s+build|make\s+it|create\s+it|launch\s+it|ship\s+it|start\s+building|proceed|generate|create\s+app|make\s+the\s+app)\b/i;

    // Conversational affirmations / approvals
    const affirmationKeywords = /\b(?:go\s+ahead|looks?\s+good|looks?\s+great|sounds?\s+good|sounds?\s+great|perfect|that\s+works?|let['’]?s\s+do\s+it|let['’]?s\s+go|ready|i['’]?m\s+ready|that['’]?s\s+all|done|finish)\b/i;

    // Short positive user responses
    const shortAffirmations = /^(?:yes|yeah|sure|ok|okay|do\s+it|build|make\s+it|start|go)[!.]*$/i;

    return buildKeywords.test(clean) || affirmationKeywords.test(clean) || shortAffirmations.test(clean);
  }

  public static inferFromUserTurn(prevSpec: DynamicBuildSpec, userText: string): DynamicBuildSpec {
    let cleanInput = userText || '';
    if (cleanInput.includes('LIVING AGENCY BUILD BRIEF:')) {
      const match = cleanInput.match(/LIVING AGENCY BUILD BRIEF:\s*([^\n]+)/i);
      if (match && match[1]) {
        cleanInput = match[1].trim();
      }
    }
    if (cleanInput.includes('BUILD MANDATE') || cleanInput.includes('PROJECT SIGNAL')) {
      const match = cleanInput.match(/Concept:\s*([^\n]+)/i);
      if (match && match[1]) {
        cleanInput = match[1].trim();
      }
    }
    const text = compact(cleanInput);
    if (!text) return prevSpec;

    const turnIndex = prevSpec.rawDialogueHistory.length + 1;
    const nextVersion = prevSpec.version + 1;
    const timestamp = Date.now();
    const ledger: Record<string, ScopeEvidence> = { ...prevSpec.scopeLedger };
    const addedEvidenceIds: string[] = [];
    const supersededEvidenceIds: string[] = [];
    let capturedUserDirection = false;
    let replacedCoreDirection = false;
    let primaryConceptSource = text;
    const hadIntentBeforeTurn = Boolean(evidenceForFacet(prevSpec.scopeLedger, 'intent'));
    const previousOpenGapIds = new Set(
      Object.values(prevSpec.gapRegistry)
        .filter((gap) => gap.status === 'open')
        .map((gap) => gap.id),
    );

    const addEvidence = (
      facet: ScopeFacet,
      kind: ScopeEvidenceKind,
      label: string,
      detail: string,
      status: ScopeEvidenceStatus = 'confirmed',
      confidence = 0.95,
      source = text,
      extensionId?: string,
    ): string => {
      capturedUserDirection = true;
      const cleanDetail = compact(detail);
      const id = `ev_${stableHash(`${facet}:${kind}:${normalize(cleanDetail)}`)}`;
      const existing = ledger[id];

      if (existing) {
        ledger[id] = {
          ...existing,
          status,
          confidence: Math.max(existing.confidence, confidence),
          sources: Array.from(new Set([...existing.sources, source])),
          updatedAtTurn: turnIndex,
          extensionId: extensionId ?? existing.extensionId,
        };
        return id;
      }

      ledger[id] = {
        id,
        facet,
        kind,
        label,
        detail: cleanDetail,
        status,
        confidence,
        sources: [source],
        firstSeenTurn: turnIndex,
        updatedAtTurn: turnIndex,
        extensionId,
      };
      addedEvidenceIds.push(id);
      return id;
    };

    const supersede = (item: ScopeEvidence) => {
      if (item.status === 'superseded') return;
      ledger[item.id] = { ...item, status: 'superseded', updatedAtTurn: turnIndex };
      supersededEvidenceIds.push(item.id);
    };

    const combinedDialogue = [...prevSpec.rawDialogueHistory, text].join(' ');
    const detectedRules = ARCHETYPE_RULES.filter((rule) => rule.matches.test(combinedDialogue));
    let projectArchetypes = Array.from(
      new Set([...prevSpec.inferredContext.projectArchetypes, ...detectedRules.map((rule) => rule.id)]),
    );
    let perceivedComplexity = this.highestComplexity(
      detectedRules.map((rule) => rule.complexity),
      prevSpec.inferredContext.perceivedComplexity,
    );

    const pureBuildCommand = /^\s*(?:please\s+)?(?:build\s+(?:it|now|the app|app now)|let['’]?s\s+build(?:\s+it)?|make\s+it\s+now|launch\s+(?:it|the app)|proceed\s+with\s+the\s+build)\s*[!.]*\s*$/i.test(text);
    const delegatesDecisions = /\b(?:you decide|use (?:your|the) (?:best|recommended)|best practices|surprise me|no preference|whatever you (?:think|recommend)|agency defaults?|make the calls?)\b/i.test(text);
    const isNegativeScope = !/\bno preference\b/i.test(text)
      && /\b(?:remove|drop|exclude|without|don['’]?t|do not|not|no)\b/i.test(text);

    if (!pureBuildCommand) {
      const affirmativeText = isNegativeScope
        ? (text.match(/(?:;|\bbut\b|\binstead\b|\band add\b|\bthen add\b)\s*(.+)$/i)?.[1] ?? '')
        : text;

      if (isNegativeScope) {
        const excludedRemainder = text.replace(
          /^.*?\b(?:remove|drop|exclude|without|don['’]?t\s+(?:want|need)?|do not\s+(?:want|need)?|not|no)\b/i,
          '',
        );
        const excludedDetail = compact(
          excludedRemainder.split(/\s*(?:;|,|\bbut\b|\binstead\b)\s*/i)[0],
        );
        const excludedTokens = normalize(excludedDetail)
          .split(' ')
          .filter((token) => token.length > 2);
        const excludedFacet = classifyFacet(excludedDetail);
        const excludesProjectArchetype = Object.values(ARCHETYPE_IDENTITY_PATTERNS)
          .some((pattern) => pattern.test(excludedDetail));

        activeEvidence(ledger).forEach((item) => {
          const normalizedDetail = normalize(item.detail);
          if (
            (item.facet === excludedFacet
              || (excludesProjectArchetype && ['intent', 'experience'].includes(item.facet)))
            && excludedTokens.some((token) => normalizedDetail.includes(token))
          ) supersede(item);
        });

        if (excludesProjectArchetype && affirmativeText) {
          replacedCoreDirection = true;
          primaryConceptSource = affirmativeText;
        }

        if (excludedDetail) {
          addEvidence(
            excludedFacet,
            'non_goal',
            `Exclude ${compact(excludedDetail, 60)}`,
            excludedDetail,
          );
        }
      }

      const correctionFacet = /\b(?:actually|instead|change|switch|replace)\b/i.test(text)
        ? classifyFacet(text)
        : undefined;
      if (correctionFacet) {
        activeEvidence(ledger)
          .filter((item) => item.facet === correctionFacet && item.kind !== 'non_goal')
          .forEach(supersede);
      }

      const directionText = affirmativeText || text;
      const hasSpecificDirection = !genericConceptPattern.test(directionText);
      if (hasSpecificDirection && !evidenceForFacet(ledger, 'intent')) {
        addEvidence('intent', 'requirement', 'Project direction', directionText);
      }
      if (hasSpecificDirection && !matchesAnyFacet(ledger, ['experience', 'features', 'structure'])) {
        addEvidence('experience', 'requirement', 'Core product idea', directionText, 'confirmed', 0.9);
      }

      const audienceMatch = affirmativeText.match(
        /\b(?:target(?:ed|ing)?(?:\s+audience)?\s+(?:is|are)?|for|used by|serves?)\s+((?:small|large|independent|local|online|busy|new|existing|professional|creative)?\s*(?:business(?:es)?|owners?|teams?|students?|parents?|teachers?|designers?|developers?|creators?|patients?|customers?|members?|buyers?|sellers?|travelers?|gamers?|people|users)(?:[^,.;!?]{0,45})?)/i,
      );
      if (audienceMatch?.[1]) {
        addEvidence('audience', 'requirement', 'Primary audience', audienceMatch[1]);
      }

      if (/\b(?:color|colour|font|typography|dark|light|neon|minimal|bold|playful|professional|luxury|editorial|style|visual|brand|theme|palette|glass|gradient|look and feel|pixel art|low-poly|cel-shaded|retro|hand-drawn)\b/i.test(affirmativeText)) {
        addEvidence('visual_direction', 'preference', 'Visual direction', affirmativeText);
      }

      if (/\b(?:page|screen|section|navigation|nav|sidebar|header|footer|modal|tab|layout|single-page|multi-page)\b/i.test(affirmativeText)) {
        addEvidence('structure', 'requirement', 'Information architecture', affirmativeText);
      }

      if (/\b(?:with|include|feature|need|must|should|can|allow|enable|let users?|upload|search|filter|book|chat|message|track|compare|generate|edit|share|download|cart|checkout|login|sign in|map|timer|quiz)\b/i.test(affirmativeText)) {
        addEvidence('features', 'requirement', 'Functional requirement', affirmativeText);
      }

      if (/\b(?:copy|photos?|images?|video|articles?|inventory|products?|case studies|content|provided assets?|placeholder|sprites?|tilemaps?|textures?|game assets?|3d models?)\b/i.test(affirmativeText)) {
        addEvidence('content', 'requirement', 'Content requirement', affirmativeText);
      }

      if (/\b(?:database|data|storage|persist|cms|content source|spreadsheet|csv|json|analytics|real-time|realtime|save game|save data|checkpoint)\b/i.test(affirmativeText)) {
        addEvidence('data', 'requirement', 'Data requirement', affirmativeText);
      }

      if (/\b(?:api|stripe|paypal|shopify|firebase|supabase|openai|mapbox|google|integration|webhook|oauth|sendgrid|resend|phaser|pixi|three\.?js|babylon|rapier|matter\.?js|colyseus|nakama)\b/i.test(affirmativeText)) {
        addEvidence('integrations', 'requirement', 'Integration requirement', affirmativeText);
      }

      if (/\b(?:admin|moderation|approve|approval|review|confirmation|fulfillment|notification|email flow|workflow|roles?|permissions?)\b/i.test(affirmativeText)) {
        addEvidence('operations', 'requirement', 'Operational workflow', affirmativeText);
      }

      if (/\b(?:deadline|budget|mobile|responsive|browser|performance|accessib|seo|offline|security|privacy|must use|do not use|fps|frames per second|resolution|aspect ratio|gamepad|touch controls?)\b/i.test(affirmativeText)) {
        addEvidence('constraints', 'constraint', 'Delivery constraint', affirmativeText);
      }

      if (/\b(?:conversion|success|metric|goal|kpi|increase|reduce|measure|so that|outcome)\b/i.test(affirmativeText)) {
        addEvidence('success_criteria', 'requirement', 'Desired outcome', affirmativeText);
      }

      if (turnIndex === 1 && !isNegativeScope) {
        detectedRules.forEach((rule) => {
          if (!rule.inferredDefault) return;
          addEvidence(
            rule.inferredDefault.facet,
            'assumption',
            rule.inferredDefault.label,
            rule.inferredDefault.detail,
            'inferred',
            0.68,
            `Inferred from the ${rule.id} project archetype in: "${text}"`,
          );
        });
      }

      // Short answers often contain no classification cue. Attach them to the
      // exact gap the agent just asked about instead of manufacturing a feature.
      if (!capturedUserDirection && !delegatesDecisions) {
        const priorGap = this.rankOpenGaps(prevSpec.gapRegistry)[0];
        if (priorGap) {
          addEvidence(
            priorGap.facet,
            priorGap.facet === 'visual_direction' ? 'preference' : 'requirement',
            priorGap.label,
            text,
          );
        } else if (hasSpecificDirection) {
          addEvidence('features', 'requirement', 'Additional project direction', text, 'confirmed', 0.8);
        }
      }
    }

    const explicitlyExcludedArchetypes = new Set(
      activeEvidence(ledger)
        .filter((item) => item.kind === 'non_goal')
        .flatMap((item) => Object.entries(ARCHETYPE_IDENTITY_PATTERNS)
          .filter(([, pattern]) => pattern.test(item.detail))
          .map(([id]) => id)),
    );
    projectArchetypes = projectArchetypes.filter((item) => !explicitlyExcludedArchetypes.has(item));
    perceivedComplexity = this.highestComplexity(
      ARCHETYPE_RULES
        .filter((rule) => projectArchetypes.includes(rule.id))
        .map((rule) => rule.complexity),
      prevSpec.inferredContext.perceivedComplexity,
    );

    const previousExtensions = prevSpec.extensions ?? {};
    const extensionContext: BuildSpecExtensionContext = {
      latestTurn: text,
      dialogue: combinedDialogue,
      turnIndex,
      archetypes: projectArchetypes,
      evidence: activeEvidence(ledger),
      previousExtensions,
    };
    const resolvedExtensions = BuildSpecExtensionRegistry.resolve(extensionContext);
    const matchedExtensionIds = new Set(
      resolvedExtensions.map((extension) => extension.definition.id),
    );
    const extensionActivations: Record<string, BuildSpecExtensionActivation> = {};
    const activatedExtensionIds: string[] = [];
    const deactivatedExtensionIds: string[] = [];

    resolvedExtensions.forEach((resolved) => {
      const extension = resolved.definition;
      const previous = previousExtensions[extension.id];
      const detectedFrom = previous?.detectedFrom ?? text;
      extensionActivations[extension.id] = {
        id: extension.id,
        version: extension.version ?? '1.0.0',
        label: extension.label,
        description: extension.description ?? `${extension.label} capability extension.`,
        category: extension.category,
        status: 'active',
        confidence: resolved.activation.confidence,
        detectedFrom,
        activationReasons: resolved.activation.reasons,
        firstSeenTurn: previous?.firstSeenTurn ?? turnIndex,
        updatedAtTurn: turnIndex,
        buildGuidance: normalizeBuildGuidance(extension.id, resolved.contributions.guidance),
      };

      if (!previous || previous.status === 'inactive') {
        activatedExtensionIds.push(extension.id);
      }

      resolved.contributions.evidence.forEach((proposal) => {
        if (proposal.mergeStrategy === 'replace_extension') {
          activeEvidence(ledger)
            .filter((item) => item.extensionId === extension.id)
            .forEach(supersede);
        } else if (proposal.mergeStrategy === 'replace_extension_facet') {
          activeEvidence(ledger)
            .filter((item) => item.extensionId === extension.id && item.facet === proposal.facet)
            .forEach(supersede);
        }

        addEvidence(
          proposal.facet,
          proposal.kind,
          proposal.label,
          proposal.detail,
          proposal.status ?? 'inferred',
          proposal.confidence ?? 0.76,
          `Proposed by the ${extension.label} extension after: "${detectedFrom}"`,
          extension.id,
        );
      });
    });

    Object.values(previousExtensions).forEach((previous) => {
      if (matchedExtensionIds.has(previous.id)) return;
      if (previous.status === 'active') {
        deactivatedExtensionIds.push(previous.id);
        activeEvidence(ledger)
          .filter((item) => item.extensionId === previous.id)
          .forEach(supersede);
      }
      extensionActivations[previous.id] = {
        ...previous,
        status: 'inactive',
        updatedAtTurn: turnIndex,
      };
    });

    const riskRegister: Record<string, BuildSpecRisk> = Object.fromEntries(
      Object.entries(prevSpec.riskRegister ?? {}).map(([id, risk]) => [
        id,
        { ...risk, status: 'inactive' as const, updatedAtTurn: turnIndex },
      ]),
    );
    const acceptanceCriteria: Record<string, BuildSpecAcceptanceCriterion> = Object.fromEntries(
      Object.entries(prevSpec.acceptanceCriteria ?? {}).map(([id, criterion]) => [
        id,
        { ...criterion, active: false },
      ]),
    );
    const testScenarios: Record<string, BuildSpecTestScenario> = Object.fromEntries(
      Object.entries(prevSpec.testScenarios ?? {}).map(([id, scenario]) => [
        id,
        { ...scenario, active: false },
      ]),
    );
    const addedRiskIds: string[] = [];
    const addedAcceptanceCriterionIds: string[] = [];
    const addedTestScenarioIds: string[] = [];

    resolvedExtensions.forEach((resolved) => {
      const extensionId = resolved.definition.id;
      resolved.contributions.risks.forEach((proposal) => {
        const id = `risk_${extensionId}_${proposal.id}`;
        const existing = riskRegister[id];
        if (!existing) addedRiskIds.push(id);
        riskRegister[id] = {
          id,
          title: proposal.title,
          description: proposal.description,
          severity: proposal.severity,
          likelihood: proposal.likelihood,
          mitigation: proposal.mitigation,
          status: existing && ['mitigated', 'accepted'].includes(existing.status)
            ? existing.status as 'mitigated' | 'accepted'
            : 'open',
          sourceExtensionId: extensionId,
          firstSeenTurn: existing?.firstSeenTurn ?? turnIndex,
          updatedAtTurn: turnIndex,
        };
      });
      resolved.contributions.acceptanceCriteria.forEach((proposal) => {
        const id = `accept_${extensionId}_${proposal.id}`;
        if (!acceptanceCriteria[id]) addedAcceptanceCriterionIds.push(id);
        acceptanceCriteria[id] = {
          id,
          category: proposal.category,
          statement: proposal.statement,
          verification: proposal.verification,
          priority: proposal.priority,
          active: true,
          sourceExtensionId: extensionId,
        };
      });
      resolved.contributions.testScenarios.forEach((proposal) => {
        const id = `test_${extensionId}_${proposal.id}`;
        if (!testScenarios[id]) addedTestScenarioIds.push(id);
        testScenarios[id] = {
          id,
          name: proposal.name,
          kind: proposal.kind,
          setup: proposal.setup,
          action: proposal.action,
          expectedOutcome: proposal.expectedOutcome,
          active: true,
          sourceExtensionId: extensionId,
        };
      });
    });

    perceivedComplexity = this.highestComplexity(
      [
        ...ARCHETYPE_RULES
          .filter((rule) => projectArchetypes.includes(rule.id))
          .map((rule) => rule.complexity),
        ...resolvedExtensions
          .map((extension) => extension.contributions.complexity?.level)
          .filter((complexity): complexity is InferredUserContext['perceivedComplexity'] => Boolean(complexity)),
      ],
      perceivedComplexity,
    );

    const requirementsBeforeDelegation = this.buildGapRequirements(
      ledger,
      projectArchetypes,
      resolvedExtensions,
      extensionContext,
    );

    if (delegatesDecisions) {
      requirementsBeforeDelegation
        .filter((requirement) => !requirement.satisfiedBy)
        .forEach((requirement) => {
          addEvidence(
            requirement.gap.facet,
            'assumption',
            `Agency default: ${requirement.gap.label}`,
            requirement.gap.suggestedDefault,
            'assumed',
            requirement.gap.defaultConfidence ?? 0.72,
            text,
            requirement.gap.extensionId,
          );
        });
    }

    const gapRegistry = this.reconcileGaps(
      prevSpec.gapRegistry,
      requirementsBeforeDelegation,
      turnIndex,
      delegatesDecisions,
    );
    const readiness = this.assessReadiness(requirementsBeforeDelegation, gapRegistry, delegatesDecisions);
    const newHistory = [...prevSpec.rawDialogueHistory, text];
    const openedGapIds = Object.values(gapRegistry)
      .filter((gap) => gap.status === 'open' && !previousOpenGapIds.has(gap.id))
      .map((gap) => gap.id);
    const resolvedGapIds = Object.values(gapRegistry)
      .filter((gap) => gap.status !== 'open' && previousOpenGapIds.has(gap.id))
      .map((gap) => gap.id);

    const mutationRecord: SpecMutationRecord = {
      id: `mut_${stableHash(`${nextVersion}:${normalize(text)}:${timestamp}`)}`,
      timestamp,
      turnIndex,
      triggerPhrase: text,
      addedEvidenceIds,
      supersededEvidenceIds,
      openedGapIds,
      resolvedGapIds,
      activatedExtensionIds,
      deactivatedExtensionIds,
      addedRiskIds,
      addedAcceptanceCriterionIds,
      addedTestScenarioIds,
      coverageDelta: readiness.coveragePercent - prevSpec.readiness.coveragePercent,
    };

    const dynamicTags = Array.from(
      new Set([
        ...projectArchetypes,
        ...resolvedExtensions.map((extension) => extension.definition.id),
        ...activeEvidence(ledger).map((item) => item.facet),
      ]),
    );

    return {
      ...prevSpec,
      updatedAt: timestamp,
      version: nextVersion,
      inferredContext: {
        ...prevSpec.inferredContext,
        primaryConcept: turnIndex === 1
          || replacedCoreDirection
          || (!hadIntentBeforeTurn && evidenceForFacet(ledger, 'intent'))
          ? this.extractPrimaryConcept(primaryConceptSource)
          : prevSpec.inferredContext.primaryConcept,
        perceivedComplexity,
        projectArchetypes,
        dynamicTags,
      },
      scopeLedger: ledger,
      gapRegistry,
      extensions: extensionActivations,
      riskRegister,
      acceptanceCriteria,
      testScenarios,
      mutationHistory: [mutationRecord, ...prevSpec.mutationHistory],
      readiness,
      rawDialogueHistory: newHistory,
      accumulatedPrompt: newHistory.join('\n'),
    };
  }

  private static highestComplexity(
    detected: InferredUserContext['perceivedComplexity'][],
    fallback: InferredUserContext['perceivedComplexity'],
  ): InferredUserContext['perceivedComplexity'] {
    const ranking: Record<InferredUserContext['perceivedComplexity'], number> = {
      lightweight: 0,
      interactive: 1,
      full_application: 2,
    };
    const candidates = detected.length > 0 ? detected : [fallback];
    return candidates.sort((a, b) => ranking[b] - ranking[a])[0];
  }

  private static makeGap(
    id: string,
    facet: ScopeFacet,
    label: string,
    question: string,
    whyItMatters: string,
    severity: BriefGapSeverity,
    suggestedDefault: string,
    satisfiedBy?: string,
    extensionId?: string,
    priority?: number,
    defaultMode?: BriefGap['defaultMode'],
    defaultConfidence?: number,
  ): GapRequirement {
    return {
      gap: {
        id,
        facet,
        label,
        question,
        whyItMatters,
        severity,
        suggestedDefault,
        extensionId,
        priority,
        defaultMode,
        defaultConfidence,
      },
      satisfiedBy,
    };
  }

  private static buildGapRequirements(
    ledger: Record<string, ScopeEvidence>,
    archetypes: string[],
    extensions: ResolvedBuildSpecExtension[],
    extensionContext: Readonly<BuildSpecExtensionContext>,
  ): GapRequirement[] {
    const intent = evidenceForFacet(ledger, 'intent');
    const experience = matchesAnyFacet(ledger, ['experience', 'features', 'structure']);
    const audience = evidenceForFacet(ledger, 'audience');
    const visual = evidenceForFacet(ledger, 'visual_direction');
    const success = evidenceForFacet(ledger, 'success_criteria');
    const requirements: GapRequirement[] = [
      this.makeGap(
        'gap_project_intent',
        'intent',
        FACET_LABELS.intent,
        "What's the main goal of your app?",
        'Helps shape the overall layout and core features.',
        'blocking',
        'Create a focused, polished web experience around the main goal.',
        intent?.id,
      ),
      this.makeGap(
        'gap_core_experience',
        'experience',
        FACET_LABELS.experience,
        'What main action should users take when they open the app?',
        'Keeps the home screen clear and easy to navigate.',
        'blocking',
        'Center the app on the primary action with intuitive interaction.',
        experience?.id,
      ),
      this.makeGap(
        'gap_primary_audience',
        'audience',
        FACET_LABELS.audience,
        'Who is the main audience for this app?',
        'Helps tailor the language, tone, and design density.',
        'important',
        'Design for a general user with clean visual hierarchy.',
        audience?.id,
      ),
      this.makeGap(
        'gap_visual_direction',
        'visual_direction',
        FACET_LABELS.visual_direction,
        'What look or theme do you prefer—like dark and modern, or light and clean?',
        'Sets the visual feel and color scheme.',
        'important',
        'Establish a sleek, balanced visual style with high contrast.',
        visual?.id,
      ),
      this.makeGap(
        'gap_success_criteria',
        'success_criteria',
        FACET_LABELS.success_criteria,
        'What key feature will make this app feel complete for you?',
        'Ensures the first build hits your main target.',
        'advisory',
        'Optimize for a seamless user experience.',
        success?.id,
      ),
    ];

    const needsContent = archetypes.some((item) => ['commerce', 'content', 'portfolio', 'marketing'].includes(item));
    if (needsContent) {
      const content = evidenceForFacet(ledger, 'content');
      requirements.push(
        this.makeGap(
          'gap_content_source',
          'content',
          FACET_LABELS.content,
          'Would you like me to include realistic sample content and images?',
          'Populates the app so it looks great right away.',
          'advisory',
          'Use clear sample copy and high-quality placeholder images.',
          content?.id,
        ),
      );
    }

    const needsData = archetypes.some((item) => ['commerce', 'dashboard', 'booking', 'marketplace', 'community'].includes(item));
    if (needsData) {
      const data = evidenceForFacet(ledger, 'data');
      requirements.push(
        this.makeGap(
          'gap_data_source',
          'data',
          FACET_LABELS.data,
          'Should I include sample data so you can test interactive features immediately?',
          'Ensures lists and forms work out of the box.',
          'important',
          'Use responsive sample data ready for user testing.',
          data?.id,
        ),
      );
    }

    if (archetypes.some((item) => ['commerce', 'marketplace'].includes(item))) {
      const payments = evidenceForFacet(ledger, 'integrations', /stripe|paypal|payment|checkout provider/i);
      requirements.push(
        this.makeGap(
          'gap_payment_flow',
          'integrations',
          'Payment flow',
          'Would you like a demo checkout process included?',
          'Lets users experience purchasing without real charges.',
          'important',
          'Build a simulated checkout modal with realistic confirmation states.',
          payments?.id,
        ),
      );
    }

    if (archetypes.some((item) => ['booking', 'community', 'marketplace'].includes(item))) {
      const operations = evidenceForFacet(ledger, 'operations');
      requirements.push(
        this.makeGap(
          'gap_operational_workflow',
          'operations',
          FACET_LABELS.operations,
          'Should we show a confirmation message after an action is completed?',
          'Gives instant visual feedback when actions succeed.',
          'important',
          'Show clear success states and confirmation notices.',
          operations?.id,
        ),
      );
    }

    const extensionEvidence = activeEvidence(ledger).filter((item) => item.kind !== 'non_goal');
    extensions.forEach((resolved) => {
      const extension = resolved.definition;
      resolved.contributions.gaps.forEach((proposal) => {
        const assumedLabel = `Agency default: ${proposal.label}`;
        const satisfaction = proposal.satisfaction;
        const satisfactionFacets = satisfaction?.facets ?? proposal.satisfiedByFacets ?? [proposal.facet];
        const satisfactionPattern = satisfaction?.pattern ?? proposal.satisfiedByPattern;
        const allowedStatuses = satisfaction?.statuses ?? ['confirmed', 'assumed'];
        const acceptedDefault = extensionEvidence.find((item) => item.label === assumedLabel);
        const satisfied = acceptedDefault ?? (satisfaction?.evaluate
          ? satisfaction.evaluate(extensionEvidence, extensionContext)
          : extensionEvidence.find((item) => {
              if (!allowedStatuses.includes(item.status as 'confirmed' | 'assumed')) return false;
              if (!satisfactionFacets.includes(item.facet)) return false;
              if (!satisfactionPattern) return true;
              satisfactionPattern.lastIndex = 0;
              return satisfactionPattern.test(item.detail);
            }));
        const defaultResolution = proposal.default;
        const suggestedDefault = defaultResolution?.detail
          ?? proposal.suggestedDefault
          ?? `Use a reversible prototype default for ${proposal.label.toLowerCase()}.`;

        requirements.push(this.makeGap(
          `gap_ext_${extension.id}_${proposal.id}`,
          proposal.facet,
          proposal.label,
          proposal.question,
          proposal.whyItMatters,
          proposal.severity,
          suggestedDefault,
          satisfied?.id,
          extension.id,
          proposal.priority,
          defaultResolution?.mode ?? 'prototype',
          defaultResolution?.confidence,
        ));
      });
    });

    return requirements;
  }

  private static reconcileGaps(
    previous: Record<string, BriefGap>,
    requirements: GapRequirement[],
    turnIndex: number,
    delegateDecisions: boolean,
  ): Record<string, BriefGap> {
    const next: Record<string, BriefGap> = { ...previous };
    const requirementIds = new Set(requirements.map((requirement) => requirement.gap.id));

    Object.values(previous).forEach((gap) => {
      if (!requirementIds.has(gap.id) && gap.status === 'open') {
        next[gap.id] = { ...gap, status: 'dismissed', resolvedAtTurn: turnIndex };
      }
    });

    requirements.forEach(({ gap, satisfiedBy }) => {
      const existing = previous[gap.id];
      if (satisfiedBy) {
        next[gap.id] = {
          ...gap,
          status: 'resolved',
          discoveredAtTurn: existing?.discoveredAtTurn ?? turnIndex,
          resolvedAtTurn: turnIndex,
          resolvedByEvidenceId: satisfiedBy,
        };
        return;
      }

      if (delegateDecisions) {
        next[gap.id] = {
          ...gap,
          status: 'assumed',
          discoveredAtTurn: existing?.discoveredAtTurn ?? turnIndex,
          resolvedAtTurn: turnIndex,
        };
        return;
      }

      next[gap.id] = {
        ...gap,
        status: 'open',
        discoveredAtTurn: existing?.discoveredAtTurn ?? turnIndex,
      };
    });

    return next;
  }

  private static assessReadiness(
    requirements: GapRequirement[],
    registry: Record<string, BriefGap>,
    delegatedThisTurn: boolean,
  ): BuildReadinessAssessment {
    const relevantGaps = requirements.map((requirement) => registry[requirement.gap.id]);
    const openGaps = relevantGaps.filter((gap) => gap.status === 'open');
    const assumedGaps = relevantGaps.filter((gap) => gap.status === 'assumed');
    const totalWeight = requirements.reduce(
      (sum, requirement) => sum + SEVERITY_WEIGHT[requirement.gap.severity],
      0,
    );
    const earnedWeight = requirements.reduce((sum, requirement) => {
      const gap = registry[requirement.gap.id];
      if (gap.status === 'open') return sum;
      if (gap.status === 'assumed') return sum + SEVERITY_WEIGHT[gap.severity] * 0.72;
      return sum + SEVERITY_WEIGHT[gap.severity];
    }, 0);
    const coveragePercent = totalWeight > 0
      ? Math.round((earnedWeight / totalWeight) * 100)
      : 100;
    const blockingGapCount = openGaps.filter((gap) => gap.severity === 'blocking').length;
    const importantGapCount = openGaps.filter((gap) => gap.severity === 'important').length;
    const ranked = this.rankOpenGaps(registry);

    let status: BuildReadinessAssessment['status'];
    let summary: string;
    if (blockingGapCount > 0) {
      status = 'needs_direction';
      summary = `${blockingGapCount} foundational decision${blockingGapCount === 1 ? '' : 's'} need direction. Building is still available with documented agency defaults.`;
    } else if (openGaps.length > 0 || assumedGaps.length > 0 || delegatedThisTurn) {
      status = 'buildable_with_assumptions';
      summary = `${openGaps.length} open decision${openGaps.length === 1 ? '' : 's'} can be handled with explicit agency assumptions.`;
    } else {
      status = 'buildable';
      summary = 'The core experience is defined; remaining implementation choices can be made during the build.';
    }

    return {
      status,
      coveragePercent,
      canBuild: true,
      openGapCount: openGaps.length,
      blockingGapCount,
      importantGapCount,
      nextBestGapId: ranked[0]?.id,
      nextBestQuestion: ranked[0]?.question,
      summary,
    };
  }

  private static rankOpenGaps(registry: Record<string, BriefGap>): BriefGap[] {
    const ranking: Record<BriefGapSeverity, number> = { blocking: 0, important: 1, advisory: 2 };
    return Object.values(registry)
      .filter((gap) => gap.status === 'open')
      .sort((a, b) =>
        ranking[a.severity] - ranking[b.severity]
        || (a.priority ?? 50) - (b.priority ?? 50)
        || a.discoveredAtTurn - b.discoveredAtTurn);
  }
}
