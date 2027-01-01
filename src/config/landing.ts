/**
 * The landing page's copy.
 *
 * Two rules hold everything in this file:
 *
 *  1. Every claim is one the console actually makes good on, or is plainly
 *     marked as what v0 ships with. A feature list used to sell something has
 *     to be the reachable one.
 *  2. No measured figure appears until there is a build to measure. A startup
 *     time or a memory ceiling quoted before that is a number somebody made
 *     up, and it is the first thing a sceptical reader checks.
 */
import assistant from '~/assets/screenshots/assistant.png';
import clusters from '~/assets/screenshots/clusters.png';
import customPage from '~/assets/screenshots/custom-page.png';
import customReview from '~/assets/screenshots/custom-review.png';
import helmRelease from '~/assets/screenshots/helm-release.png';
import logs from '~/assets/screenshots/logs.png';
import overview from '~/assets/screenshots/overview.png';
import podsArranged from '~/assets/screenshots/pods-arranged.png';
import { project, repoLinks } from './project';
import { release } from './release';

export const hero = {
  /**
   * The headline is split so the second half can carry the gradient.
   *
   * The lead is a list rather than one string because of where it wraps. At
   * phone widths "Open-source multi-cluster" is too wide for one line, and the
   * browser breaks it at the hyphen inside "multi-cluster" - stranding
   * "cluster" alone on the second line. Each entry here gets its own line
   * below `sm`, so the break is one we chose; above `sm` they read as one
   * line again and nothing changes.
   */
  titleLead: ['The free', 'Kubernetes console.'],
  titleAccent: 'A Lens alternative.',
  lede: 'Every cluster in your kubeconfig, in one window.',
  /** The live demo, served by this site from public/demo. The hero's "Try the live demo" button exists once this is set. */
  demoUrl: '/demo/',
  /** The line under the buttons: the facts a visitor checks first. */
  facts: ['Free', project.license, 'No account', 'No telemetry'],
} as const;

/**
 * The trust line. Text badges only — the certification names
 * are the Linux Foundation's marks, and its logos and badge artwork need its
 * written permission on a site promoting a product. The attribution is in the
 * footer.
 */
export const certified = {
  label: 'Built by Kubernetes-certified engineers',
  badges: [
    { name: 'CKA', title: 'Certified Kubernetes Administrator' },
    { name: 'CKAD', title: 'Certified Kubernetes Application Developer' },
    { name: 'CKS', title: 'Certified Kubernetes Security Specialist' },
    { name: 'Kubestronaut', title: 'Kubestronaut' },
  ],
} as const;

/**
 * The part of a capture a tile shows. `zoom` is the capture's width as a
 * percentage of the tile's, `x` and `y` what is cut from its left and top, as
 * a percentage of the capture. `wide` replaces `zoom` from lg up, for a tile
 * that is much wider there.
 */
export interface Crop {
  zoom: number;
  wide?: number;
  x?: number;
  y?: number;
}

/**
 * What is new, newest first: the last three releases, one card each, from the
 * CHANGELOG of thonicdev/kubetower. A card is a thing the console does in that
 * release; the first one is the release the site describes.
 */
export const whatsNew = {
  title: "What's new",
  releases: [
    {
      version: '0.14.0',
      date: '2027-01-01',
      icon: 'lucide:smartphone',
      title: 'KubeTower starts with no kubeconfig, and more pages fit a phone',
      points: ['A pending pod says whether a node is coming', 'The lists of four extras fit a phone'],
    },
    {
      version: '0.13.0',
      date: '2026-12-29',
      icon: 'lucide:sliders-horizontal',
      title: 'One look on every page, and Settings in five tabs',
      points: ['Settings has a tab for the clusters', 'The archive asks before it deletes days'],
    },
    {
      version: '0.12.0',
      date: '2026-12-29',
      icon: 'lucide:panels-top-left',
      title: 'A page for each heading of the menu',
      points: ['Seven extras drawn anew', 'KubeAdjust applies a suggestion'],
    },
  ],
  changelog: `${project.repoUrl}/blob/${release.version}/CHANGELOG.md`,
} as const;

/**
 * Build your own extra: ask, review, open. From 0.9.0, on the desktop only.
 *
 * The product name of an assistant appears in plain text and never as a logo;
 * the captures are cropped or chosen so that none shows one.
 */
