import {summer} from './views/Summer';
import {mountSky} from './views/Sky';
import './styles.css';
import type { SaveState, VaultEnvelope, VaultPayload } from './types';
import { setSoundEnabled } from './core/audio';
import { decryptVault } from './core/crypto';
import { initNativeShell, isNativeApp } from './core/native';
import { stopSpeaking } from './core/speech';
import { KEY_CODE, LVL_PASS, isLevelOpen, levelLP, loadState, saveState, totalLP } from './core/state';
import { createTaskGenerator, type TaskGenerator } from './core/taskGen';
import { renderGateView } from './views/GateView';
import { mountGardenView } from './views/GardenView';
import { renderGlossaryView } from './views/GlossaryView';
import { renderPathView } from './views/PathView';
import { renderPracticeView } from './views/PracticeView';
import { type ProfileSubTab, renderProfileView } from './views/ProfileView';
import { renderTaskView } from './views/TaskView';
import { showOnboardingTour } from './ui/onboarding';

type TabId = 'sky' | 'path' | 'task' | 'garden' | 'practice' | 'glossary' | 'profile';

const root = document.getElementById('app')!;
let vault: VaultEnvelope | null = null;
let payload: VaultPayload | null = null;
let st: SaveState = loadState();
let activeTab: TabId = 'sky';
let activeProfileSub: ProfileSubTab = 'vitrine';
let activeLevelIdx = 0;
let activeSubIdx: number | undefined = undefined;
let activeCleanup: (() => void) | null = null;

const taskGen: TaskGenerator = createTaskGenerator(
  () => payload!.bank,
  () => st
);

// Initialize native StatusBar + Android Back Button
initNativeShell(() => {
  if (!payload) return false;
  if (activeTab !== 'path') {
    activeTab = 'path';
    renderShell();
    return true;
  }
  return false;
});

// Register Offline PWA Service Worker (Web only; native Capacitor bundles assets locally)
if (import.meta.env.PROD && !isNativeApp() && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(() => {});
  });
}

function cleanupView(): void {
  stopSpeaking();
  if (activeCleanup) {
    activeCleanup();
    activeCleanup = null;
  }
}

function updateTopHud(): void {
  const lpEl = document.getElementById('topLP');
  const sunEl = document.getElementById('topSun');
  const watEl = document.getElementById('topWater');
  if (lpEl) lpEl.textContent = String(totalLP(st));
  if (sunEl) sunEl.textContent = String(st.sun);
  if (watEl) watEl.textContent = String(st.water);
}

