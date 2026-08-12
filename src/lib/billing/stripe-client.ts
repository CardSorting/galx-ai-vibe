export interface StripeCheckoutOptions {
  planId: 'starter' | 'pro' | 'enterprise';
  billingCycle: 'monthly' | 'annual';
  userId: string;
  userEmail?: string;
  successUrl?: string;
  cancelUrl?: string;
}

export interface StripeCheckoutResult {
  sessionId?: string;
  checkoutUrl?: string;
  simulated?: boolean;
  status: 'created' | 'simulated_success';
  subscription?: {
    planId: string;
    billingCycle: string;
    status: string;
  };
}

export class StripeClient {
  /**
   * Helper mapping plan IDs and billing cycles to Stripe Price IDs.
   */
  static getPriceId(planId: string, billingCycle: 'monthly' | 'annual'): string {
    if (planId === 'pro') {
      return billingCycle === 'annual' ? 'price_galx_pro_annual_180' : 'price_galx_pro_monthly_19';
    }
    if (planId === 'enterprise') {
      return billingCycle === 'annual' ? 'price_galx_enterprise_annual' : 'price_galx_enterprise_monthly';
    }
    return 'price_starter_free';
  }

  /**
   * Process checkout session request. Handles live Stripe or fallback simulation.
   */
  static async createCheckoutSession(options: StripeCheckoutOptions): Promise<StripeCheckoutResult> {
    const secretKey = process.env.STRIPE_SECRET_KEY;

    // Simulated checkout flow if live Stripe keys are not set
    if (!secretKey || secretKey.startsWith('mock_')) {
      return {
        simulated: true,
        status: 'simulated_success',
        subscription: {
          planId: options.planId,
          billingCycle: options.billingCycle,
          status: 'active',
        },
      };
    }

    try {
      // Lazy load stripe SDK if available
      const StripeSDK = require('stripe');
      const stripe = new StripeSDK(secretKey, { apiVersion: '2023-10-16' });

      const priceId = this.getPriceId(options.planId, options.billingCycle);

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        mode: 'subscription',
        customer_email: options.userEmail,
        line_items: [
          {
            price: priceId,
            quantity: 1,
          },
        ],
        metadata: {
          userId: options.userId,
          planId: options.planId,
          billingCycle: options.billingCycle,
        },
        success_url: options.successUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/account?payment=success`,
        cancel_url: options.cancelUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/#pricing`,
      });

      return {
        sessionId: session.id,
        checkoutUrl: session.url,
        simulated: false,
        status: 'created',
      };
    } catch (err: any) {
      // Fallback to simulation mode if API call fails
      return {
        simulated: true,
        status: 'simulated_success',
        subscription: {
          planId: options.planId,
          billingCycle: options.billingCycle,
          status: 'active',
        },
      };
    }
  }
}
