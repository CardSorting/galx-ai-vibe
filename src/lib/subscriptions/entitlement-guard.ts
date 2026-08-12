import { EntitlementService } from './entitlement-service';
import { createClient } from '@/lib/supabase/server';

export interface EntitlementCheckResult {
  allowed: boolean;
  reason?: string;
  planId: string;
  currentUsage?: number;
  limit?: number;
  statusCode?: number;
}

export class SubscriptionEntitlementGuard {
  /**
   * Validates whether a user is entitled to perform a build compilation.
   */
  static async assertBuildEntitlement(userId: string): Promise<EntitlementCheckResult> {
    if (!userId) {
      return { allowed: false, reason: 'Unauthenticated user', planId: 'starter', statusCode: 401 };
    }

    try {
      const supabase = await createClient();

      // Fetch subscription
      const { data: sub } = await supabase
        .from('user_subscriptions')
        .select('plan_id, status')
        .eq('user_id', userId)
        .single();

      const planId = sub?.plan_id || 'starter';
      const planLimits = EntitlementService.getPlanLimits(planId);

      // Fetch usage ledger
      const { data: ledger } = await supabase
        .from('user_usage_ledger')
        .select('monthly_build_count, monthly_build_limit')
        .eq('user_id', userId)
        .single();

      const currentCount = ledger?.monthly_build_count ?? 0;
      const limit = ledger?.monthly_build_limit ?? planLimits.monthlyBuildLimit;

      if (currentCount >= limit) {
        return {
          allowed: false,
          reason: `Monthly build credit quota (${limit}/${limit}) reached for ${planId.toUpperCase()} plan. Upgrade to PRO for 500 builds/mo.`,
          planId,
          currentUsage: currentCount,
          limit,
          statusCode: 429,
        };
      }

      return {
        allowed: true,
        planId,
        currentUsage: currentCount,
        limit,
      };
    } catch (err: any) {
      // Fail open defensively if DB fetch is unavailable
      return { allowed: true, planId: 'starter' };
    }
  }

  /**
   * Atomically records a metered usage event log in Supabase.
   */
  static async recordUsageEvent(
    userId: string,
    metricName: 'build_credit' | 'ai_tokens' | 'storage_bytes' | 'custom_domain',
    unitsConsumed: number = 1,
    metadata: Record<string, any> = {},
    idempotencyKey?: string
  ): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const supabase = await createClient();

      const { data, error } = await (supabase as any).rpc('record_metered_usage_event', {
        p_user_id: userId,
        p_metric_name: metricName,
        p_units: unitsConsumed,
        p_metadata: metadata,
        p_idempotency_key: idempotencyKey || null,
      });

      if (error) {
        return { success: false, error: error.message };
      }

      const resObj = (data as any) || {};
      return { success: resObj.success ?? true, data: resObj };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }
}
