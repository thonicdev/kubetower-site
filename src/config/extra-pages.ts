/**
 * What each extra's own page says, by the id it has in `extras.ts`.
 *
 * The rights follow `charts/kubetower/console-needs.yaml` in
 * thonicdev/kubetower-helm-charts, the lines whose `extras` name the extra,
 * every write among them: read it again with each release. `get` on
 * `pods/exec` and `pods/portforward`, which only the WebSocket upgrade needs,
 * is left out. The captures come from the console's own fixtures; every name
 * on them is invented.
 */
import { extraCapture } from './extras';
import type { Crop } from './landing';

const shots = import.meta.glob<{ default: ImageMetadata }>('../assets/extras/*/*.png', { eager: true });

/** A further capture of an extra; a missing file fails the build. */
function shot(path: string): ImageMetadata {
  const capture = shots[`../assets/extras/${path}.png`];
  if (!capture) throw new Error(`No capture src/assets/extras/${path}.png`);
  return capture.default;
}

/** One access the extra asks Kubernetes for, with the person's own rights. */
export interface Right {
  verb: string;
  resources: string[];
  /** The API group, where it is not the core one, or the one object asked for. */
  group?: string;
  /** Asked instead of the right above it, not on top of it. */
  instead?: boolean;
}

export interface ExtraPage {
  /** The capture's proportions from sm up, where its lower part is empty. */
  aspect?: string;
  /** What the cluster must run, where it must run something. */
  requires?: string;
  /** Exactly three. */
  points: { title: string; line: string; image: ImageMetadata; alt: string; crop: Crop }[];
  /** What the page itself reads. */
  rights: Right[];
  /** What a further view needs, asked only when that view is used. */
  optional: { use: string; rights: Right[] }[];
  /** One short line, only where the usual roles are not enough. */
  note?: string;
}

/** Prometheus, through the API server's proxy or else through a port-forward. */
const prometheus: Right[] = [
  { verb: 'list', resources: ['services'] },
  { verb: 'get', resources: ['services/proxy'] },
  { verb: 'create', resources: ['pods/portforward'], instead: true },
];

