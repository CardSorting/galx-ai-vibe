# Buildspec extension contract

Extensions evolve the living brief without adding capability-specific branches
to the core inferrer. An extension moves through this pipeline on every turn:

1. Its activation rule evaluates the immutable dialogue and scope context.
2. Dependencies and conflicts are resolved deterministically.
3. Static and derived contributions are merged.
4. Evidence mutates the scope ledger according to its merge strategy.
5. Conditional gaps are plotted and tested against confirmed or assumed evidence.
6. Structured build guidance is compiled into the final build contract.

Coverage remains diagnostic. Even an important extension gap must provide a
safe, explicit default so it cannot recreate the old readiness deadlock.

## HTML5 game-development pack

`game-development.ts` provides a dependency-aware extension graph for browser
games. `html5_game_runtime` is the root capability; specialized systems activate
only when both the runtime and their own signals are present:

- action-mapped keyboard, pointer, touch, and gamepad input;
- sprite, tile, texture, model, loading, and asset-manifest pipelines;
- fixed-step physics, collision layers, hitboxes, triggers, and debug overlays;
- enemy/NPC state machines, encounters, spawning, and seeded debugging;
- authored or procedural level data, validation, and scene transitions;
- scores, unlocks, checkpoints, versioned saves, migration, and recovery;
- browser-unlocked audio, mix groups, feedback intensity, and reduced motion;
- authoritative multiplayer, lobby lifecycle, latency, reconciliation, and
  explicit prototype-versus-live-network boundaries;
- mobile viewport, safe area, orientation, touch, fullscreen, and optional PWA
  packaging behavior.

The game runtime contributes browser-specific mandates such as a single
`requestAnimationFrame` owner, bounded frame deltas, logical world coordinates,
visibility pause/resume behavior, device-pixel-ratio scaling, and teardown of
rendering or audio resources.

## Agency artifacts beyond scope

An extension can contribute more than evidence and questions. The resolved
contract also accepts:

- `risks`: severity, likelihood, impact description, and a concrete mitigation;
- `acceptanceCriteria`: a testable statement, verification method, discipline,
  and must/should priority;
- `testScenarios`: setup, action, expected outcome, and happy-path, edge,
  failure, recovery, or lifecycle classification.

These artifacts evolve with extension activation. If a capability is removed,
its risks become inactive and its acceptance criteria and scenarios leave the
active build contract. `agency_delivery_foundation` is always active and adds a
small baseline across functionality, usability, resilience, performance,
accessibility, security, delivery, first-use, failure, reload, keyboard, and
resize/resume behavior without introducing additional discovery gaps.

## Registering an application extension

```ts
import { BuildSpecExtensionRegistry } from '@/lib/buildspec';

const unregister = BuildSpecExtensionRegistry.register({
  id: 'weather_intelligence',
  version: '1.0.0',
  label: 'Weather Intelligence',
  description: 'Adds forecast freshness, provider, and uncertainty decisions.',
  category: 'data_and_integration',
  activation: {
    anyOf: [/weather radar|forecast/i],
    confidence: 0.94,
    priority: 60,
    reason: 'The experience depends on forecast data.',
  },
  derive: (context) => ({
    evidence: [{
      facet: 'data',
      kind: 'assumption',
      label: 'Forecast freshness',
      detail: `Forecast age is visible from discovery turn ${context.turnIndex}.`,
      status: 'inferred',
      mergeStrategy: 'replace_extension_facet',
    }],
    gaps: [{
      id: 'forecast_provider',
      facet: 'integrations',
      label: 'Forecast provider',
      question: 'Which forecast provider and update interval should be used?',
      whyItMatters: 'Providers expose different fields, limits, and freshness.',
      severity: 'important',
      priority: 10,
      default: {
        detail: 'Use deterministic forecast fixtures behind a provider adapter.',
        confidence: 0.9,
        mode: 'prototype',
      },
      satisfaction: {
        facets: ['integrations'],
        statuses: ['confirmed', 'assumed'],
        pattern: /weather api|forecast provider/i,
      },
    }],
    guidance: [{
      instruction: 'Display forecast age and never hide stale-data state.',
      priority: 'must',
      phase: 'validation',
    }],
  }),
});

// Useful for hot reload, tests, or feature teardown.
unregister();
```

## Contract choices

- Use `activation.evaluate` only when regex composition is insufficient.
- Use `derive` for context-sensitive evidence, gaps, complexity, or guidance.
- Prefer `replace_extension_facet` for a derived proposal that changes each turn.
- Give consequential uncertainty a low numeric `priority` and an explicit
  `requires_confirmation` default mode.
- Declare `requires` and `conflictsWith` relationships rather than relying on
  registration order.
- A satisfaction rule should accept confirmed or delegated assumptions, never
  inferred evidence alone.
