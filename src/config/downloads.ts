import { repoLinks } from './project';

/**
 * Stands for the release version wherever one appears. The page is built with
 * the release named in release.ts, whose files stay on GitHub; the visitor's
 * browser then asks GitHub for the newest one and substitutes it, sizes
 * included (ReleaseStatus.astro).
 */
export const VERSION_TOKEN = '{version}';

/**
 * Stands for the Helm chart's version in the Kubernetes command. It is not the
 * console's: the chart is versioned on its own (its Chart.yaml `version`), and
 * each chart version names the console it installs as its `appVersion`. The
 * download page asks GitHub for the chart repository's newest
 * `kubetower-<x.y.z>` tag and substitutes it here; until then the command has
 * no `--version` line and installs the newest chart (ChartStatus.astro).
 */
export const CHART_VERSION_TOKEN = '{chartVersion}';

const version = VERSION_TOKEN;

/** A file of a release, by its tag. */
export const assetUrl = (tag: string, asset: string) =>
  `${repoLinks.releases}/download/${tag}/${asset.replaceAll(VERSION_TOKEN, tag)}`;

export interface Artifact {
  id: string;
  /** What the file is for: its button's title. */
  title: string;
  /** The release asset the button points at. */
  asset: string;
  /** The accent button, or the quieter one beside it. */
  variant: 'primary' | 'secondary';
}

export interface CommandSegment {
  text: string;
  tone?: 'primary' | 'warning' | 'tertiary';
  /** The segment is the chart's version, filled in once one is known. */
  chartVersion?: boolean;
}

export interface DownloadPlatform {
  /** Also the panel's anchor: /download#windows opens on Windows. */
  id: 'macos' | 'windows' | 'linux' | 'helm';
  name: string;
  icon: string;
  /**
   * What the platform needs, as the published files say it: the Mach-O and PE
   * minimum versions, a static ELF binary with Go's own kernel floor, and the
   * chart's README for Helm. Read them again when the console changes Go version.
   */
  requirement: string;
  footerLink: { label: string; href: string; external?: boolean };
  artifacts?: Artifact[];
  /** Kubernetes ships a command rather than files. */
  command?: CommandSegment[][];
  /** Shown right under the downloads. */
  notice?: UnsignedNotice;
}

/** Plain text, with the words a user clicks or reads on screen in bold. */
export type Rich = (string | { strong: string })[];

/**
 * What an unsigned build does on first run, and what to do about it.
 *
 * Rendered right under the download buttons, in view with them, and never
 * folded away: a visitor meets it before the system refuses the file. Remove
 * it when the builds are signed.
 */
export interface UnsignedNotice {
  title: string;
  lede: Rich;
  /** What the system shows, and what to do about it. */
  steps: { shows: string; what: Rich }[];
  verify: {
    lede: string;
    shell: string;
    /** {version} is replaced in the browser once the release is known. */
    lines: string[];
    result: string;
  };
}

/** The checksum file every release publishes. */
export const checksumsAsset = 'checksums.txt';

export const downloadIntro = { titleLead: 'Get', titleAccent: 'kubetower' } as const;

const macosNotice: UnsignedNotice = {
  title: 'This build is not signed yet',
  lede: ['Signing is coming. Until then macOS blocks the first launch, and ', { strong: 'that is expected' }, '.'],
  steps: [
    {
      shows: '“KubeTower” cannot be opened because Apple cannot check it for malicious software.',
      what: ['In ', { strong: 'System Settings → Privacy & Security' }, ', click ', { strong: 'Open Anyway' }, '.'],
    },
  ],
  verify: {
    lede: `Check the file, in Terminal, next to ${checksumsAsset}:`,
    shell: 'Terminal',
    lines: [`grep 'kubetower-${VERSION_TOKEN}-arm64.dmg' ${checksumsAsset} | shasum -a 256 --check`],
    result: 'It prints OK. For Intel, use the x64 file name.',
  },
};

