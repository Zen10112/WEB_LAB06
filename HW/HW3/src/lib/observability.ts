import * as Sentry from '@sentry/react';
import { onCLS, onINP, onLCP } from 'web-vitals';

export interface CoreWebVitalMetric {
  name: string;
  value: number;
}

let initialized = false;

export function initObservability(): void {
  if (initialized) {
    return;
  }

  const dsn = import.meta.env.VITE_SENTRY_DSN?.trim();
  if (!dsn) {
    return;
  }

  Sentry.init({
    dsn,
    integrations: [Sentry.browserTracingIntegration()],
    tracesSampleRate: 1.0,
    tracePropagationTargets: [
      'localhost',
      /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/,
    ],
  });

  onLCP((metric) => trackCoreWebVitals({ name: metric.name, value: metric.value }));
  onINP((metric) => trackCoreWebVitals({ name: metric.name, value: metric.value }));
  onCLS((metric) => trackCoreWebVitals({ name: metric.name, value: metric.value }));

  initialized = true;
}

export function trackCoreWebVitals(metric: CoreWebVitalMetric): void {
  Sentry.setMeasurement(metric.name, metric.value, 'millisecond');
  // Tracks LCP (< 2.5s), INP (< 200ms), and CLS (< 0.1)
}
