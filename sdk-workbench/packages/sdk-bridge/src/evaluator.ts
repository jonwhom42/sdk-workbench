/**
 * Story Evaluator - Evaluates story conditions and steps
 */

import type {
  Story,
  StoryStep,
  StoryState,
  StepResult,
  CheckUrlStep,
  CheckSelectorStep,
  CheckDeviceStep,
  CheckBrowserStep,
  CheckPageViewsStep,
  CheckPageTimeStep,
  CheckPropertyStep,
  CheckCookieStep,
  SamplingRateStep,
  SurveyShownStep,
  CheckDateStep,
  CheckTimeStep,
  WaitStep,
  DemandStep,
  AnyStep,
  AllStep,
  NotStep,
  StringComparator,
  NumericComparator,
  DeviceType,
} from '@workbench/types';

// ============================================================================
// Evaluation Context
// ============================================================================

export interface EvaluationContext {
  // Current page state
  url: string;
  referrer: string;
  
  // Device/Browser info
  device: DeviceType;
  browser: string;
  browserVersion: string;
  
  // Visitor state
  pageViews: number;
  sessionPageViews: number;
  pageTimeMs: number;
  
  // Custom properties
  properties: Record<string, unknown>;
  
  // Cookies
  cookies: Record<string, string>;
  
  // Survey history
  surveysShown: string[];
  
  // DOM access (optional - for selector checks)
  querySelector?: (selector: string) => Element | null;
  querySelectorAll?: (selector: string) => NodeListOf<Element>;
  
  // For sampling reproducibility
  samplingSeeds?: Record<string, number>;
  
  // Current timestamp (for date/time checks)
  now?: Date;
}

export interface EvaluatorOptions {
  /** Enable debug logging */
  debug?: boolean;
  /** Custom random function for sampling */
  randomFn?: () => number;
}

// ============================================================================
// StoryEvaluator Class
// ============================================================================

export class StoryEvaluator {
  private options: EvaluatorOptions;

  constructor(options: EvaluatorOptions = {}) {
    this.options = options;
  }

  // ==========================================================================
  // Main Evaluation Methods
  // ==========================================================================

  /**
   * Evaluate a complete story
   */
  evaluateStory(story: Story, context: EvaluationContext): StoryState {
    const state: StoryState = {
      story,
      status: 'pending',
      currentStepIndex: 0,
      stepResults: [],
      startedAt: Date.now(),
    };

    if (!story.enabled) {
      state.status = 'blocked';
      state.blockedReason = 'Story is disabled';
      state.blockedAt = Date.now();
      return state;
    }

    state.status = 'running';

    for (let i = 0; i < story.steps.length; i++) {
      const step = story.steps[i];
      state.currentStepIndex = i;
      
      const result = this.evaluateStep(step, context);
      state.stepResults.push(result);

      // For conditions, if failed, story is blocked
      if (this.isConditionStep(step) && !result.passed) {
        state.status = 'blocked';
        state.blockedAt = Date.now();
        state.blockedReason = result.explanation || `Condition failed at step ${i}`;
        return state;
      }

      // For utility steps like 'wait' and 'demand', they always pass in evaluation
      // (actual waiting happens at runtime)
    }

    state.status = 'completed';
    state.completedAt = Date.now();
    return state;
  }

  /**
   * Evaluate a single step
   */
  evaluateStep(step: StoryStep, context: EvaluationContext): StepResult {
    const startTime = Date.now();
    
    try {
      const result = this.evaluateStepInternal(step, context);
      return {
        step,
        index: 0,
        passed: result.passed,
        actualValue: result.actualValue,
        expectedValue: result.expectedValue,
        evaluatedAt: startTime,
        explanation: result.explanation,
      };
    } catch (err) {
      return {
        step,
        index: 0,
        passed: false,
        evaluatedAt: startTime,
        error: err instanceof Error ? err.message : String(err),
        explanation: `Error evaluating step: ${err}`,
      };
    }
  }

