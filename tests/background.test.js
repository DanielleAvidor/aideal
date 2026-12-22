// The service worker (store review, 22 Dec): the 1.0.10 plan migration and who may send it messages.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

function worker(stored) {
  const listeners = {};
  const data = JSON.parse(JSON.stringify(stored || {}));
  const opened = [];
  const chrome = {
    runtime: {
      id: 'aideal',
      onInstalled: { addListener: (f) => { listeners.installed = f; } },
      onMessage: { addListener: (f) => { listeners.message = f; } },
      openOptionsPage: () => opened.push(1),
    },
    action: { onClicked: { addListener: () => {} } },
    storage: { local: { get: (k, cb) => cb({ [k]: data[k] }), set: (o) => Object.assign(data, o) } },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'background.js'), 'utf8'), { chrome, setTimeout, clearTimeout, AbortController, JSON });
  return { listeners, data, opened };
}

test('install opens the settings; an update from 1.0.9 keeps paid plans, from 1.0.10 changes nothing', () => {
  const fresh = worker();
  fresh.listeners.installed({ reason: 'install' });
  assert.equal(fresh.opened.length, 1);

  const old = worker({ settings: { consent: true, plans: { claude: 'free' } } });
  old.listeners.installed({ reason: 'update', previousVersion: '1.0.9' });
  assert.deepEqual(old.data.settings.plans, { claude: 'free', chatgpt: 'paid', gemini: 'paid' });

  const noConsent = worker({ settings: { consent: false, plans: {} } });
  noConsent.listeners.installed({ reason: 'update', previousVersion: '1.0.5' });
  assert.deepEqual(noConsent.data.settings.plans, {});

  const recent = worker({ settings: { consent: true, plans: {} } });
  recent.listeners.installed({ reason: 'update', previousVersion: '1.0.10' });
  assert.deepEqual(recent.data.settings.plans, {});
});

test('messages from anything but AIdeal itself are ignored, openOptions included', () => {
  const w = worker();
  w.listeners.message({ type: 'openOptions' }, { id: 'someone-else' }, () => {});
  assert.equal(w.opened.length, 0);
  w.listeners.message({ type: 'openOptions' }, { id: 'aideal' }, () => {});
  assert.equal(w.opened.length, 1);
});
