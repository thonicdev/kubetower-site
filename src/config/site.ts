/**
 * Everything the site says about itself, in one place.
 *
 * Copy lives here rather than inline in markup so that wording can change
 * without touching layout — and so that a claim appears once instead of in
 * three components that then disagree.
 */
export const site = {
  name: 'kubetower',
  /** Used in <title> after the page name. */
  titleSuffix: 'kubetower',
  tagline: 'The free, open-source Kubernetes console. A Lens alternative.',
  description:
    'A free, open-source (AGPL-3.0) multi-cluster Kubernetes console and Lens alternative. One Go binary serves its own interface and is the only thing that talks to your clusters, using the kubeconfig already on your machine.',
} as const;

export interface NavLink {
  label: string;
  href: string;
  /** External links open in a new tab and are hidden when unavailable. */
  external?: boolean;
}

export const primaryNav: NavLink[] = [
  { label: 'Features', href: '/#features' },
  { label: 'Extras', href: '/extras' },
  { label: 'Downloads', href: '/download' },
  // The draft pointed this at the install tabs; here there is a documentation
  // section to point it at instead.
  { label: 'Documentation', href: '/docs' },
];

export const footerNav: NavLink[] = [
  { label: 'Documentation', href: '/docs' },
  { label: 'Download', href: '/download' },
];
