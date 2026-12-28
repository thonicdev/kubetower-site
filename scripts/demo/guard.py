#!/usr/bin/env python3
"""Guard for the static demo.

  guard.py scrub <dir>      replace private IPv4 addresses by 203.0.113.x (documentation range)
  guard.py check <dir>...   fail if a private address, a home path or a refused name is left

The demo's data is invented, but an address or a name that could be somebody's own network must
never be published, even by coincidence. KT_DEMO_REFUSED names a file, kept out of the repository,
with one more regular expression to refuse per line.
"""
import os, re, sys

PRIVATE_IP = re.compile(r'\b(?:10\.\d{1,3}|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}\b')
HOME = re.compile(r'/home/[a-z]|/Users/[A-Za-z]')
TEXT = ('.html', '.js', '.json', '.css', '.svg', '.txt', '.xml', '.mjs', '.ts', '.tsx')


def refused():
    path = os.environ.get('KT_DEMO_REFUSED')
    if not path:
        return []
    with open(path, encoding='utf-8') as lines:
        return [re.compile(line.strip(), re.I) for line in lines if line.strip()]


def files(root):
    if not os.path.isdir(root):
        sys.exit(f'{root}: no such directory')
    for d, _, fs in os.walk(root):
        for f in fs:
            if f.endswith(TEXT):
                yield os.path.join(d, f)


def scrub(root):
    mapping = {}
    def repl(m):
        return mapping.setdefault(m.group(0), f'203.0.113.{len(mapping) % 250 + 1}')
    for p in files(root):
        t = open(p, encoding='utf-8', errors='surrogateescape').read()
        n = PRIVATE_IP.sub(repl, t)
        if n != t:
            open(p, 'w', encoding='utf-8', errors='surrogateescape').write(n)
    print(f'{root}: {len(mapping)} private addresses replaced')


def check(roots):
    rules = [PRIVATE_IP, HOME, *refused()]
    bad, read = [], 0
    for root in roots:
        for p in files(root):
            read += 1
            t = open(p, encoding='utf-8', errors='replace').read()
            bad += [f'{p}: {m.group(0)}' for m in (rx.search(t) for rx in rules) if m]
    if read == 0:
        sys.exit('nothing to check')
    print('\n'.join(bad) or f'clean: {read} files, {len(rules)} rules')
    return 1 if bad else 0


if __name__ == '__main__':
    cmd, *args = sys.argv[1:]
    sys.exit(scrub(args[0]) if cmd == 'scrub' else check(args))
