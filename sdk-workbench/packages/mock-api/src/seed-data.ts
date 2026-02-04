/**
 * Seed data for demo sites
 */

import type {
  Site,
  Container,
  SDKConfig,
  Story,
  PropertyDefinition,
  PagenameDefinition,
} from '@workbench/types';

import {
  putSite,
  putContainer,
  putConfig,
  isDatabaseSeeded,
  generateId,
} from './database';

// ============================================================================
// Demo Site 1: E-commerce
// ============================================================================

const ecommerceSite: Site = {
  siteKey: 'demo-ecommerce',
  siteName: 'Demo E-commerce Store',
  workgroup: 'Demo',
  workgroupId: 'wg-demo',
  containers: ['live', 'draft'],
  region: 'US',
  createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
  status: 'active',
  sdkVersion: '2.5.0',
};

const ecommerceProperties: PropertyDefinition[] = [
  {
    id: 'prop-cart-value',
    name: 'cartValue',
    type: 'dataLayer',
    path: 'ecommerce.cart.total',
    description: 'Total cart value',
    transform: 'number',
  },
  {
    id: 'prop-cart-items',
    name: 'cartItemCount',
    type: 'dataLayer',
    path: 'ecommerce.cart.itemCount',
    description: 'Number of items in cart',
    transform: 'number',
  },
  {
    id: 'prop-user-type',
    name: 'userType',
    type: 'cookie',
    cookieName: 'user_segment',
    defaultValue: 'guest',
    description: 'User segment type',
  },
  {
    id: 'prop-page-category',
    name: 'pageCategory',
    type: 'dataLayer',
    path: 'page.category',
    description: 'Current page category',
  },
];

const ecommercePagenames: PagenameDefinition[] = [
  {
    id: 'pn-home',
    name: 'Homepage',
    pattern: '/',
    type: 'exact',
    priority: 1,
  },
  {
    id: 'pn-product',
    name: 'Product Page',
    pattern: '/products/',
    type: 'contains',
    priority: 2,
  },
  {
    id: 'pn-cart',
    name: 'Shopping Cart',
    pattern: '/cart',
    type: 'exact',
    priority: 1,
  },
  {
    id: 'pn-checkout',
    name: 'Checkout',
    pattern: '/checkout',
    type: 'startsWith',
    priority: 1,
  },
];

const ecommerceStories: Story[] = [
  {
    id: 'story-cart-abandon',
    name: 'Cart Abandonment Survey',
    enabled: true,
    description: 'Show survey when user attempts to leave with items in cart',
    tags: ['cart', 'exit-intent'],
    repeatAfter: { type: 'days', value: 7 },
    steps: [
      { type: 'checkUrl', comparator: 'contains', value: '/cart' },
      { type: 'checkProperty', property: 'cartItemCount', comparator: 'greater', value: 0 },
      { type: 'demand', event: 'exitIntent', timeout: 60000 },
      { type: 'showModalSurvey', surveyId: 'survey-cart-abandon', options: { position: 'center' } },
    ],
  },
  {
    id: 'story-post-purchase',
    name: 'Post Purchase NPS',
    enabled: true,
    description: 'Show NPS survey after successful purchase',
    tags: ['nps', 'post-purchase'],
    repeatAfter: { type: 'days', value: 30 },
    steps: [
      { type: 'checkUrl', comparator: 'contains', value: '/order-confirmation' },
      { type: 'wait', value: 3000 },
      { type: 'showInvite', surveyId: 'survey-nps', inviteConfig: { title: 'Quick feedback?', message: 'How was your shopping experience?', acceptText: 'Share Feedback', declineText: 'Maybe Later', position: 'bottom-right' } },
    ],
  },
  {
    id: 'story-product-feedback',
    name: 'Product Page Feedback',
    enabled: true,
    description: 'Collect feedback on product pages for engaged users',
    tags: ['product', 'feedback'],
    repeatAfter: 'session',
    steps: [
      { type: 'checkUrl', comparator: 'contains', value: '/products/' },
      { type: 'checkPageTime', comparator: 'greater', value: 30000 },
      { type: 'samplingRate', value: 10 },
      { type: 'showBadge', surveyId: 'survey-product-feedback', badgeConfig: { text: 'Feedback', position: 'bottom-right', pulseAnimation: true } },
    ],
  },
  {
    id: 'story-exit-intent-discount',
    name: 'Exit Intent Discount Offer',
    enabled: false,
    description: 'Show discount offer when user tries to leave without purchasing',
    tags: ['exit-intent', 'promo'],
    repeatAfter: { type: 'sessions', value: 3 },
    steps: [
      { type: 'checkProperty', property: 'userType', comparator: 'is', value: 'guest' },
      { type: 'surveyShown', comparator: 'is', value: false },
      { type: 'demand', event: 'exitIntent' },
      { type: 'showModalSurvey', surveyId: 'survey-discount-offer', options: { position: 'center', animation: 'slide' } },
    ],
  },
];

