export interface PlanEntitlements {
  planId: 'starter' | 'pro' | 'enterprise';
  monthlyBuildLimit: number;
  activeAppsLimit: number;
  customDomainsLimit: number;
  storageLimitBytes: number;
  priorityAstQueue: boolean;
  canExportZip: boolean;
}

export const PLAN_LIMITS: Record<'starter' | 'pro' | 'enterprise', PlanEntitlements> = {
  starter: {
    planId: 'starter',
    monthlyBuildLimit: 10,
    activeAppsLimit: 3,
    customDomainsLimit: 0,
    storageLimitBytes: 500 * 1024 * 1024, // 500MB
    priorityAstQueue: false,
    canExportZip: true,
  },
  pro: {
    planId: 'pro',
    monthlyBuildLimit: 500,
    activeAppsLimit: 50,
    customDomainsLimit: 5,
    storageLimitBytes: 10 * 1024 * 1024 * 1024, // 10GB
    priorityAstQueue: true,
    canExportZip: true,
  },
  enterprise: {
    planId: 'enterprise',
    monthlyBuildLimit: 10000,
    activeAppsLimit: 1000,
    customDomainsLimit: 100,
    storageLimitBytes: 100 * 1024 * 1024 * 1024, // 100GB
    priorityAstQueue: true,
    canExportZip: true,
  },
};

export class EntitlementService {
  /**
   * Returns plan entitlement limits for a given plan ID.
   */
  static getPlanLimits(planId: string): PlanEntitlements {
    const key = (planId?.toLowerCase() || 'starter') as 'starter' | 'pro' | 'enterprise';
    return PLAN_LIMITS[key] || PLAN_LIMITS.starter;
  }
}