const pages: Record<string, ExtraPage> = {
  argocd: {
    requires: 'Argo CD or Flux',
    points: [
      {
        title: 'Git against live',
        line: 'Each field that differs, both values.',
        image: shot('argocd/drift'),
        alt: 'A Deployment out of sync: its image and its replicas, as Git has them and as the cluster runs them.',
        crop: { zoom: 100 },
      },
      {
        title: 'Projects and sets',
        line: 'What needs attention in each project.',
        image: shot('argocd/projects'),
        alt: 'Three Argo CD projects, one line each, with their applications and how many to look at.',
        crop: { zoom: 210, y: 51.5 },
      },
      {
        title: 'Flux too',
        line: 'Kustomizations and HelmReleases.',
        image: shot('argocd/flux'),
        alt: 'Three Flux objects with their readiness, reason and revision, one of them stalled.',
        crop: { zoom: 200, y: 12 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['applications', 'applicationsets', 'appprojects'], group: 'argoproj.io' },
      { verb: 'list', resources: ['kustomizations'], group: 'kustomize.toolkit.fluxcd.io' },
      { verb: 'list', resources: ['helmreleases'], group: 'helm.toolkit.fluxcd.io' },
      { verb: 'list', resources: ['events', 'services'] },
      { verb: 'list', resources: ['customresourcedefinitions'], group: 'apiextensions.k8s.io' },
    ],
    optional: [
      { use: 'Refresh', rights: [{ verb: 'get, patch', resources: ['applications'], group: 'argoproj.io' }] },
      {
        use: 'In the lists',
        rights: [
          { verb: 'list', resources: ['pods'] },
          { verb: 'list', resources: ['replicasets'], group: 'apps' },
          { verb: 'list', resources: ['jobs'], group: 'batch' },
        ],
      },
      { use: 'Managed objects', rights: [{ verb: 'list', resources: ['the kinds an application deploys'] }] },
      {
        use: 'Argo CD’s own diff',
        rights: [
          { verb: 'get', resources: ['services'], group: 'argocd-server' },
          { verb: 'create', resources: ['pods/portforward'], group: 'argocd-server' },
          { verb: 'get', resources: ['secrets'], group: 'kubetower-argocd-token' },
        ],
      },
    ],
  },
  cnpg: {
    aspect: '800 / 450',
    requires: 'CloudNativePG operator',
    points: [
      {
        title: 'Primary and replicas',
        line: 'Each standby’s lag, on a click.',
        image: shot('cnpg/lag'),
        alt: 'A primary and two streaming replicas, one line each, with the replay, flush and write lag of each replica.',
        crop: { zoom: 190 },
      },
      {
        title: 'Backups and certificates',
        line: 'The last backup, WAL archiving, days left.',
        image: shot('cnpg/cluster'),
        alt: 'The backups of one cluster on a 30-day line, two of them failed, each listed with its age.',
        crop: { zoom: 150, y: 14.5 },
      },
      {
        title: 'Tables and SQL',
        line: 'One read-only statement, 1,000 rows at most.',
        image: shot('cnpg/tables'),
        alt: 'The tables of a database with their rows and size, and the first rows of the orders table.',
        crop: { zoom: 210 },
      },
    ],
    rights: [
      {
        verb: 'list',
        resources: ['clusters', 'backups', 'scheduledbackups', 'poolers', 'databases', 'publications', 'subscriptions'],
        group: 'postgresql.cnpg.io',
      },
      { verb: 'list', resources: ['pods', 'events'] },
      { verb: 'list', resources: ['customresourcedefinitions'], group: 'apiextensions.k8s.io' },
    ],
    optional: [
      {
        use: 'Disks',
        rights: [
          { verb: 'list', resources: ['nodes'] },
          { verb: 'get', resources: ['nodes/proxy'] },
        ],
      },
      { use: 'Read lag', rights: [{ verb: 'create', resources: ['pods/exec'] }] },
      {
        use: 'Connect and SQL',
        rights: [
          { verb: 'create', resources: ['pods/portforward'] },
          { verb: 'get', resources: ['services', 'secrets'] },
          { verb: 'list', resources: ['databaseroles'], group: 'postgresql.cnpg.io' },
        ],
      },
    ],
    note: 'Kubernetes’ view role does not grant postgresql.cnpg.io.',
  },
  redis: {
    aspect: '800 / 418',
    requires: 'Redis or Valkey',
    points: [
      {
        title: 'Keys as a tree',
        line: 'Type, expiry and memory of each.',
        image: shot('redis/instance'),
        alt: 'The keys of one instance grouped by prefix, with the type, the expiry and the memory of each.',
        crop: { zoom: 245, y: 20.5 },
      },
      {
        title: 'Values, by type',
        line: 'Read on a click, never written.',
        image: shot('redis/value'),
        alt: 'A hash open beside the list of keys, its fields and values in a table.',
        crop: { zoom: 170, x: 40, y: 20 },
      },
      {
        title: 'The instance',
        line: 'Keys, memory, clients and replicas.',
        image: shot('redis/instance'),
        alt: 'An instance’s version and role, its replica, and its keys, memory, clients and replicas.',
        crop: { zoom: 170 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['services', 'pods'] },
      { verb: 'list', resources: ['endpointslices'], group: 'discovery.k8s.io' },
    ],
    optional: [
      {
        use: 'Open an instance',
        rights: [
          { verb: 'get', resources: ['services'] },
          { verb: 'create', resources: ['pods/portforward'] },
        ],
      },
      { use: 'With a password', rights: [{ verb: 'get', resources: ['secrets'] }] },
    ],
  },
  kafka: {
    aspect: '800 / 312',
    requires: 'Strimzi operator',
    points: [
      {
        title: 'Topics and brokers',
        line: 'Under-replicated partitions, size, disk.',
        image: shot('kafka/topics'),
        alt: 'The brokers of one cluster with their disks, then its topics with their partitions and size, two under-replicated ones first.',
        crop: { zoom: 100, y: 8 },
      },
      {
        title: 'Groups and their lag',
        line: 'In all, and on each partition.',
        image: shot('kafka/groups'),
        alt: 'Five consumer groups with their state, members, topics and lag, three of them behind.',
        crop: { zoom: 100, y: 11 },
      },
      {
        title: 'Messages, when you allow it',
        line: 'Off by default.',
        image: shot('kafka/messages'),
        alt: 'The newest messages of a topic with their time, partition, offset, key and value.',
        crop: { zoom: 100, y: 9 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['kafkas', 'kafkanodepools', 'kafkatopics', 'kafkausers'], group: 'kafka.strimzi.io' },
      { verb: 'list', resources: ['pods'] },
      { verb: 'list', resources: ['customresourcedefinitions'], group: 'apiextensions.k8s.io' },
    ],
    optional: [
      { use: 'Open a cluster', rights: [{ verb: 'create', resources: ['pods/portforward'] }] },
      { use: 'As a KafkaUser', rights: [{ verb: 'get', resources: ['secrets'] }] },
    ],
    note: 'Kubernetes’ view role does not grant kafka.strimzi.io.',
  },
  storage: {
    points: [
      {
        title: 'How full each claim is',
        line: 'With what mounts it.',
        image: extraCapture('storage'),
        alt: 'Volume claims, each a disk filled to its share, with its state, its size and what mounts it.',
        crop: { zoom: 170, y: 12 },
      },
      {
        title: 'Orphans',
        line: 'Unmounted, never bound, or left behind.',
        image: shot('storage/orphans'),
        alt: 'Claims nothing mounts, volumes with no claim and an unused storage class.',
        crop: { zoom: 165, y: 14 },
      },
      {
        title: 'One claim',
        line: 'Its volume, its class, its snapshots.',
        image: shot('storage/claim-tab'),
        alt: 'A claim 92 % full with its volume, its reclaim policy and its last three snapshots.',
        crop: { zoom: 134 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['persistentvolumes', 'persistentvolumeclaims', 'pods'] },
      { verb: 'list', resources: ['storageclasses'], group: 'storage.k8s.io' },
      { verb: 'list', resources: ['statefulsets'], group: 'apps' },
      { verb: 'list', resources: ['customresourcedefinitions'], group: 'apiextensions.k8s.io' },
    ],
    optional: [
      {
        use: 'How full',
        rights: [
          { verb: 'list', resources: ['nodes'] },
          { verb: 'get', resources: ['nodes/proxy'] },
        ],
      },
      { use: 'Prometheus', rights: prometheus },
      {
        use: 'Snapshots',
        rights: [
          { verb: 'list', resources: ['volumesnapshots', 'volumesnapshotcontents', 'volumesnapshotclasses'], group: 'snapshot.storage.k8s.io' },
        ],
      },
    ],
  },
  events: {
    points: [
      {
        title: 'Grouped by cause',
        line: 'Repeats counted once per object.',
        image: extraCapture('events'),
        alt: 'The warnings of the hour counted, with crash loops, OOM kills and failed schedulings, then each change and the warnings after it.',
        crop: { zoom: 160, y: 1 },
      },
      {
        title: 'Under what changed',
        line: 'Rollouts, edits and nodes, on one timeline.',
        image: extraCapture('events'),
        alt: 'A one-hour timeline: the warnings as bars, then node events and changes above the warnings of each workload.',
        crop: { zoom: 190, x: 47, y: 52.5 },
      },
      {
        title: 'On the pod itself',
        line: 'The same view, in its Activity tab.',
        image: shot('events/activity'),
        alt: 'The Activity tab of a crash-looping pod: its causes, its timeline and its groups of events.',
        crop: { zoom: 104 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['events', 'pods'] },
      { verb: 'list', resources: ['replicasets'], group: 'apps' },
    ],
    optional: [
      {
        use: 'More changes',
        rights: [
          { verb: 'list', resources: ['controllerrevisions'], group: 'apps' },
          { verb: 'list', resources: ['configmaps', 'nodes', 'services'] },
          { verb: 'list', resources: ['horizontalpodautoscalers'], group: 'autoscaling' },
          { verb: 'list', resources: ['poddisruptionbudgets'], group: 'policy' },
          { verb: 'list', resources: ['networkpolicies', 'ingresses'], group: 'networking.k8s.io' },
        ],
      },
    ],
  },
  pending: {
    points: [
      {
        title: 'Why it waits',
        line: 'The scheduler’s reasons, and whether a node is coming.',
        image: shot('pending/pod'),
        alt: 'A pod waiting for a node: the reasons as bars, why no node is coming, and what it would take to start it.',
        crop: { zoom: 160, y: 9 },
      },
      {
        title: 'Node fit',
        line: 'Every check, for every node.',
        image: shot('pending/pod'),
        alt: 'A table of nodes against checks, each passed or failed.',
        crop: { zoom: 200, y: 51.5 },
      },
      {
        title: 'Room left',
        line: 'CPU and memory on the closest nodes.',
        image: shot('pending/pod'),
        alt: 'The closest nodes with their CPU and memory requested, and what the pod would add.',
        crop: { zoom: 200, x: 50, y: 51.5 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['pods'] },
    ],
    optional: [
      {
        use: 'Node checks',
        rights: [
          { verb: 'list', resources: ['nodes', 'namespaces'] },
        ],
      },
      {
        use: 'Autoscaler',
        rights: [
          { verb: 'list', resources: ['configmaps'] },
          { verb: 'list', resources: ['nodepools'], group: 'karpenter.sh' },
        ],
      },
      {
        use: 'Quotas and events',
        rights: [
          { verb: 'list', resources: ['events', 'resourcequotas'] },
        ],
      },
      {
        use: 'Volumes',
        rights: [
          { verb: 'list', resources: ['persistentvolumeclaims', 'persistentvolumes'] },
          { verb: 'list', resources: ['storageclasses'], group: 'storage.k8s.io' },
        ],
      },
    ],
  },
  runtime: {
    points: [
      {
        title: 'Inside the JVM',
        line: 'Heap, metaspace and GC, against the limit.',
        image: shot('runtime/pod-tab-inspected'),
        alt: 'A Java pod inspected: its version and collector, and its memory by area against its limit.',
        crop: { zoom: 100 },
      },
      {
        title: 'Threads',
        line: 'A dump, with any deadlock first.',
        image: shot('runtime/thread-dump'),
        alt: 'A thread dump: a deadlock between two threads, and one of their stacks open.',
        crop: { zoom: 100, y: 3 },
      },
      {
        title: 'Seven days of memory',
        line: 'From the cluster’s Prometheus.',
        image: shot('runtime/memory-history'),
        alt: 'The memory of two containers over seven days, against the limit of one.',
        crop: { zoom: 170 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['pods'] },
    ],
    optional: [
      {
        use: 'Memory in use',
        rights: [
          { verb: 'list', resources: ['pods'], group: 'metrics.k8s.io' },
        ],
      },
      {
        use: 'Java, Node.js, Python',
        rights: [
          { verb: 'create', resources: ['pods/exec'] },
        ],
      },
      {
        use: 'Go, Node.js, metrics',
        rights: [
          { verb: 'create', resources: ['pods/portforward'] },
        ],
      },
      {
        use: 'Tool container, on a confirmed click',
        rights: [
          { verb: 'patch', resources: ['pods/ephemeralcontainers'] },
          { verb: 'create', resources: ['pods/exec'] },
          { verb: 'get', resources: ['pods'] },
        ],
      },
      { use: 'Seven days of memory', rights: prometheus },
    ],
  },
  netinspect: {
    requires: 'NetworkPolicies',
    points: [
      {
        title: 'One namespace',
        line: 'Who gets in, who gets out.',
        image: shot('netinspect/namespace'),
        alt: 'The peers allowed into the shop namespace, drawn around it, and the rules behind each.',
        crop: { zoom: 165, y: 15 },
      },
      {
        title: 'One pod',
        line: 'Each rule that applies to it.',
        image: shot('netinspect/pod'),
        alt: 'A pod with what may reach it and what it may reach, and the policy behind each edge.',
        crop: { zoom: 180, y: 6 },
      },
      {
        title: 'Would it connect?',
        line: 'The verdict, and the rule that decides.',
        image: shot('netinspect/namespace'),
        alt: 'A verdict between two pods: allowed, with the policy and the rule that decide.',
        crop: { zoom: 300, x: 66, y: 34 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['networkpolicies'], group: 'networking.k8s.io' },
      { verb: 'list', resources: ['pods', 'namespaces'] },
      { verb: 'list', resources: ['daemonsets'], group: 'apps' },
      { verb: 'list', resources: ['customresourcedefinitions'], group: 'apiextensions.k8s.io' },
    ],
    optional: [
      {
        use: 'Cilium',
        rights: [
          { verb: 'list', resources: ['ciliumnetworkpolicies', 'ciliumclusterwidenetworkpolicies', 'ciliumcidrgroups'], group: 'cilium.io' },
        ],
      },
      {
        use: 'Calico',
        rights: [
          { verb: 'list', resources: ['networkpolicies', 'globalnetworkpolicies', 'tiers'], group: 'crd.projectcalico.org' },
        ],
      },
      {
        use: 'Admin policies',
        rights: [
          { verb: 'list', resources: ['adminnetworkpolicies', 'baselineadminnetworkpolicies'], group: 'policy.networking.k8s.io' },
        ],
      },
      {
        use: 'Hubble flows',
        rights: [
          { verb: 'get, list', resources: ['services'], group: 'kube-system' },
          { verb: 'create', resources: ['pods/portforward'], group: 'kube-system' },
        ],
      },
      {
        use: 'Calico flows',
        rights: [
          { verb: 'get, list', resources: ['services'], group: 'calico-system' },
          { verb: 'list', resources: ['configmaps'], group: 'calico-system' },
          { verb: 'get', resources: ['secrets'], group: 'whisker-backend-key-pair' },
          { verb: 'create', resources: ['pods/portforward'], group: 'calico-system' },
        ],
      },
    ],
  },
  dns: {
    requires: 'CoreDNS, Prometheus',
    points: [
      {
        title: 'Errors and latency',
        line: 'Queries by answer, p50 and p99.',
        image: extraCapture('dns'),
        alt: 'CoreDNS queries per second by answer, and its latency.',
        crop: { zoom: 190, y: 3 },
      },
      {
        title: 'Per pod, upstream and zone',
        line: 'Where the queries go.',
        image: extraCapture('dns'),
        alt: 'Queries per CoreDNS pod and per upstream, then the zones served.',
        crop: { zoom: 130, y: 31 },
      },
      {
        title: 'In the Pods list',
        line: 'Queries and SERVFAIL, as columns.',
        image: shot('dns/column'),
        alt: 'The Pods list, with queries per second and the share of SERVFAIL on the CoreDNS pods.',
        crop: { zoom: 250, x: 60, y: 11 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['pods'] },
      ...prometheus,
    ],
    optional: [{ use: 'Zones served', rights: [{ verb: 'list', resources: ['configmaps'] }] }],
  },
  certmanager: {
    requires: 'cert-manager',
    points: [
      {
        title: 'The next 90 days',
        line: 'What expires, on one strip.',
        image: extraCapture('certmanager'),
        alt: 'Certificates counted by what is wrong, and those that expire in the next 90 days on a strip.',
        crop: { zoom: 150, y: 1 },
      },
      {
        title: 'Days left',
        line: 'The most urgent first.',
        image: extraCapture('certmanager'),
        alt: 'Certificates, each a seal that empties with its days, with the days left, its state and its issuer.',
        crop: { zoom: 190, y: 19.5 },
      },
      {
        title: 'Why it is not issued',
        line: 'From the request to the issuer.',
        image: shot('certmanager/chain'),
        alt: 'A certificate and its chain: request, order, a challenge that fails with its reason, and issuer.',
        crop: { zoom: 100, y: 4 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['certificates', 'certificaterequests', 'issuers', 'clusterissuers'], group: 'cert-manager.io' },
      { verb: 'list', resources: ['orders', 'challenges'], group: 'acme.cert-manager.io' },
      { verb: 'list', resources: ['customresourcedefinitions'], group: 'apiextensions.k8s.io' },
    ],
    optional: [
      {
        use: 'On an Ingress',
        rights: [
          { verb: 'list', resources: ['ingresses'], group: 'networking.k8s.io' },
        ],
      },
    ],
  },
  security: {
    requires: 'trivy-operator',
    points: [
      {
        title: 'Each CVE',
        line: 'With the version that fixes it.',
        image: shot('security/detail'),
        alt: 'The vulnerabilities of one workload: severity, score, package, version installed and version fixed.',
        crop: { zoom: 170, y: 27 },
      },
      {
        title: 'Policies',
        line: 'Kyverno, Gatekeeper and policy reports.',
        image: shot('security/policies'),
        alt: 'Policy results by namespace, then each policy with its engine, its mode and its failures.',
        crop: { zoom: 165, y: 16.5 },
      },
      {
        title: 'Compliance',
        line: 'What fails, control by control.',
        image: shot('security/compliance'),
        alt: 'Two compliance reports, each with its share passed and the controls that fail.',
        crop: { zoom: 165 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['vulnerabilityreports', 'configauditreports', 'exposedsecretreports', 'sbomreports'], group: 'aquasecurity.github.io' },
      { verb: 'list', resources: ['pods', 'services'] },
      { verb: 'list', resources: ['replicasets'], group: 'apps' },
      { verb: 'list', resources: ['jobs'], group: 'batch' },
      { verb: 'list', resources: ['customresourcedefinitions'], group: 'apiextensions.k8s.io' },
    ],
    optional: [
      {
        use: 'Cluster reports',
        rights: [
          { verb: 'list', resources: ['clustervulnerabilityreports', 'clusterconfigauditreports', 'infraassessmentreports', 'clusterinfraassessmentreports'], group: 'aquasecurity.github.io' },
        ],
      },
      {
        use: 'RBAC, compliance',
        rights: [
          { verb: 'list', resources: ['rbacassessmentreports', 'clusterrbacassessmentreports', 'clustercompliancereports'], group: 'aquasecurity.github.io' },
        ],
      },
      {
        use: 'Exposure',
        rights: [
          { verb: 'list', resources: ['ingresses'], group: 'networking.k8s.io' },
          { verb: 'list', resources: ['httproutes', 'grpcroutes'], group: 'gateway.networking.k8s.io' },
        ],
      },
      {
        use: 'Policies',
        rights: [
          { verb: 'list', resources: ['policyreports', 'clusterpolicyreports'], group: 'wgpolicyk8s.io' },
          { verb: 'list', resources: ['reports', 'clusterreports'], group: 'openreports.io' },
          { verb: 'list', resources: ['clusterpolicies', 'policies'], group: 'kyverno.io' },
          { verb: 'list', resources: ['validatingpolicies', 'imagevalidatingpolicies', 'namespacedvalidatingpolicies', 'namespacedimagevalidatingpolicies'], group: 'policies.kyverno.io' },
          { verb: 'list', resources: ['every kind'], group: 'constraints.gatekeeper.sh' },
        ],
      },
    ],
  },
  kubeadjust: {
    requires: 'metrics-server',
    points: [
      {
        title: 'Act on first',
        line: 'What to raise, what to reduce.',
        image: extraCapture('kubeadjust'),
        alt: 'Limits and requests to raise or reduce, each with its confidence and the value suggested.',
        crop: { zoom: 165, y: 26 },
      },
      {
        title: 'Requests against use',
        line: 'Namespace by namespace.',
        image: extraCapture('kubeadjust'),
        alt: 'Each namespace with its CPU and memory requested, and how much stays idle.',
        crop: { zoom: 240, y: 61 },
      },
      {
        title: 'Apply, or copy',
        line: 'After a dry run, or as a command.',
        image: shot('kubeadjust/namespace'),
        alt: 'Suggestions for a namespace, each with the value now and after, an Apply button and one that copies the command.',
        crop: { zoom: 320, x: 68, y: 28.5 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['pods', 'nodes', 'namespaces', 'persistentvolumeclaims'] },
      { verb: 'list', resources: ['replicasets', 'controllerrevisions'], group: 'apps' },
      { verb: 'list', resources: ['jobs'], group: 'batch' },
      { verb: 'list', resources: ['horizontalpodautoscalers'], group: 'autoscaling' },
      { verb: 'list', resources: ['verticalpodautoscalers'], group: 'autoscaling.k8s.io' },
      { verb: 'list', resources: ['pods'], group: 'metrics.k8s.io' },
    ],
    optional: [
      {
        use: 'On a workload',
        rights: [
          { verb: 'list', resources: ['deployments', 'statefulsets', 'daemonsets'], group: 'apps' },
          { verb: 'list', resources: ['cronjobs'], group: 'batch' },
        ],
      },
      {
        use: 'Apply a suggestion',
        rights: [
          { verb: 'get', resources: ['deployments', 'statefulsets', 'daemonsets', 'replicasets'], group: 'apps' },
          { verb: 'patch', resources: ['deployments', 'statefulsets', 'daemonsets', 'replicasets'], group: 'apps' },
          { verb: 'get', resources: ['cronjobs'], group: 'batch' },
          { verb: 'patch', resources: ['cronjobs'], group: 'batch' },
          { verb: 'list', resources: ['limitranges'] },
        ],
      },
      {
        use: 'Seven days',
        rights: prometheus,
      },
      {
        use: 'Disks',
        rights: [
          { verb: 'get', resources: ['nodes/proxy'] },
        ],
      },
    ],
  },
  kubecron: {
    requires: 'CronJobs',
    points: [
      {
        title: 'A year of runs',
        line: 'With a collector. A failure is red.',
        image: extraCapture('kubecron'),
        alt: 'A heatmap with one square per day, red where a run failed.',
        crop: { zoom: 180, y: 9.5 },
      },
      {
        title: 'On time, or not',
        line: 'The next run, and the last.',
        image: extraCapture('kubecron'),
        alt: 'Each CronJob as a clock, its rim the share of its runs that failed, with its schedule, its state and its next run.',
        crop: { zoom: 180, y: 38.5 },
      },
      {
        title: 'Runs that failed',
        line: 'With the average and longest time.',
        image: extraCapture('kubecron'),
        alt: 'Each CronJob with its last run, how many failed in seven days, and its average and longest time.',
        crop: { zoom: 215, x: 53, y: 38.5 },
      },
    ],
    rights: [
      { verb: 'list', resources: ['cronjobs', 'jobs'], group: 'batch' },
      { verb: 'list', resources: ['pods'] },
    ],
    optional: [
      {
        use: 'Run logs',
        rights: [
          { verb: 'get', resources: ['pods/log'] },
        ],
      },
      {
        use: 'A KubeCron collector',
        rights: [
          { verb: 'list', resources: ['services'] },
          { verb: 'get', resources: ['services'] },
          { verb: 'create', resources: ['pods/portforward'] },
          { verb: 'get', resources: ['secrets'] },
        ],
      },
    ],
    note: 'Without a collector: no year of runs, only the Jobs the cluster keeps.',
  },
};

/** The page of an extra; an extra without one fails the build. */
export function extraPage(id: string): ExtraPage {
  const page = pages[id];
  if (!page) throw new Error(`No page for the extra "${id}": add it to src/config/extra-pages.ts`);
  return page;
}