// ============================================================================
// Demo Site 2: SaaS Application
// ============================================================================

const saasSite: Site = {
  siteKey: 'demo-saas',
  siteName: 'Demo SaaS Dashboard',
  workgroup: 'Demo',
  workgroupId: 'wg-demo',
  containers: ['live', 'draft'],
  region: 'US',
  createdAt: Date.now() - 60 * 24 * 60 * 60 * 1000,
  status: 'active',
  sdkVersion: '2.5.0',
};

const saasProperties: PropertyDefinition[] = [
  {
    id: 'prop-plan-type',
    name: 'planType',
    type: 'dataLayer',
    path: 'user.subscription.plan',
    description: 'User subscription plan',
    defaultValue: 'free',
  },
  {
    id: 'prop-days-since-signup',
    name: 'daysSinceSignup',
    type: 'javascript',
    expression: 'Math.floor((Date.now() - window.userData.signupDate) / (1000 * 60 * 60 * 24))',
    description: 'Days since user signed up',
  },
  {
    id: 'prop-feature-usage',
    name: 'featureUsageCount',
    type: 'dataLayer',
    path: 'analytics.featureUsageThisSession',
    description: 'Features used this session',
    transform: 'number',
  },
  {
    id: 'prop-user-role',
    name: 'userRole',
    type: 'dataLayer',
    path: 'user.role',
    description: 'User role in organization',
  },
];

const saasPagenames: PagenameDefinition[] = [
  {
    id: 'pn-dashboard',
    name: 'Dashboard',
    pattern: '/dashboard',
    type: 'exact',
    priority: 1,
  },
  {
    id: 'pn-settings',
    name: 'Settings',
    pattern: '/settings',
    type: 'startsWith',
    priority: 1,
  },
  {
    id: 'pn-reports',
    name: 'Reports',
    pattern: '/reports',
    type: 'startsWith',
    priority: 2,
  },
  {
    id: 'pn-integrations',
    name: 'Integrations',
    pattern: '/integrations',
    type: 'startsWith',
    priority: 2,
  },
];

const saasStories: Story[] = [
  {
    id: 'story-nps-quarterly',
    name: 'Quarterly NPS Survey',
    enabled: true,
    description: 'Collect NPS from active users quarterly',
    tags: ['nps', 'quarterly'],
    repeatAfter: { type: 'days', value: 90 },
    steps: [
      { type: 'checkUrl', comparator: 'startsWith', value: '/dashboard' },
      { type: 'checkProperty', property: 'daysSinceSignup', comparator: 'greater', value: 14 },
      { type: 'checkPageViews', comparator: 'greaterOrEqual', value: 5, scope: 'total' },
      { type: 'wait', value: 5000 },
      { type: 'showInvite', surveyId: 'survey-nps', inviteConfig: { title: 'Quick question', message: 'How likely are you to recommend us?', acceptText: 'Share Feedback', declineText: 'Not Now', position: 'bottom-right', delay: 0 } },
    ],
  },
  {
    id: 'story-feature-feedback',
    name: 'New Feature Feedback',
    enabled: true,
    description: 'Collect feedback after using new features',
    tags: ['feature', 'feedback'],
    repeatAfter: { type: 'days', value: 14 },
    steps: [
      { type: 'checkUrl', comparator: 'contains', value: '/reports/new-analytics' },
      { type: 'checkProperty', property: 'featureUsageCount', comparator: 'greater', value: 3 },
      { type: 'showModalSurvey', surveyId: 'survey-feature-feedback', options: { position: 'center', closeOnOverlay: true } },
    ],
  },
  {
    id: 'story-onboarding-help',
    name: 'Onboarding Assistance',
    enabled: true,
    description: 'Offer help to new users on dashboard',
    tags: ['onboarding', 'help'],
    repeatAfter: 'never',
    steps: [
      { type: 'checkProperty', property: 'daysSinceSignup', comparator: 'lessOrEqual', value: 7 },
      { type: 'checkUrl', comparator: 'is', value: '/dashboard' },
      { type: 'wait', value: 10000 },
      { type: 'showBadge', surveyId: 'survey-onboarding', badgeConfig: { text: 'Need help?', position: 'bottom-right', icon: 'help' } },
    ],
  },
  {
    id: 'story-upgrade-prompt',
    name: 'Upgrade Prompt for Free Users',
    enabled: true,
    description: 'Show upgrade prompt to engaged free users',
    tags: ['upgrade', 'conversion'],
    repeatAfter: { type: 'days', value: 7 },
    steps: [
      { type: 'checkProperty', property: 'planType', comparator: 'is', value: 'free' },
      { type: 'checkProperty', property: 'featureUsageCount', comparator: 'greater', value: 10 },
      { type: 'samplingRate', value: 50 },
      { type: 'showModalSurvey', surveyId: 'survey-upgrade-interest', options: { position: 'center' } },
    ],
  },
  {
    id: 'story-session-recording',
    name: 'Session Recording for Support',
    enabled: false,
    description: 'Record sessions on settings pages for UX research',
    tags: ['recording', 'ux'],
    repeatAfter: 'always',
    steps: [
      { type: 'checkUrl', comparator: 'startsWith', value: '/settings' },
      { type: 'samplingRate', value: 5 },
      { type: 'startSessionRecording', options: { maskInputs: true, captureConsole: false } },
    ],
  },
];