  private evaluateStepInternal(
    step: StoryStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue?: unknown; expectedValue?: unknown; explanation?: string } {
    const type = step.type;

    // Condition steps
    switch (type) {
      case 'checkUrl':
        return this.evaluateCheckUrl(step as CheckUrlStep, context);
      case 'checkSelector':
        return this.evaluateCheckSelector(step as CheckSelectorStep, context);
      case 'checkDevice':
        return this.evaluateCheckDevice(step as CheckDeviceStep, context);
      case 'checkBrowser':
        return this.evaluateCheckBrowser(step as CheckBrowserStep, context);
      case 'checkPageViews':
        return this.evaluateCheckPageViews(step as CheckPageViewsStep, context);
      case 'checkPageTime':
        return this.evaluateCheckPageTime(step as CheckPageTimeStep, context);
      case 'checkProperty':
        return this.evaluateCheckProperty(step as CheckPropertyStep, context);
      case 'checkCookie':
        return this.evaluateCheckCookie(step as CheckCookieStep, context);
      case 'samplingRate':
        return this.evaluateSamplingRate(step as SamplingRateStep, context);
      case 'surveyShown':
        return this.evaluateSurveyShown(step as SurveyShownStep, context);
      case 'checkDate':
        return this.evaluateCheckDate(step as CheckDateStep, context);
      case 'checkTime':
        return this.evaluateCheckTime(step as CheckTimeStep, context);

      // Utility steps
      case 'any':
        return this.evaluateAny(step as AnyStep, context);
      case 'all':
        return this.evaluateAll(step as AllStep, context);
      case 'not':
        return this.evaluateNot(step as NotStep, context);
      case 'wait':
        return this.evaluateWait(step as WaitStep);
      case 'demand':
        return this.evaluateDemand(step as DemandStep);

      // Action steps always pass during evaluation
      case 'showModalSurvey':
      case 'showInvite':
      case 'embedSurvey':
      case 'showBadge':
      case 'startSessionRecording':
      case 'setCookie':
      case 'setProperty':
      case 'triggerEvent':
      case 'executeCode':
        return { passed: true, explanation: `Action step: ${type}` };

      default:
        return { passed: false, explanation: `Unknown step type: ${type}` };
    }
  }

  // ==========================================================================
  // Condition Evaluators
  // ==========================================================================

