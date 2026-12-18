"""Server-side installer included in transformer-lab.pyz. No SSH credentials needed."""
import hashlib
import os
from pathlib import Path
import socket
import subprocess
import sys
import time
import urllib.request
import zipfile

SITE = Path('/srv/transformer-lab')
UNIT = Path('/etc/systemd/system/transformer-lab.service')
PORT = 8001


def systemctl(*args):
    return subprocess.check_output(['systemctl', *args], text=True).strip()


def install(page, service):
    if socket.gethostname() != 'orion' or os.geteuid() != 0:
        sys.exit('Run this installer as root inside the orion container.')
    if not os.access('/usr/bin/busybox', os.X_OK):
        sys.exit('BusyBox is not installed.')
    for path in [SITE, UNIT]:
        if path.is_symlink() or path.exists():
            sys.exit(f'Not overwriting an existing path: {path}')
    if systemctl('show', UNIT.name, '-p', 'LoadState', '--value') != 'not-found':
        sys.exit('A service with this name already exists. Nothing changed.')
    with socket.socket() as sock:
        try:
            sock.bind(('0.0.0.0', PORT))
        except OSError as exc:
            sys.exit(f'Port {PORT} unavailable: {exc}. Nothing changed.')
    SITE.mkdir()
    SITE.chmod(0o755)
    for path, data in [(SITE / 'index.html', page), (UNIT, service)]:
        with path.open('xb') as stream:
            stream.write(data)
        path.chmod(0o644)
    systemctl('daemon-reload')
    systemctl('enable', '--now', UNIT.name)
    systemctl('is-enabled', UNIT.name)
    client = urllib.request.build_opener(urllib.request.ProxyHandler({}))
    for attempt in range(10):
        try:
            with client.open(f'http://127.0.0.1:{PORT}/', timeout=3) as response:
                if response.status != 200 or response.read() != page:
                    sys.exit('The server returned unexpected content. Inspect the service before publishing.')
            systemctl('is-active', UNIT.name)
            print(f'Verified: HTTP 200, exact site match, port {PORT}, enabled on boot.')
            return
        except OSError:
            if attempt == 9:
                sys.exit('HTTP verification failed. Check systemctl status transformer-lab.service.')
            time.sleep(0.5)


if __name__ == '__main__':
    with zipfile.ZipFile(sys.argv[0]) as bundle:
        page = bundle.read('index.html')
        service = bundle.read(UNIT.name)
        if hashlib.sha256(page + service).hexdigest() != bundle.read('checksum').decode():
            sys.exit('Package checksum mismatch.')
    if sys.argv[1:] == ['--check']:
        print('Package intact. Site SHA-256:', hashlib.sha256(page).hexdigest())
    elif sys.argv[1:]:
        sys.exit('Usage: python3 transformer-lab.pyz [--check]')
    else:
        install(page, service)