// ============================================================================
// Demo Site 3: Marketing Website
// ============================================================================

const marketingSite: Site = {
  siteKey: 'demo-marketing',
  siteName: 'Demo Marketing Site',
  workgroup: 'Demo',
  workgroupId: 'wg-demo',
  containers: ['live', 'draft'],
  region: 'EMEA',
  createdAt: Date.now() - 90 * 24 * 60 * 60 * 1000,
  status: 'active',
  sdkVersion: '2.4.1',
};

const marketingProperties: PropertyDefinition[] = [
  {
    id: 'prop-utm-source',
    name: 'utmSource',
    type: 'url',
    urlParam: 'utm_source',
    description: 'UTM source parameter',
  },
  {
    id: 'prop-utm-campaign',
    name: 'utmCampaign',
    type: 'url',
    urlParam: 'utm_campaign',
    description: 'UTM campaign parameter',
  },
  {
    id: 'prop-scroll-depth',
    name: 'maxScrollDepth',
    type: 'javascript',
    expression: 'window.scrollTracker?.maxDepth || 0',
    description: 'Maximum scroll depth percentage',
    transform: 'number',
  },
  {
    id: 'prop-referrer',
    name: 'referrerDomain',
    type: 'javascript',
    expression: 'document.referrer ? new URL(document.referrer).hostname : "direct"',
    description: 'Referrer domain',
  },
];

const marketingPagenames: PagenameDefinition[] = [
  {
    id: 'pn-landing',
    name: 'Landing Page',
    pattern: '^/$|^/lp/',
    type: 'regexp',
    priority: 1,
  },
  {
    id: 'pn-pricing',
    name: 'Pricing',
    pattern: '/pricing',
    type: 'exact',
    priority: 1,
  },
  {
    id: 'pn-features',
    name: 'Features',
    pattern: '/features',
    type: 'startsWith',
    priority: 2,
  },
  {
    id: 'pn-blog',
    name: 'Blog',
    pattern: '/blog',
    type: 'startsWith',
    priority: 2,
  },
  {
    id: 'pn-contact',
    name: 'Contact',
    pattern: '/contact',
    type: 'exact',
    priority: 1,
  },
];

const marketingStories: Story[] = [
  {
    id: 'story-lead-capture',
    name: 'Lead Capture on Pricing Page',
    enabled: true,
    description: 'Capture leads from engaged pricing page visitors',
    tags: ['lead-gen', 'pricing'],
    repeatAfter: { type: 'days', value: 30 },
    steps: [
      { type: 'checkUrl', comparator: 'is', value: '/pricing' },
      { type: 'checkPageTime', comparator: 'greater', value: 20000 },
      { type: 'any', steps: [
        { type: 'demand', event: 'scroll:75', timeout: 60000 },
        { type: 'demand', event: 'exitIntent', timeout: 60000 },
      ]},
      { type: 'showModalSurvey', surveyId: 'survey-lead-capture', options: { position: 'center', animation: 'fade' } },
    ],
  },
  {
    id: 'story-blog-feedback',
    name: 'Blog Content Feedback',
    enabled: true,
    description: 'Collect feedback on blog posts from engaged readers',
    tags: ['blog', 'content'],
    repeatAfter: 'session',
    steps: [
      { type: 'checkUrl', comparator: 'startsWith', value: '/blog/' },
      { type: 'checkProperty', property: 'maxScrollDepth', comparator: 'greater', value: 70 },
      { type: 'samplingRate', value: 15 },
      { type: 'embedSurvey', surveyId: 'survey-content-feedback', selector: '#blog-footer', options: { width: '100%' } },
    ],
  },
  {
    id: 'story-exit-newsletter',
    name: 'Exit Intent Newsletter Signup',
    enabled: true,
    description: 'Prompt newsletter signup on exit',
    tags: ['newsletter', 'exit-intent'],
    repeatAfter: { type: 'days', value: 14 },
    steps: [
      { type: 'not', step: { type: 'checkCookie', cookie: 'newsletter_subscribed', comparator: 'exist' } },
      { type: 'checkPageViews', comparator: 'greaterOrEqual', value: 2, scope: 'session' },
      { type: 'demand', event: 'exitIntent' },
      { type: 'showModalSurvey', surveyId: 'survey-newsletter', options: { position: 'center' } },
    ],
  },
  {
    id: 'story-campaign-survey',
    name: 'Campaign Specific Survey',
    enabled: true,
    description: 'Show survey for specific marketing campaigns',
    tags: ['campaign', 'survey'],
    repeatAfter: 'never',
    steps: [
      { type: 'checkProperty', property: 'utmCampaign', comparator: 'is', value: 'summer-promo-2024' },
      { type: 'wait', value: 5000 },
      { type: 'showInvite', surveyId: 'survey-campaign', inviteConfig: { title: 'Special Offer!', message: 'You qualify for our summer promotion', acceptText: 'Learn More', declineText: 'No Thanks' } },
    ],
  },
];