  private evaluateCheckUrl(
    step: CheckUrlStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: string; expectedValue: string; explanation: string } {
    const actual = context.url;
    const expected = step.value;
    const passed = this.compareString(actual, step.comparator, expected);

    return {
      passed,
      actualValue: actual,
      expectedValue: expected,
      explanation: `URL '${actual}' ${step.comparator} '${expected}': ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckSelector(
    step: CheckSelectorStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: unknown; expectedValue: string; explanation: string } {
    if (!context.querySelector) {
      return {
        passed: false,
        actualValue: null,
        expectedValue: step.value,
        explanation: 'DOM access not available in this context',
      };
    }

    const selector = step.value;
    let passed = false;
    let actualValue: unknown = null;

    try {
      const element = context.querySelector(selector);

      switch (step.comparator) {
        case 'exist':
          passed = element !== null;
          actualValue = element !== null ? 'exists' : 'not found';
          break;
        case 'notExist':
          passed = element === null;
          actualValue = element === null ? 'not found' : 'exists';
          break;
        case 'visible':
          if (element) {
            const style = (element as HTMLElement).style;
            const computed = typeof window !== 'undefined'
              ? window.getComputedStyle(element)
              : null;
            passed = style.display !== 'none' &&
                     style.visibility !== 'hidden' &&
                     (!computed || (computed.display !== 'none' && computed.visibility !== 'hidden'));
          }
          actualValue = passed ? 'visible' : 'not visible';
          break;
        case 'inViewport':
          if (element && typeof window !== 'undefined') {
            const rect = element.getBoundingClientRect();
            passed = rect.top < window.innerHeight &&
                     rect.bottom > 0 &&
                     rect.left < window.innerWidth &&
                     rect.right > 0;
          }
          actualValue = passed ? 'in viewport' : 'not in viewport';
          break;
      }
    } catch (err) {
      return {
        passed: false,
        actualValue: null,
        expectedValue: selector,
        explanation: `Error checking selector '${selector}': ${err}`,
      };
    }

    return {
      passed,
      actualValue,
      expectedValue: selector,
      explanation: `Selector '${selector}' ${step.comparator}: ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckDevice(
    step: CheckDeviceStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: string; expectedValue: unknown; explanation: string } {
    const actual = context.device;
    const expected = step.value;
    let passed = false;

    switch (step.comparator) {
      case 'is':
        passed = actual === expected;
        break;
      case 'isNot':
        passed = actual !== expected;
        break;
      case 'in':
        passed = Array.isArray(expected) && expected.includes(actual);
        break;
      case 'notIn':
        passed = Array.isArray(expected) && !expected.includes(actual);
        break;
    }

    return {
      passed,
      actualValue: actual,
      expectedValue: expected,
      explanation: `Device '${actual}' ${step.comparator} '${JSON.stringify(expected)}': ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckBrowser(
    step: CheckBrowserStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: string; expectedValue: unknown; explanation: string } {
    const actual = context.browser.toLowerCase();
    const expected = step.value;
    let passed = false;

    const normalize = (v: string) => v.toLowerCase();

    switch (step.comparator) {
      case 'is':
        passed = actual === normalize(expected as string);
        break;
      case 'isNot':
        passed = actual !== normalize(expected as string);
        break;
      case 'in':
        passed = Array.isArray(expected) && expected.map(normalize).includes(actual);
        break;
      case 'notIn':
        passed = Array.isArray(expected) && !expected.map(normalize).includes(actual);
        break;
    }

    return {
      passed,
      actualValue: context.browser,
      expectedValue: expected,
      explanation: `Browser '${context.browser}' ${step.comparator} '${JSON.stringify(expected)}': ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckPageViews(
    step: CheckPageViewsStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: number; expectedValue: number; explanation: string } {
    const actual = step.scope === 'session' ? context.sessionPageViews : context.pageViews;
    const expected = step.value;
    const passed = this.compareNumeric(actual, step.comparator, expected);

    return {
      passed,
      actualValue: actual,
      expectedValue: expected,
      explanation: `Page views (${step.scope || 'total'}) ${actual} ${step.comparator} ${expected}: ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckPageTime(
    step: CheckPageTimeStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: number; expectedValue: number; explanation: string } {
    const actual = context.pageTimeMs;
    const expected = step.value;
    const passed = this.compareNumeric(actual, step.comparator, expected);

    return {
      passed,
      actualValue: actual,
      expectedValue: expected,
      explanation: `Page time ${actual}ms ${step.comparator} ${expected}ms: ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckProperty(
    step: CheckPropertyStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: unknown; expectedValue: unknown; explanation: string } {
    const actual = context.properties[step.property];
    const expected = step.value;
    const passed = this.compareAny(actual, step.comparator, expected);

    return {
      passed,
      actualValue: actual,
      expectedValue: expected,
      explanation: `Property '${step.property}' value '${actual}' ${step.comparator} '${expected}': ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckCookie(
    step: CheckCookieStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: unknown; expectedValue: unknown; explanation: string } {
    const actual = context.cookies[step.cookie];
    let passed = false;

    if (step.comparator === 'exist') {
      passed = actual !== undefined;
    } else if (step.comparator === 'notExist') {
      passed = actual === undefined;
    } else {
      passed = this.compareString(actual || '', step.comparator as StringComparator, step.value || '');
    }

    return {
      passed,
      actualValue: actual,
      expectedValue: step.value,
      explanation: `Cookie '${step.cookie}' ${step.comparator}: ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateSamplingRate(
    step: SamplingRateStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: number; expectedValue: number; explanation: string } {
    const seed = context.samplingSeeds?.[step.type] ??
      (this.options.randomFn ? this.options.randomFn() : Math.random());
    const randomValue = seed * 100;
    const passed = randomValue < step.value;

    return {
      passed,
      actualValue: Math.round(randomValue),
      expectedValue: step.value,
      explanation: `Sampling rate ${step.value}% - random value ${Math.round(randomValue)}: ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateSurveyShown(
    step: SurveyShownStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: boolean; expectedValue: boolean; explanation: string } {
    let shown = false;

    if (step.surveyId) {
      shown = context.surveysShown.includes(step.surveyId);
    } else {
      shown = context.surveysShown.length > 0;
    }

    const expected = step.value;
    const passed = step.comparator === 'is' ? shown === expected : shown !== expected;

    return {
      passed,
      actualValue: shown,
      expectedValue: expected,
      explanation: `Survey shown ${step.surveyId || '(any)'} ${step.comparator} ${expected}: ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckDate(
    step: CheckDateStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: string; expectedValue: unknown; explanation: string } {
    const now = context.now || new Date();
    const currentDate = now.toISOString().split('T')[0];
    let passed = false;

    switch (step.comparator) {
      case 'before':
        passed = currentDate < (step.value as string);
        break;
      case 'after':
        passed = currentDate > (step.value as string);
        break;
      case 'between':
        const [start, end] = step.value as [string, string];
        passed = currentDate >= start && currentDate <= end;
        break;
    }

    return {
      passed,
      actualValue: currentDate,
      expectedValue: step.value,
      explanation: `Date '${currentDate}' ${step.comparator} '${JSON.stringify(step.value)}': ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  private evaluateCheckTime(
    step: CheckTimeStep,
    context: EvaluationContext
  ): { passed: boolean; actualValue: string; expectedValue: unknown; explanation: string } {
    const now = context.now || new Date();
    const currentTime = now.toTimeString().substring(0, 5);
    const [start, end] = step.value;

    let passed = false;
    if (start <= end) {
      passed = currentTime >= start && currentTime <= end;
    } else {
      // Handle overnight ranges (e.g., 22:00 - 06:00)
      passed = currentTime >= start || currentTime <= end;
    }

    return {
      passed,
      actualValue: currentTime,
      expectedValue: step.value,
      explanation: `Time '${currentTime}' between '${start}' and '${end}': ${passed ? 'PASS' : 'FAIL'}`,
    };
  }

  // ==========================================================================
  // Utility Step Evaluators
  // ==========================================================================

  private evaluateAny(
    step: AnyStep,
    context: EvaluationContext
  ): { passed: boolean; explanation: string } {
    for (const childStep of step.steps) {
      const result = this.evaluateStepInternal(childStep, context);
      if (result.passed) {
        return {
          passed: true,
          explanation: `ANY: At least one condition passed`,
        };
      }
    }

    return {
      passed: false,
      explanation: `ANY: No conditions passed (0/${step.steps.length})`,
    };
  }

  private evaluateAll(
    step: AllStep,
    context: EvaluationContext
  ): { passed: boolean; explanation: string } {
    for (let i = 0; i < step.steps.length; i++) {
      const childStep = step.steps[i];
      const result = this.evaluateStepInternal(childStep, context);
      if (!result.passed) {
        return {
          passed: false,
          explanation: `ALL: Condition ${i + 1}/${step.steps.length} failed`,
        };
      }
    }

    return {
      passed: true,
      explanation: `ALL: All ${step.steps.length} conditions passed`,
    };
  }

  private evaluateNot(
    step: NotStep,
    context: EvaluationContext
  ): { passed: boolean; explanation: string } {
    const result = this.evaluateStepInternal(step.step, context);
    return {
      passed: !result.passed,
      explanation: `NOT: Inverted result - ${result.passed ? 'was true, now FAIL' : 'was false, now PASS'}`,
    };
  }

  private evaluateWait(
    step: WaitStep
  ): { passed: boolean; explanation: string } {
    // Wait steps always pass during evaluation
    // Actual waiting happens at runtime
    return {
      passed: true,
      explanation: `Wait ${step.value}ms (evaluated as pass, actual wait at runtime)`,
    };
  }

  private evaluateDemand(
    step: DemandStep
  ): { passed: boolean; explanation: string } {
    // Demand steps always pass during evaluation
    // Actual event waiting happens at runtime
    return {
      passed: true,
      explanation: `Demand '${step.event}' (evaluated as pass, actual wait at runtime)`,
    };
  }

  // ==========================================================================
  // Comparison Helpers
  // ==========================================================================

  private compareString(actual: string, comparator: StringComparator, expected: string): boolean {
    switch (comparator) {
      case 'is':
        return actual === expected;
      case 'isNot':
        return actual !== expected;
      case 'contains':
        return actual.includes(expected);
      case 'containsNot':
        return !actual.includes(expected);
      case 'startsWith':
        return actual.startsWith(expected);
      case 'endsWith':
        return actual.endsWith(expected);
      case 'regexp':
        try {
          return new RegExp(expected).test(actual);
        } catch {
          return false;
        }
      default:
        return false;
    }
  }

  private compareNumeric(actual: number, comparator: NumericComparator, expected: number | [number, number]): boolean {
    switch (comparator) {
      case 'is':
        return actual === expected;
      case 'isNot':
        return actual !== expected;
      case 'greater':
        return actual > (expected as number);
      case 'less':
        return actual < (expected as number);
      case 'greaterOrEqual':
        return actual >= (expected as number);
      case 'lessOrEqual':
        return actual <= (expected as number);
      case 'between':
        const [min, max] = expected as [number, number];
        return actual >= min && actual <= max;
      default:
        return false;
    }
  }

  private compareAny(actual: unknown, comparator: string, expected: unknown): boolean {
    // Handle existence checks
    if (comparator === 'exist') {
      return actual !== undefined && actual !== null;
    }
    if (comparator === 'notExist') {
      return actual === undefined || actual === null;
    }

    // Handle array membership
    if (comparator === 'in') {
      return Array.isArray(expected) && expected.includes(actual);
    }
    if (comparator === 'notIn') {
      return Array.isArray(expected) && !expected.includes(actual);
    }

    // Handle string comparisons
    if (typeof actual === 'string' && typeof expected === 'string') {
      return this.compareString(actual, comparator as StringComparator, expected);
    }

    // Handle numeric comparisons
    if (typeof actual === 'number') {
      return this.compareNumeric(actual, comparator as NumericComparator, expected as number);
    }

    // Default equality
    if (comparator === 'is') {
      return actual === expected;
    }
    if (comparator === 'isNot') {
      return actual !== expected;
    }

    return false;
  }

  // ==========================================================================
  // Helper Methods
  // ==========================================================================

  private isConditionStep(step: StoryStep): boolean {
    const conditionTypes = [
      'checkUrl',
      'checkSelector',
      'checkDevice',
      'checkBrowser',
      'checkPageViews',
      'checkPageTime',
      'checkProperty',
      'checkCookie',
      'samplingRate',
      'surveyShown',
      'checkDate',
      'checkTime',
      'any',
      'all',
      'not',
    ];
    return conditionTypes.includes(step.type);
  }

  /**
   * Create a default evaluation context from browser environment
   */
  static createBrowserContext(): EvaluationContext {
    return {
      url: typeof window !== 'undefined' ? window.location.href : '',
      referrer: typeof document !== 'undefined' ? document.referrer : '',
      device: 'desktop',
      browser: 'unknown',
      browserVersion: '',
      pageViews: 1,
      sessionPageViews: 1,
      pageTimeMs: 0,
      properties: {},
      cookies: {},
      surveysShown: [],
      querySelector: typeof document !== 'undefined'
        ? (sel: string) => document.querySelector(sel)
        : undefined,
      querySelectorAll: typeof document !== 'undefined'
        ? (sel: string) => document.querySelectorAll(sel)
        : undefined,
      now: new Date(),
    };
  }
}

// Export singleton instance
export const storyEvaluator = new StoryEvaluator();