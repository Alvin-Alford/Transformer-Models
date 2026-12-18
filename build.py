"""Build the offline website and Orion installer using only Python's standard library."""
from base64 import b64encode
from hashlib import sha256
from html import escape
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile

ROOT = Path(__file__).resolve().parent
DIST = ROOT / 'dist'


def text(path):
    return (ROOT / path).read_text(encoding='utf-8')


def data_uri(media_type, path):
    encoded = b64encode((ROOT / path).read_bytes()).decode('ascii')
    return f'data:{media_type};base64,{encoded}'


def build_page():
    page = text('index.html').replace('mark.svg', data_uri('image/svg+xml', 'mark.svg'))
    css = re.sub(r'url\((fonts/[^)]+\.woff2)\)',
                 lambda match: f'url({data_uri("font/woff2", match[1])})', text('styles.css'))
    page = page.replace('<link rel="stylesheet" href="styles.css">', f'<style>{css}</style>')

    # Preserve the order of the classic scripts, but run them after the markup.
    scripts = []
    for match in re.finditer(r'^  <script src="([^"]+)" defer></script>\n', page, re.MULTILINE):
        page = page.replace(match[0], '')
        code = text(match[1])
        if match[1] == 'figures.js':
            code = code.replace('tabby.webp', data_uri('image/webp', 'tabby.webp'))
        scripts.append(f'<script>\n{code}\n</script>')

    for family in ('dmsans', 'sourceserif4', 'dmmono'):
        license_text = escape(text(f'fonts/{family}-OFL.txt'))
        scripts.append(f'<template id="{family}-license">{license_text}</template>')
    return page.replace('</body>', '\n'.join(scripts) + '\n</body>').encode('utf-8')


def main():
    page = build_page()
    service = (ROOT / 'deploy/transformer-lab.service').read_bytes()
    DIST.mkdir(exist_ok=True)
    (DIST / 'Transformer Lab.html').write_bytes(page)
    with ZipFile(DIST / 'transformer-lab.pyz', 'w', compression=ZIP_DEFLATED) as bundle:
        bundle.write(ROOT / 'deploy/install-orion.py', '__main__.py')
        bundle.writestr('index.html', page)
        bundle.writestr('transformer-lab.service', service)
        bundle.writestr('checksum', sha256(page + service).hexdigest())
    print('Built dist/Transformer Lab.html and dist/transformer-lab.pyz')


if __name__ == '__main__':
    main()