const windowsNotice: UnsignedNotice = {
  title: 'This build is not signed yet',
  lede: ['Signing is coming. Until then Windows warns on the first run, and ', { strong: 'that is expected' }, '.'],
  steps: [
    {
      shows: 'SmartScreen: “Windows protected your PC”.',
      what: ['Click ', { strong: 'More info' }, ', then ', { strong: 'Run anyway' }, '.'],
    },
    {
      shows: 'Smart App Control: the program is blocked.',
      what: [{ strong: 'No override exists' }, '. Use the ', { strong: 'Kubernetes' }, ' install instead.'],
    },
  ],
  verify: {
    lede: `Check the file, in PowerShell, next to ${checksumsAsset}:`,
    shell: 'PowerShell',
    lines: [
      `$file = 'kubetower-${VERSION_TOKEN}-setup.exe'`,
      `$want = ((Select-String -Path ${checksumsAsset} -SimpleMatch $file).Line -split '\\s+')[0]`,
      '(Get-FileHash $file -Algorithm SHA256).Hash -eq $want',
    ],
    result: 'It prints True. For the zip, put its name in $file.',
  },
};

export const downloadPlatforms: DownloadPlatform[] = [
  {
    id: 'macos',
    name: 'macOS',
    icon: 'lucide:laptop',
    requirement: 'macOS 13 or later',
    footerLink: { label: 'Release notes', href: repoLinks.releases, external: true },
    notice: macosNotice,
    artifacts: [
      {
        id: 'arm64',
        title: 'Apple Silicon',
        asset: `kubetower-${version}-arm64.dmg`,
        variant: 'primary',
      },
      {
        id: 'x64',
        title: 'Intel',
        asset: `kubetower-${version}-x64.dmg`,
        variant: 'primary',
      },
    ],
  },
  {
    id: 'windows',
    name: 'Windows',
    icon: 'simple-icons:windows',
    requirement: 'Windows 10 or 11, x64',
    footerLink: { label: 'Release notes', href: repoLinks.releases, external: true },
    notice: windowsNotice,
    artifacts: [
      {
        id: 'exe',
        title: 'Installer (.exe)',
        asset: `kubetower-${version}-setup.exe`,
        variant: 'primary',
      },
      {
        id: 'zip',
        title: 'Portable (.zip)',
        asset: `kubetower-${version}-win-x64.zip`,
        variant: 'secondary',
      },
    ],
  },
  {
    id: 'linux',
    name: 'Linux',
    icon: 'lucide:square-terminal',
    requirement: 'x86-64, kernel 3.2 or later',
    footerLink: { label: 'Release notes', href: repoLinks.releases, external: true },
    artifacts: [
      {
        id: 'deb',
        title: 'Debian, Ubuntu (.deb)',
        asset: `kubetower-${version}-amd64.deb`,
        variant: 'primary',
      },
      {
        id: 'rpm',
        title: 'Fedora, RHEL (.rpm)',
        asset: `kubetower-${version}-x86_64.rpm`,
        variant: 'primary',
      },
      {
        id: 'appimage',
        title: 'Any distribution (.AppImage)',
        asset: `kubetower-${version}-x86_64.AppImage`,
        variant: 'secondary',
      },
    ],
  },
  {
    id: 'helm',
    name: 'Kubernetes',
    icon: 'simple-icons:kubernetes',
    requirement: 'Helm 3.8 or later',
    footerLink: { label: 'Helm documentation', href: '/docs/helm' },
    command: [
      [
        { text: 'helm', tone: 'primary' },
        { text: ' install kubetower oci://ghcr.io/thonicdev/charts/kubetower \\' },
      ],
      [{ text: '  --version ' }, { text: CHART_VERSION_TOKEN, tone: 'warning', chartVersion: true }, { text: ' \\' }],
      [{ text: '  --namespace ' }, { text: 'kubetower-system', tone: 'tertiary' }, { text: ' \\' }],
      [{ text: '  --create-namespace' }],
    ],
  },
];

/** The command as one line, for the clipboard, with CHART_VERSION_TOKEN where the chart's version goes. */
export function commandLine(platform: DownloadPlatform): string {
  return (platform.command ?? [])
    .map((line) => line.map((segment) => segment.text).join(''))
    .map((line) => line.replace(/\s*\\$/, ''))
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}