function renderShell(): void {
  if (!payload || !vault) return;
  cleanupView();
  document.body.classList.toggle('focus-mode', st.focusMode);
  setSoundEnabled(st.sound);

  const navTab = activeTab === 'task' ? 'path' : activeTab === 'sky' ? 'garden' : activeTab;

  root.innerHTML = `
    <div class="app-shell">
      <header class="topbar">
        <div class="brand-row">
          <img src="./icons/icon-192.png" alt="" width="32" height="32" class="pixel" style="border-radius:8px;border:2px solid #452414;flex-shrink:0">
          <div>
            Matholia
            <small>Sonnenwinkel</small>
          </div>
        </div>
        <div class="hud-pills">
          <span class="pill lp" title="MBA-Lernpunkte">◆ <span id="topLP">${totalLP(st)}</span></span>
          <span class="pill sun" title="Sonnenmünzen">✦ <span id="topSun">${st.sun}</span></span>
          <span class="pill water" title="Gießwasser">💧 <span id="topWater">${st.water}</span></span>
        </div>
      </header>

      <main class="main-pane" id="mainPane"></main>

      <nav class="bottom-nav" aria-label="Hauptnavigation">
        <button type="button" class="nav-btn ${navTab === 'path' ? 'on' : ''}" data-nav="path">
          <span class="ico">📚</span><span>Pfad</span>
        </button>
        <button type="button" class="nav-btn ${navTab === 'garden' ? 'on' : ''}" data-nav="sky">
          <span class="ico">☀</span><span>Kita</span>
        </button>
        <button type="button" class="nav-btn ${navTab === 'practice' ? 'on' : ''}" data-nav="practice">
          <span class="ico">🎯</span><span>Praxis</span>
        </button>
        <button type="button" class="nav-btn ${navTab === 'glossary' ? 'on' : ''}" data-nav="glossary">
          <span class="ico">📖</span><span>Lexikon</span>
        </button>
        <button type="button" class="nav-btn ${navTab === 'profile' ? 'on' : ''}" data-nav="profile">
          <span class="ico">👤</span><span>Profil</span>
        </button>
      </nav>
    </div>
  `;

  root.querySelectorAll<HTMLButtonElement>('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => {
      if(btn.dataset.nav==='sky')return home();
      activeTab = btn.dataset.nav as TabId;
      renderShell();
      window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    });
  });

  const pane = document.getElementById('mainPane')!;

  if (activeTab === 'sky') {
    activeCleanup = mountSky(pane,st,()=>{activeTab='garden';renderShell()});
  } else if (activeTab === 'path') {
    renderPathView(pane, payload, st, {
      onOpenLevel: (li, si) => { activeLevelIdx = li; activeSubIdx = si; activeTab = 'task'; renderShell(); },
      onOpenGarden: () => { activeTab = 'garden'; renderShell(); },
      onOpenProfile: sub => { activeProfileSub = sub; activeTab = 'profile'; renderShell(); },
      onRerender: renderShell
    });
  } else if (activeTab === 'task') {
    const startSub = activeSubIdx;
    activeSubIdx = undefined;
    renderTaskView(pane, payload, st, taskGen, activeLevelIdx, startSub, {
      onBack: () => { activeTab = 'path'; renderShell(); },
      onOpenGlossary: () => { activeTab = 'glossary'; renderShell(); },
      onOpenGarden: () => { activeTab = 'garden'; renderShell(); },
      onHudUpdate: updateTopHud
    });
  } else if (activeTab === 'garden') {
    activeCleanup = mountGardenView(pane, st, {
      onHudUpdate: updateTopHud,
      onOpenProfile: sub => { activeProfileSub = sub; activeTab = 'profile'; renderShell(); },
      onOpenMath: () => {
        const nextOpen = Math.max(0, payload!.bank.findIndex((_, i) => i < 18 && isLevelOpen(st, i) && levelLP(st, i) < LVL_PASS));
        activeLevelIdx = nextOpen;
        activeSubIdx = undefined;
        activeTab = 'task';
        renderShell();
      }
    });
  } else if (activeTab === 'practice') {
    activeCleanup = renderPracticeView(pane, payload, st, taskGen, {
      onHudUpdate: updateTopHud,
      onOpenGarden: () => { activeTab = 'garden'; renderShell(); },
      onOpenLevel: li => { activeLevelIdx = li; activeSubIdx = undefined; activeTab = 'task'; renderShell(); }
    });
  } else if (activeTab === 'glossary') {
    renderGlossaryView(pane, payload);
  } else if (activeTab === 'profile') {
    renderProfileView(pane, vault, payload, st, activeProfileSub, {
      onStateReplaced: next => { st = next; saveState(st); renderShell(); },
      onLock: () => {
        try { localStorage.removeItem(KEY_CODE); } catch {}
        payload = null;
        cleanupView();
        showGate();
      },
      onHudUpdate: updateTopHud,
      onOpenLevel: li => { activeLevelIdx = li; activeSubIdx = undefined; activeTab = 'task'; renderShell(); },
      onOpenGarden: () => { activeTab = 'garden'; renderShell(); }
    });
  }
}

function home(){
  cleanupView();
  document.body.classList.remove('focus-mode');
  setSoundEnabled(st.sound);
  window.scrollTo(0,0);
  activeCleanup=summer(root,st,{
    logged:!!payload,
    book:()=>{
      cleanupView();
      window.scrollTo(0,0);
      activeCleanup=mountSky(root,st,home,true);
    },
    school:()=>{
      cleanupView();
      window.scrollTo(0,0);
      if(!payload)return showGate();
      activeTab='path';
      renderShell();
    }
  });
}
function showGate(): void {
  if (!vault) return;
  renderGateView(root, vault, code => {
    const dec = decryptVault(vault!, code);
    if (!dec) return false;
    payload = dec;
    try { localStorage.setItem(KEY_CODE, code.trim().toUpperCase()); } catch {}
    activeTab = 'path';
    renderShell();
    return true;
  }, home);
}

async function boot(): Promise<void> {
  try {
    const res = await fetch('./content/vault.json');
    vault = (await res.json()) as VaultEnvelope;
    let savedCode = '';
    try { savedCode = localStorage.getItem(KEY_CODE) || ''; } catch {}
    if (savedCode) {
      const dec = decryptVault(vault, savedCode);
      if (dec) {
        payload = dec;
        home();
        return;
      }
    }
    home();
  } catch (err) {
    root.innerHTML = `<div class="app-shell"><div class="main-pane"><div class="card"><h2>Startfehler</h2><p class="small">Die verschlüsselte Lernwelt (<code>content/vault.json</code>) konnte nicht geladen werden.</p></div></div></div>`;
    console.error(err);
  }
}

void boot();
