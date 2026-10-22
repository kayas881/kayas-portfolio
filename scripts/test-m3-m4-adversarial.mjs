import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';
import esbuild from 'esbuild';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function runTest(name, fn) {
  totalTests++;
  try {
    fn();
    console.log(`  [PASS] ${name}`);
    passedTests++;
  } catch (err) {
    console.error(`  [FAIL] ${name}: ${err.message}`);
    failedTests++;
  }
}

console.log('================================================================');
console.log('EMPIRICAL ADVERSARIAL STRESS TEST: MILESTONES 3 & 4 (R3 & R4)');
console.log('================================================================\n');

// Load project data
const generatedJsonPath = path.join(rootDir, 'src', 'data', 'projects.generated.json');
const projects = JSON.parse(fs.readFileSync(generatedJsonPath, 'utf8'));

// Read source files
const appPath = path.join(rootDir, 'src', 'App.tsx');
const appCode = fs.readFileSync(appPath, 'utf8');

const stagePath = path.join(rootDir, 'src', 'components', 'ProjectStage.tsx');
const stageCode = fs.readFileSync(stagePath, 'utf8');

const topBarPath = path.join(rootDir, 'src', 'components', 'TopTelemetryBar.tsx');
const topBarCode = fs.readFileSync(topBarPath, 'utf8');

const domainTreePath = path.join(rootDir, 'src', 'components', 'DomainTreeSidebar.tsx');
const domainTreeCode = fs.readFileSync(domainTreePath, 'utf8');

const archInspectorPath = path.join(rootDir, 'src', 'components', 'ArchitectureInspector.tsx');
const archInspectorCode = fs.readFileSync(archInspectorPath, 'utf8');

// Dynamically extract and instantiate parseUrlState from src/App.tsx using esbuild
const transpiledApp = esbuild.transformSync(appCode, { loader: 'tsx', format: 'esm' });
const parseUrlMatch = transpiledApp.code.match(/function parseUrlState\(projects\) \{[\s\S]*?\n\}/);
if (!parseUrlMatch) {
  throw new Error('Could not extract function parseUrlState from src/App.tsx');
}

// Function constructor allowing injection of mock `window`
const createParseUrlState = () => {
  return new Function(
    'projects',
    'window',
    `
    ${parseUrlMatch[0]}
    return parseUrlState(projects);
    `
  );
};
const executeParseUrlState = createParseUrlState();

// ----------------------------------------------------------------------
// Test Suite 1: parseUrlState Verification & Stress Testing (Requirement R3)
// ----------------------------------------------------------------------
console.log('--- Test Suite 1: parseUrlState Verification & Stress Testing (R3) ---');

