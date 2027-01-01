/**
 * The extras, as the home page, /extras and their own pages show them.
 *
 * To add one: put its capture in src/assets/extras/<id>.png, 2560 by 1600, add
 * one entry below, and its page in `extra-pages.ts`; the build fails without
 * it. The capture is what `shots:extras` draws in thonicdev/kubetower at the
 * released tag, at a device scale factor of 2.
 *
 * Only what the released console carries goes on this list, under the name its
 * README gives it; `npm run check:release` compares the ids with the release.
 * The captures are drawn against made-up clusters: every name on them is
 * invented.
 */

const captures = import.meta.glob<{ default: ImageMetadata }>('../assets/extras/*.png', { eager: true });

export const extraGroups = [
  { id: 'delivery', label: 'Delivery' },
  { id: 'data', label: 'Data' },
  { id: 'diagnostics', label: 'Diagnostics' },
  { id: 'network', label: 'Network and security' },
  { id: 'cost', label: 'Cost and jobs' },
] as const;

export interface Extra {
  id: string;
  group: (typeof extraGroups)[number]['id'];
  icon: string;
  name: string;
  /** One line: what the page answers. */
  line: string;
  /** Describes the capture for anyone who cannot see it. */
  alt: string;
}

export const extrasIntro = { title: 'Extras, built in', badges: ['Free', 'Same binary', 'Off until you turn one on'] } as const;

export const extras: Extra[] = [
  {
    id: 'argocd',
    group: 'delivery',
    icon: 'lucide:git-branch',
    name: 'Argo CD and Flux',
    line: 'Sync, health and history of every application.',
    alt: 'Argo CD applications, each drawn as Git joined to its cluster or cut from it, the ones in trouble first.',
  },
  {
    id: 'cnpg',
    group: 'data',
    icon: 'lucide:database',
    name: 'Postgres (CNPG)',
    line: 'Primary, replicas, failovers and backups.',
    alt: 'Nine CloudNativePG clusters, each drawn with one plate per instance, the ones in trouble first, with its last backup.',
  },
  {
    id: 'redis',
    group: 'data',
    icon: 'lucide:key-round',
    name: 'Redis viewer',
    line: 'Keys, values and memory, read-only.',
    alt: 'Nine Redis and Valkey deployments, each drawn as its memory modules, the one down and the one degraded first.',
  },
  {
    id: 'kafka',
    group: 'data',
    icon: 'lucide:messages-square',
    name: 'Kafka Explorer',
    line: 'Topics, consumer lag and messages, read-only.',
    alt: 'Four Kafka clusters, each drawn with one plate per broker, the one not ready first, one paused, with their versions.',
  },
  {
    id: 'storage',
    group: 'data',
    icon: 'lucide:hard-drive',
    name: 'Storage Inspector',
    line: 'Orphan volumes, full claims, last snapshot.',
    alt: 'Volume claims, each a disk filled to its share, with its state, what mounts it, its class and its last snapshot.',
  },
  {
    id: 'events',
    group: 'diagnostics',
    icon: 'lucide:activity',
    name: 'Event Intelligence',
    line: 'Events grouped by cause, under what changed.',
    alt: 'Kubernetes events on a one-hour timeline, grouped by workload and cause under the rollouts and node changes before them.',
  },
  {
    id: 'pending',
    group: 'diagnostics',
    icon: 'lucide:hourglass',
    name: 'Pod Debugging',
    line: 'Why a pod waits, and whether a node is coming.',
    alt: 'Twenty pending pods, each beside the nodes that refused it, with the reason it waits and its closest node.',
  },
  {
    id: 'runtime',
    group: 'diagnostics',
    icon: 'lucide:cpu',
    name: 'Runtime Inspector',
    line: 'Java, Go, Node.js and Python, inspected on a click.',
    alt: 'Java pods by namespace, each with its heap drawn against its memory limit and its risk of being killed.',
  },
  {
    id: 'netinspect',
    group: 'network',
    icon: 'lucide:network',
    name: 'Network Inspector',
    line: 'Would one pod reach another? Read from the rules.',
    alt: 'A matrix of which namespace may reach which, and a denied verdict between two pods with the policy that decides.',
  },
  {
    id: 'dns',
    group: 'network',
    icon: 'lucide:globe',
    name: 'DNS',
    line: 'CoreDNS errors, latency and cache, per zone.',
    alt: 'CoreDNS queries per second, error shares, latency and cache hits as tiles and charts, then per pod, upstream and zone.',
  },
  {
    id: 'certmanager',
    group: 'network',
    icon: 'lucide:badge-check',
    name: 'Cert Manager',
    line: 'What expires soon, failing orders, broken issuers.',
    alt: 'Certificates on a 90-day strip, then listed as seals that empty with their days, the expired one first.',
  },
  {
    id: 'security',
    group: 'network',
    icon: 'lucide:shield-alert',
    name: 'Security Center',
    line: 'Trivy findings by severity, per workload.',
    alt: 'Vulnerabilities by severity as tiles, then by namespace, by image and by workload.',
  },
  {
    id: 'kubeadjust',
    group: 'cost',
    icon: 'lucide:scale',
    name: 'KubeAdjust',
    line: 'Do requests and limits fit real usage?',
    alt: 'Requests and limits to raise or reduce, each with its confidence, then every namespace against its real usage.',
  },
  {
    id: 'kubecron',
    group: 'cost',
    icon: 'lucide:calendar-clock',
    name: 'KubeCron',
    line: 'Does each CronJob run when it should?',
    alt: 'A year of CronJob runs as a heatmap, then each CronJob as a clock, with its schedule, its next run and its failures.',
  },
];

/** The preview of an extra; a missing file fails the build. */
export function extraCapture(id: string): ImageMetadata {
  const capture = captures[`../assets/extras/${id}.png`];
  if (!capture) throw new Error(`No capture for the extra "${id}": add src/assets/extras/${id}.png`);
  return capture.default;
}
