/**
 * Single source of truth for EVERY outbound conversion link from dlss5.app -> dlss5nvidia.com.
 *
 * Enforced by `scripts/check-page-standards.mjs`: no growth page may hardcode raw
 * `https://www.dlss5nvidia.com/...` hrefs without going through `buildCompanionUrl()`.
 * Every enum value matches `dlss5main/lib/conversion-events.ts` 1-to-1 so Firestore
 * `conversion_events` and GA4 attribute registrations & checkouts back to the exact page.
 */
import { trackEvent } from './analytics';

export const COMPANION_ORIGIN = 'https://www.dlss5nvidia.com';

export const COMPANION_PAGES = [
  'home',
  'gpu_detail',
  'supported_cards',
  'games',
  'compare',
  'visual_enhancer',
  'video_enhancer',
  'open_source',
  'blog_list',
  'blog_post',
  'studio',
  'updates',
  'site_info',
] as const;

export type CompanionPage = (typeof COMPANION_PAGES)[number];

export const COMPANION_PLACEMENTS = [
  'hero_cta',
  'quota_pill',
  'quota_gate',
  'result_upsell',
  'next_step_card',
  'download_cta',
  'pricing_cta',
  'sticky_bar',
  'inline_link',
  'footer_link',
] as const;

export type CompanionPlacement = (typeof COMPANION_PLACEMENTS)[number];

export interface CompanionLinkOptions {
  page: CompanionPage;
  placement: CompanionPlacement;
  /** Optional relative path on dlss5nvidia.com to localize `/zh/...` when Chinese UI is active. */
  localizeZh?: boolean;
  lang?: string;
}

/**
 * Build a tracked companion URL on dlss5nvidia.com with bounded UTM dimensions that match
 * dlss5main's first-party Firestore allowlist (`acq_source`, `acq_page`, `acq_placement`).
 */
export function buildCompanionUrl(pathOrUrl: string, options: CompanionLinkOptions): string {
  const { page, placement, localizeZh = false, lang = 'en' } = options;
  let target: URL;
  if (/^https?:\/\//i.test(pathOrUrl)) {
    target = new URL(pathOrUrl);
  } else {
    let normalizedPath = pathOrUrl.startsWith('/') ? pathOrUrl : `/${pathOrUrl}`;
    if (localizeZh && lang.startsWith('zh') && !normalizedPath.startsWith('/zh/')) {
      normalizedPath = `/zh${normalizedPath}`;
    }
    target = new URL(normalizedPath, COMPANION_ORIGIN);
  }
  target.searchParams.set('utm_source', 'dlss5_app');
  target.searchParams.set('utm_medium', 'referral');
  target.searchParams.set('utm_campaign', page);
  target.searchParams.set('utm_content', placement);
  return target.toString();
}

export function trackCompanionClick(params: {
  page: CompanionPage;
  placement: CompanionPlacement;
  target: string;
  locale: string;
  detail?: string;
}) {
  trackEvent('companion_cta_click', {
    acq_source: 'dlss5_app',
    acq_page: params.page,
    acq_placement: params.placement,
    target: params.target,
    locale: params.locale,
    ...(params.detail ? { detail: params.detail } : {}),
  });
}
