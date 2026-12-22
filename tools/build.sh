#!/bin/sh
# Packs the extension for loading unpacked or uploading: only the files Chrome needs.
set -e
cd "$(dirname "$0")/.."
mkdir -p dist
rm -f dist/aideal-v1.zip
python3 -I - <<'PY'
import zipfile, os, json
version = json.load(open('manifest.json'))['version']
files = ['manifest.json', 'options.html', 'privacy.html'] + ['src/' + f for f in sorted(os.listdir('src')) if f.endswith('.js')] \
    + ['icons/' + f for f in sorted(os.listdir('icons')) if f.endswith('.png')]
with zipfile.ZipFile('dist/aideal-v1.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for f in files:
        z.write(f, f)  # manifest.json must sit at the root of the zip
missing = [p for p in json.load(open('manifest.json')).get('icons', {}).values() if p not in files]
assert not missing, missing
print('dist/aideal-v1.zip', version, len(files), 'files')
PY