// ============================================================================
// Config Builders
// ============================================================================

function createConfig(
  siteKey: string,
  container: string,
  region: 'US' | 'EMEA',
  stories: Story[],
  properties: PropertyDefinition[],
  pagenames: PagenameDefinition[]
): SDKConfig {
  return {
    siteKey,
    container,
    version: '1',
    region,
    modules: {
      qa: true,
      config: true,
      rulesEngine: true,
      surveyEngine: true,
      recordingEngine: true,
      visitor: true,
      storage: true,
      events: true,
    },
    stories,
    properties,
    pagenames,
    customCode: '',
    customCSS: '',
    integrations: [],
  };
}

function createContainer(
  siteKey: string,
  name: string,
  type: 'live' | 'draft' | 'sandbox'
): Container {
  const now = Date.now();
  return {
    name,
    siteKey,
    type,
    createdAt: now - 30 * 24 * 60 * 60 * 1000,
    updatedAt: now,
  };
}

// ============================================================================
// Seed Function
// ============================================================================

export async function seedDatabase(force = false): Promise<boolean> {
  const alreadySeeded = await isDatabaseSeeded();
  
  if (alreadySeeded && !force) {
    console.log('Database already seeded. Use force=true to reseed.');
    return false;
  }

  console.log('Seeding database with demo data...');

  // Seed E-commerce site
  await putSite(ecommerceSite);
  await putContainer(createContainer('demo-ecommerce', 'live', 'live'));
  await putContainer(createContainer('demo-ecommerce', 'draft', 'draft'));
  await putConfig(createConfig(
    'demo-ecommerce',
    'live',
    'US',
    ecommerceStories.map(s => ({ ...s, enabled: true })),
    ecommerceProperties,
    ecommercePagenames
  ));
  await putConfig(createConfig(
    'demo-ecommerce',
    'draft',
    'US',
    ecommerceStories,
    ecommerceProperties,
    ecommercePagenames
  ));

  // Seed SaaS site
  await putSite(saasSite);
  await putContainer(createContainer('demo-saas', 'live', 'live'));
  await putContainer(createContainer('demo-saas', 'draft', 'draft'));
  await putConfig(createConfig(
    'demo-saas',
    'live',
    'US',
    saasStories.filter(s => s.enabled).map(s => ({ ...s })),
    saasProperties,
    saasPagenames
  ));
  await putConfig(createConfig(
    'demo-saas',
    'draft',
    'US',
    saasStories,
    saasProperties,
    saasPagenames
  ));

  // Seed Marketing site
  await putSite(marketingSite);
  await putContainer(createContainer('demo-marketing', 'live', 'live'));
  await putContainer(createContainer('demo-marketing', 'draft', 'draft'));
  await putConfig(createConfig(
    'demo-marketing',
    'live',
    'EMEA',
    marketingStories.filter(s => s.enabled),
    marketingProperties,
    marketingPagenames
  ));
  await putConfig(createConfig(
    'demo-marketing',
    'draft',
    'EMEA',
    marketingStories,
    marketingProperties,
    marketingPagenames
  ));

  console.log('Database seeded successfully!');
  return true;
}

// Export demo data for testing
export const demoData = {
  ecommerce: {
    site: ecommerceSite,
    stories: ecommerceStories,
    properties: ecommerceProperties,
    pagenames: ecommercePagenames,
  },
  saas: {
    site: saasSite,
    stories: saasStories,
    properties: saasProperties,
    pagenames: saasPagenames,
  },
  marketing: {
    site: marketingSite,
    stories: marketingStories,
    properties: marketingProperties,
    pagenames: marketingPagenames,
  },
};
