(function () {
if (window.appSettings) return;

const hasPanel = () => !!(window.settingsPanel && typeof window.settingsPanel.getSettings === 'function');
const hasManager = () => !!(window.settingsManager && typeof window.settingsManager.get === 'function');

const listeners = new Set();
function emitChanged(source, settings) {
for (const fn of listeners) {
try { fn({ source, settings }); } catch {}
}
try {
const evt = new CustomEvent('settings:changed', { detail: { source, settings } });
window.dispatchEvent(evt);
} catch {}
}

function read() {
if (hasPanel()) {
try { return window.settingsPanel.getSettings(); } catch {}
}
if (hasManager()) {
try { return window.settingsManager.get(); } catch {}
}
try {
return JSON.parse(localStorage.getItem('mycopilot.settings') || '{}') || {};
} catch { return {}; }
}

function write(partial) {
const current = read();
const next = { ...current, ...partial };

let wrote = false;
if (hasPanel() && typeof window.settingsPanel.saveSettings === 'function') {
try { window.settingsPanel.saveSettings(next); wrote = true; } catch {}
}
if (hasManager() && typeof window.settingsManager.set === 'function') {
try { window.settingsManager.set(next); wrote = true; } catch {}
}
if (!wrote) {
try { localStorage.setItem('mycopilot.settings', JSON.stringify(next)); } catch {}
}
emitChanged('adapter', next);
return next;
}

function open() {
if (hasPanel() && typeof window.settingsPanel.open === 'function') return void window.settingsPanel.open();
if (hasManager() && typeof window.settingsManager.open === 'function') return void window.settingsManager.open();
console.warn('[settings-adapter] No settings UI available');
}

const seen = new WeakSet();
function hookSourceEvents() {
if (hasPanel() && typeof window.settingsPanel.on === 'function') {
const handler = (payload) => {
const s = payload?.settings ?? payload ?? read();
emitChanged('panel', s);
};
if (!seen.has(handler)) {
try { window.settingsPanel.on?.('settingsChanged', handler); } catch {}
seen.add(handler);
}
} else {
window.addEventListener('settings-panel:changed', (e) => emitChanged('panel', e.detail));
}

if (hasManager() && typeof window.settingsManager.onChange === 'function') {
const handler = (s) => emitChanged('manager', s || read());
if (!seen.has(handler)) {
try { window.settingsManager.onChange(handler); } catch {}
seen.add(handler);
}
} else {
window.addEventListener('settings-manager:changed', (e) => emitChanged('manager', e.detail));
}
}

window.appSettings = {
get: read,
set: write,
open,
onChange(fn) { if (typeof fn === 'function') listeners.add(fn); return () => listeners.delete(fn); }
};

hookSourceEvents();

try {
const panelS = hasPanel() ? window.settingsPanel.getSettings?.() : undefined;
const mgrS = hasManager() ? window.settingsManager.get?.() : undefined;
const lsS = (() => { try { return JSON.parse(localStorage.getItem('mycopilot.settings') || '{}'); } catch { return undefined; } })();

const pick = panelS ?? mgrS ?? lsS ?? {};
write(pick);
} catch {}
})();