export const customExtras = {
  path: '/extras/build-your-own',
  title: 'Build your own extra',
  line: 'Ask your assistant, review it, open it.',
  badges: ['Read-only', 'Never a Secret', 'Desktop'],
  prompt: 'A KubeTower page with the CPU, memory and load of my nodes.',
  client: 'Claude Code, or another MCP client',
  steps: {
    ask: 'Ask your assistant',
    review: 'Review what it reads',
    open: 'Open your page',
  },
  review: {
    image: customReview,
    alt: 'The review of a proposed extra: its three Prometheus queries, the one kind it lists, its four views, and an Install button.',
  },
  page: {
    image: customPage,
    alt: 'The installed extra, in the menu under Extra: CPU by node as a chart, memory used as a value, load as a table and the list of nodes.',
  },
  docs: `${repoLinks.repo}/blob/${release.version}/docs/EXTRAS.md#custom-extras`,
} as const;

export interface Tile {
  id: string;
  icon: string;
  title: string;
  /** One line. */
  line: string;
  image: ImageMetadata;
  /** Describes the screen for anyone who cannot see it. Never "screenshot of…". */
  alt: string;
  crop: Crop;
  /** How much of the six columns the tile takes from lg up. */
  size: 'half' | 'third';
}

export const mosaicTitle = 'The whole cluster, one window';

/** The capture under the hero. */
export const consoleShot = {
  image: overview,
  alt: 'The page of a cluster: a node under memory pressure named first, CPU, memory and pods as rings with their last hours, the workloads by phase, then what is not in the state it should be in beside what restarts most.',
} as const;

/**
 * The console's own pages, as a mosaic of real captures.
 *
 * They are drawn by the released console's own capture script
 * (`pnpm shots:site` in thonicdev/kubetower) against made-up clusters: every
 * context, namespace, pod, account number and line of output is invented.
 *
 * The rule at the top of this file applies to every tile. One more, for the
 * assistant: its product name goes in the line, in plain text, never in the
 * title and never as a logo or a glyph. Anthropic permits saying that a
 * product runs Claude Code, and forbids its name or logo as part of a feature
 * name (https://code.claude.com/docs/en/legal-and-compliance).
 */
export const tiles: Tile[] = [
  {
    id: 'clusters',
    icon: 'lucide:layers',
    title: 'Every cluster',
    line: 'All your contexts, side by side.',
    image: clusters,
    alt: 'One card per kubeconfig context, plain names and EKS ARNs side by side, each with its version, CPU, memory and nodes ready.',
    crop: { zoom: 270, x: 3.5, y: 19 },
    size: 'third',
  },
  {
    id: 'tables',
    icon: 'lucide:table-properties',
    title: 'Tables you arrange',
    line: 'Columns, order and widths, remembered.',
    image: podsArranged,
    alt: 'A pod list with status, CPU and memory drawn as gauges in the table.',
    crop: { zoom: 270, x: 14.5, y: 12 },
    size: 'third',
  },
  {
    id: 'helm',
    icon: 'lucide:package',
    title: 'Helm releases',
    line: 'Values, notes and every revision kept.',
    image: helmRelease,
    alt: 'A Helm release with its status and versions, above every revision Helm kept, a failed upgrade and a rollback among them.',
    crop: { zoom: 270, x: 14.5, y: 5 },
    size: 'third',
  },
  {
    id: 'logs',
    icon: 'lucide:scroll-text',
    title: 'Logs',
    line: 'Under the list, line by line.',
    image: logs,
    alt: "A pod list with the dock open below it, following one pod's logs line by line.",
    crop: { zoom: 220, x: 17, y: 52 },
    size: 'half',
  },
  {
    id: 'assistant',
    icon: 'lucide:sparkles',
    title: 'Your assistant, on the cluster',
    line: 'The ordinary terminal, running Claude Code.',
    image: assistant,
    alt: 'The terminal dock on prod-eu-west, where an assistant has run two kubectl commands and explains why a pod is stuck in ImagePullBackOff.',
    crop: { zoom: 260, wide: 230, x: 14.5, y: 35.5 },
    size: 'half',
  },
];