runTest('parseUrlState resolves ?project=raceos (exact ID) to Race-OS', () => {
  const mockWindow = { location: { search: '?project=raceos' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.project.id, 'raceos');
  assert.strictEqual(res.project.title, 'Race-OS');
  assert.strictEqual(res.view, 'workbench');
});

runTest('parseUrlState resolves ?project=race-os (exact slug) to Race-OS', () => {
  const mockWindow = { location: { search: '?project=race-os' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.project.id, 'raceos');
  assert.strictEqual(res.project.title, 'Race-OS');
  assert.strictEqual(res.view, 'workbench');
});

runTest('parseUrlState resolves ?view=topology to topology view', () => {
  const mockWindow = { location: { search: '?view=topology' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.view, 'topology');
  assert.strictEqual(res.project.id, projects[0].id);
});

runTest('parseUrlState resolves combined ?project=raceos&view=topology correctly', () => {
  const mockWindow = { location: { search: '?project=raceos&view=topology' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.view, 'topology');
  assert.strictEqual(res.project.id, 'raceos');
});

runTest('parseUrlState supports case-insensitive project ID matching across all 7 projects', () => {
  for (const proj of projects) {
    const uppercaseId = proj.id.toUpperCase();
    const mockWindow = { location: { search: `?project=${uppercaseId}` } };
    const res = executeParseUrlState(projects, mockWindow);
    assert.strictEqual(
      res.project.id,
      proj.id,
      `Failed to match project ${proj.id} with uppercase query: ?project=${uppercaseId}`
    );
  }
});

runTest('parseUrlState supports case-insensitive slug matching across all 7 projects', () => {
  for (const proj of projects) {
    const mixedCaseSlug = proj.slug
      .split('')
      .map((c, i) => (i % 2 === 0 ? c.toUpperCase() : c.toLowerCase()))
      .join('');
    const mockWindow = { location: { search: `?project=${mixedCaseSlug}` } };
    const res = executeParseUrlState(projects, mockWindow);
    assert.strictEqual(
      res.project.id,
      proj.id,
      `Failed to match project ${proj.id} with mixed-case slug: ?project=${mixedCaseSlug}`
    );
  }
});

runTest('parseUrlState supports matching project title (case-insensitive)', () => {
  for (const proj of projects) {
    const titleEncoded = encodeURIComponent(proj.title.toUpperCase());
    const mockWindow = { location: { search: `?project=${titleEncoded}` } };
    const res = executeParseUrlState(projects, mockWindow);
    assert.strictEqual(
      res.project.id,
      proj.id,
      `Failed to match project by title: ${proj.title}`
    );
  }
});

runTest('parseUrlState trims whitespace from project and view query parameters', () => {
  const mockWindow = { location: { search: '?project=%20raceos%20&view=%20topology%20' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.project.id, 'raceos');
  assert.strictEqual(res.view, 'topology');
});

runTest('parseUrlState handles uppercase ?view=TOPOLOGY correctly', () => {
  const mockWindow = { location: { search: '?view=TOPOLOGY' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.view, 'topology');
});

runTest('parseUrlState safely falls back to projects[0] on unknown project slug', () => {
  const mockWindow = { location: { search: '?project=non-existent-quantum-ai-agent-xyz' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.project.id, projects[0].id);
  assert.strictEqual(res.view, 'workbench');
});

runTest('parseUrlState safely falls back to the recruiter overview on an invalid view without a project', () => {
  const mockWindow = { location: { search: '?view=invalid_3d_render_view' } };
  const res = executeParseUrlState(projects, mockWindow);
  assert.strictEqual(res.view, 'home');
});

runTest('parseUrlState safely handles empty search query or empty project param with the recruiter overview', () => {
  const mockWindow1 = { location: { search: '' } };
  const res1 = executeParseUrlState(projects, mockWindow1);
  assert.strictEqual(res1.project.id, projects[0].id);
  assert.strictEqual(res1.view, 'home');

  const mockWindow2 = { location: { search: '?project=&view=' } };
  const res2 = executeParseUrlState(projects, mockWindow2);
  assert.strictEqual(res2.project.id, projects[0].id);
  assert.strictEqual(res2.view, 'home');
});

runTest('parseUrlState safely handles empty projects list without throwing', () => {
  const mockWindow = { location: { search: '?project=raceos' } };
  const res = executeParseUrlState([], mockWindow);
  assert.deepStrictEqual(res.project, {});
  assert.strictEqual(res.view, 'workbench');
});

runTest('parseUrlState safely handles SSR environment where window is undefined', () => {
  const res = executeParseUrlState(projects, undefined);
  assert.strictEqual(res.project.id, projects[0].id);
  assert.strictEqual(res.view, 'home');
});

// ----------------------------------------------------------------------
// Test Suite 2: Bi-directional replaceState & History Sync (Requirement R3)
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 2: Bi-directional replaceState & History Sync (R3) ---');

runTest('App.tsx registers popstate event listener and cleans up on unmount', () => {
  assert(
    appCode.includes("window.addEventListener('popstate', handlePopState)"),
    'Missing popstate event listener registration'
  );
  assert(
    appCode.includes("window.removeEventListener('popstate', handlePopState)"),
    'Missing popstate cleanup in useEffect return function'
  );
});

// Emulate replaceState synchronization effect from App.tsx
function simulateUrlSyncEffect({ currentView, selectedProject, initialSearch, pathname = '/' }) {
  let currentSearch = initialSearch;
  let replaceStateCalls = [];

  const mockWindow = {
    location: {
      get search() {
        return currentSearch;
      },
      pathname,
      hash: '',
    },
    history: {
      replaceState: (state, title, url) => {
        replaceStateCalls.push({ state, title, url });
        const parsed = new URL(url, 'http://localhost');
        currentSearch = parsed.search;
      },
    },
  };

  // Replicate useEffect lines 75-113 of App.tsx
  const syncEffect = () => {
    const params = new URLSearchParams();

    if (currentView === 'topology') {
      params.set('view', 'topology');
    } else {
      const currentParams = new URLSearchParams(mockWindow.location.search);
      const currentParam = currentParams.get('project');
      const isCurrentMatch =
        currentParam &&
        (currentParam.toLowerCase().trim() === selectedProject.id?.toLowerCase() ||
          currentParam.toLowerCase().trim() === selectedProject.slug?.toLowerCase());

      const projectValue = isCurrentMatch
        ? currentParam
        : selectedProject.slug || selectedProject.id;

      if (projectValue) {
        params.set('project', projectValue);
      }

      const currentTab = currentParams.get('tab');
      if (isCurrentMatch && currentTab) {
        params.set('tab', currentTab);
      }
    }

    const newQuery = params.toString() ? `?${params.toString()}` : '';
    const newUrl = `${mockWindow.location.pathname}${newQuery}${mockWindow.location.hash}`;

    if (mockWindow.location.search !== newQuery) {
      mockWindow.history.replaceState(null, '', newUrl);
    }
  };

  syncEffect();

  return {
    finalSearch: currentSearch,
    calls: replaceStateCalls,
  };
}

runTest('Initial load with ?project=raceos does NOT invoke redundant replaceState', () => {
  const raceos = projects.find((p) => p.id === 'raceos');
  const res = simulateUrlSyncEffect({
    currentView: 'workbench',
    selectedProject: raceos,
    initialSearch: '?project=raceos',
  });
  assert.strictEqual(res.calls.length, 0, 'Expected 0 replaceState calls on matching initial query');
  assert.strictEqual(res.finalSearch, '?project=raceos');
});

runTest('Switching view from workbench to topology updates query to ?view=topology without page reload', () => {
  const raceos = projects.find((p) => p.id === 'raceos');
  const res = simulateUrlSyncEffect({
    currentView: 'topology',
    selectedProject: raceos,
    initialSearch: '?project=raceos',
  });
  assert.strictEqual(res.calls.length, 1);
  assert.strictEqual(res.calls[0].url, '/?view=topology');
  assert.strictEqual(res.finalSearch, '?view=topology');
});

runTest('Switching view from topology to workbench restores ?project=<slug>', () => {
  const gymnos = projects.find((p) => p.id === 'gymnos');
  const res = simulateUrlSyncEffect({
    currentView: 'workbench',
    selectedProject: gymnos,
    initialSearch: '?view=topology',
  });
  assert.strictEqual(res.calls.length, 1);
  assert.strictEqual(res.calls[0].url, `/?project=${gymnos.slug || gymnos.id}`);
  assert.strictEqual(res.finalSearch, `?project=${gymnos.slug || gymnos.id}`);
});

runTest('Switching selected project updates URL query with new project slug', () => {
  const raceos = projects.find((p) => p.id === 'raceos');
  const collegeChatbot = projects.find((p) => p.id === 'college-chatbot');
  const res = simulateUrlSyncEffect({
    currentView: 'workbench',
    selectedProject: collegeChatbot,
    initialSearch: `?project=${raceos.slug}`,
  });
  assert.strictEqual(res.calls.length, 1);
  assert.strictEqual(res.calls[0].url, `/?project=${collegeChatbot.slug || collegeChatbot.id}`);
});

runTest('Preserves &tab parameter when current project remains active', () => {
  const raceos = projects.find((p) => p.id === 'raceos');
  const res = simulateUrlSyncEffect({
    currentView: 'workbench',
    selectedProject: raceos,
    initialSearch: '?project=raceos&tab=gallery',
  });
  // Query already matches, should avoid redundant call and preserve tab
  assert.strictEqual(res.calls.length, 0);
  assert.strictEqual(res.finalSearch, '?project=raceos&tab=gallery');
});

runTest('Bi-directional popstate updates view and selectedProject on Back/Forward navigation', () => {
  const raceos = projects.find((p) => p.id === 'raceos');
  const gymnos = projects.find((p) => p.id === 'gymnos');

  let currentView = 'workbench';
  let selectedProject = raceos;

  const mockWindow = {
    location: { search: `?project=${gymnos.slug}` },
  };

  const handlePopState = () => {
    const parsed = executeParseUrlState(projects, mockWindow);
    currentView = parsed.view;
    selectedProject = parsed.project;
  };

  handlePopState();
  assert.strictEqual(selectedProject.id, 'gymnos');
  assert.strictEqual(currentView, 'workbench');

  // Navigate back to topology
  mockWindow.location.search = '?view=topology';
  handlePopState();
  assert.strictEqual(currentView, 'topology');
});

// ----------------------------------------------------------------------
// Test Suite 3: Stage 16:9 Aspect Framing & Radial Ambient Glow (R4)
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 3: Stage 16:9 Aspect Framing & Radial Ambient Glow (R4) ---');

runTest('<ProjectStage /> contains a width-responsive 16:9 aspect wrapper', () => {
  assert(
    stageCode.includes('aspect-video w-full flex items-center justify-center'),
    'Missing width-responsive 16:9 aspect ratio wrapper'
  );
});

runTest('<ProjectStage /> contains dual-layer studio ambient radial glow behind preview screenshot', () => {
  assert(
    stageCode.includes('radial-gradient(ellipse_at_center,rgba(6,182,212,0.18)_0%,rgba(16,185,129,0.06)_40%,transparent_70%)'),
    'Missing primary cyan/emerald radial gradient ambient glow'
  );
  assert(
    stageCode.includes('blur-3xl opacity-80'),
    'Missing primary glow blur-3xl opacity-80 styling'
  );
  assert(
    stageCode.includes('blur-3xl opacity-25 transform scale-105 pointer-events-none bg-cover bg-center'),
    'Missing screenshot reflection backdrop glow styling'
  );
});

runTest('Race-OS defaults to screenshots tab in ProjectStage to eliminate auth wall friction', () => {
  assert(
    stageCode.includes("if (project.id === 'raceos' && hasScreenshots) return 'screenshots';"),
    'Missing Race-OS specific screenshot default tab bypass'
  );
});

runTest('ProjectStage getDefaultTab parses ?tab= URL search parameter with aliasing', () => {
  assert(
    stageCode.includes("params.get('tab')"),
    'ProjectStage does not read ?tab parameter from URL'
  );
  assert(
    stageCode.includes("'screenshots', 'gallery', 'shots', 'screen'"),
    'Missing tab parameter aliasing for screenshot gallery'
  );
  assert(
    stageCode.includes("'live', 'app', 'interactive'"),
    'Missing tab parameter aliasing for live tab'
  );
});

runTest('ProjectStage renders screenshot caption, frame index, and resolution telemetry', () => {
  assert(
    stageCode.includes('Frame {activeScreenshotIdx + 1} / {project.media.screenshots.length}'),
    'Missing frame counter'
  );
  assert(
    stageCode.includes('Resolution: {currentScreenshot?.width}x{currentScreenshot?.height}'),
    'Missing screenshot resolution display'
  );
});

// ----------------------------------------------------------------------
// Test Suite 4: Preview Image Click Lightbox Toggle & Modal Behavior (R4)
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 4: Lightbox Modal Direct Toggle & Dismissal Behavior (R4) ---');

runTest('Preview screenshot image toggles lightbox on click via setLightboxOpen(prev => !prev)', () => {
  assert(
    stageCode.includes('onClick={() => setLightboxOpen((prev) => !prev)}'),
    'Missing direct click toggle setLightboxOpen((prev) => !prev) on preview image'
  );
  assert(
    stageCode.includes('title="Click to toggle full-screen lightbox"'),
    'Missing descriptive title on preview image'
  );
});

runTest('ProjectStage includes dedicated Maximize button that toggles lightbox', () => {
  assert(
    stageCode.includes('setLightboxOpen((prev) => !prev)') &&
    stageCode.includes('title="Toggle Full-Screen Lightbox View"'),
    'Missing dedicated Maximize lightbox toggle button'
  );
});

runTest('Clicking lightbox modal backdrop or full-size image dismisses lightbox', () => {
  assert(
    stageCode.includes('onClick={() => setLightboxOpen(false)}'),
    'Missing backdrop/modal image dismiss handler'
  );
  assert(
    stageCode.includes('title="Click image to close lightbox"'),
    'Missing image click close handler in lightbox modal'
  );
});

runTest('Lightbox navigation buttons use e.stopPropagation() so clicking them does not dismiss modal', () => {
  assert(
    stageCode.includes('onClick={(e) => e.stopPropagation()}') &&
    stageCode.includes('onClick={(e) => {\n                e.stopPropagation();'),
    'Missing stopPropagation on lightbox navigation controls'
  );
});

runTest('Pressing Escape key closes lightbox modal', () => {
  assert(
    stageCode.includes("e.key === 'Escape' && lightboxOpen") &&
    stageCode.includes('setLightboxOpen(false);'),
    'Missing ESC key handler for lightbox dismissal'
  );
});

// ----------------------------------------------------------------------
// Test Suite 5: Responsive Layout on < 1024px Viewports (R4)
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 5: Responsive Layout & Mobile Drawers (< 1024px) (R4) ---');

runTest('Left DomainTreeSidebar is wrapped in slide-over drawer with fixed positioning on < lg', () => {
  assert(
    appCode.includes('fixed inset-y-0 left-0 z-50 transition-transform duration-300 ease-in-out'),
    'Missing fixed slide-over positioning on left sidebar'
  );
  assert(
    appCode.includes("${mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}"),
    'Missing mobile slide-in/slide-out translation classes for left sidebar'
  );
});

runTest('Right ArchitectureInspector is wrapped in slide-over drawer with fixed positioning on < lg', () => {
  assert(
    appCode.includes('fixed inset-y-0 right-0 z-50 transition-transform duration-300 ease-in-out'),
    'Missing fixed slide-over positioning on right inspector'
  );
  assert(
    appCode.includes("${mobileInspectorOpen ? 'translate-x-0' : 'translate-x-full lg:translate-x-0'}"),
    'Missing mobile slide-in/slide-out translation classes for right inspector'
  );
});

runTest('Dark blurred backdrop overlay exists for mobile (< lg) and dismisses both drawers when tapped', () => {
  assert(
    appCode.includes('fixed inset-0 bg-black/75 backdrop-blur-sm z-40 lg:hidden'),
    'Missing dark blurred backdrop overlay with lg:hidden'
  );
  assert(
    appCode.includes('setMobileSidebarOpen(false);\n            setMobileInspectorOpen(false);'),
    'Missing backdrop click handler to close both drawers'
  );
});

runTest('Stage container expands to full width on mobile/tablet without a nested vertical scroll pane', () => {
  assert(
    appCode.includes('flex-1 w-full min-w-0 flex flex-col relative'),
    'Missing stage full width expansion classes in App.tsx'
  );
  assert(
    stageCode.includes('w-full min-w-0 max-w-full overflow-x-hidden bg-obsidian'),
    'Missing horizontally constrained full-width stage in ProjectStage.tsx'
  );
});

runTest('TopTelemetryBar provides mobile drawer trigger buttons with lg:hidden', () => {
  assert(
    topBarCode.includes('lg:hidden') &&
    topBarCode.includes('onOpenMobileSidebar') &&
    topBarCode.includes('onOpenMobileInspector'),
    'Missing mobile header trigger buttons in TopTelemetryBar'
  );
  assert(
    topBarCode.includes('Projects') && topBarCode.includes('Specs'),
    'Missing Projects and Specs button labels in TopTelemetryBar'
  );
});

runTest('ProjectStage avoids duplicate mobile drawer triggers because the persistent top bar owns them', () => {
  assert(
    !stageCode.includes('onOpenMobileSidebar') &&
    !stageCode.includes('onOpenMobileInspector'),
    'ProjectStage should not duplicate the persistent mobile drawer controls'
  );
});

runTest('Selecting any project automatically closes the mobile left drawer', () => {
  assert(
    appCode.includes('setMobileSidebarOpen(false); // auto-close mobile left drawer on selection'),
    'Missing auto-close of mobile sidebar upon project selection'
  );
});

runTest('Both sidebars render mobile close (X) buttons (lg:hidden) and bounded responsive widths', () => {
  assert(
    domainTreeCode.includes('onCloseMobile') && domainTreeCode.includes('lg:hidden'),
    'DomainTreeSidebar missing mobile close button'
  );
  assert(
    domainTreeCode.includes('w-80 sm:w-96 max-w-[85vw] lg:w-80'),
    'DomainTreeSidebar missing responsive drawer max-width bounding'
  );
  assert(
    archInspectorCode.includes('onCloseMobile') && archInspectorCode.includes('lg:hidden'),
    'ArchitectureInspector missing mobile close button'
  );
  assert(
    archInspectorCode.includes('w-80 sm:w-96 max-w-[85vw] lg:w-96'),
    'ArchitectureInspector missing responsive drawer max-width bounding'
  );
});

runTest('Opening left drawer closes right drawer and vice versa (mutual exclusivity)', () => {
  assert(
    appCode.includes('setMobileSidebarOpen(true);\n          setMobileInspectorOpen(false);'),
    'Opening left drawer in TopTelemetryBar should close inspector'
  );
  assert(
    appCode.includes('setMobileInspectorOpen(true);\n          setMobileSidebarOpen(false);'),
    'Opening right drawer in TopTelemetryBar should close sidebar'
  );
});

// ----------------------------------------------------------------------
// Test Suite 6: Code Reference GitHub Linking Integrity Check
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 6: Code Reference GitHub Linking Integrity Check ---');

runTest('ProjectStage getCodeRefUrl routes notebooks and directories to repo root', () => {
  assert(
    stageCode.includes("const isNotebook = cleanRef.toLowerCase().endsWith('.ipynb');") &&
    stageCode.includes("const isDirectory = cleanRef.endsWith('/') || !lastSegment.includes('.');"),
    'Missing notebook and directory routing logic in ProjectStage getCodeRefUrl'
  );
});

// ----------------------------------------------------------------------
// Summary
// ----------------------------------------------------------------------
console.log('\n================================================================');
console.log(`SUMMARY: ${totalTests} tests run, ${passedTests} passed, ${failedTests} failed.`);
console.log('================================================================');

if (failedTests > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
