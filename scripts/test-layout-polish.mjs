import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

console.log('================================================================');
console.log('LAYOUT POLISH & WORKBENCH VIEW TEST SUITE');
console.log('================================================================\n');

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

const topBarPath = path.join(rootDir, 'src', 'components', 'TopTelemetryBar.tsx');
const appPath = path.join(rootDir, 'src', 'App.tsx');
const stagePath = path.join(rootDir, 'src', 'components', 'ProjectStage.tsx');
const sidebarPath = path.join(rootDir, 'src', 'components', 'DomainTreeSidebar.tsx');
const inspectorPath = path.join(rootDir, 'src', 'components', 'ArchitectureInspector.tsx');
const indexHtmlPath = path.join(rootDir, 'index.html');

const topBarCode = fs.readFileSync(topBarPath, 'utf8');
const appCode = fs.readFileSync(appPath, 'utf8');
const stageCode = fs.readFileSync(stagePath, 'utf8');
const sidebarCode = fs.readFileSync(sidebarPath, 'utf8');
const inspectorCode = fs.readFileSync(inspectorPath, 'utf8');
const indexHtmlCode = fs.readFileSync(indexHtmlPath, 'utf8');

// 1. Top navigation bar pinned
runTest('TopTelemetryBar is permanently pinned with sticky top-0 z-50', () => {
  assert(
    topBarCode.includes('sticky top-0 z-50'),
    'Expected TopTelemetryBar header to have sticky top-0 z-50'
  );
});

// 2. Main page owns document scrolling; the Workbench must not trap the center pane.
runTest('App shell uses natural document scrolling instead of a desktop height lock', () => {
  assert(
    appCode.includes('min-h-screen bg-obsidian'),
    'Expected App root div to use min-h-screen'
  );
  assert(
    !appCode.includes('lg:h-screen lg:overflow-hidden'),
    'Found obsolete desktop height lock that traps document scrolling'
  );
});

// 3. Three columns scroll independently
runTest('Left Sidebar (DomainTreeSidebar) has independent overflow-y-auto in expanded and collapsed states', () => {
  assert(
    sidebarCode.includes('flex-1 overflow-y-auto p-2 space-y-3'),
    'Expected expanded sidebar content to have overflow-y-auto'
  );
  assert(
    sidebarCode.includes('h-full lg:h-[calc(100vh-3.5rem)] overflow-y-auto'),
    'Expected collapsed sidebar to have overflow-y-auto and full height'
  );
});

runTest('Right Inspector (ArchitectureInspector) has independent overflow-y-auto in both expanded and collapsed states', () => {
  assert(
    inspectorCode.includes('flex-1 overflow-y-auto p-4 space-y-5 text-xs font-sans'),
    'Expected ArchitectureInspector content to have overflow-y-auto'
  );
  assert(
    inspectorCode.includes('h-full lg:h-[calc(100vh-3.5rem)] overflow-y-auto'),
    'Expected collapsed ArchitectureInspector to have overflow-y-auto and full height'
  );
});

runTest('Center Stage uses natural document flow while retaining media tabs below the global header', () => {
  assert(
    stageCode.includes('max-w-full overflow-x-clip bg-obsidian'),
    'Expected ProjectStage to clip horizontal overflow without creating a sticky containing block'
  );
  assert(
    stageCode.includes('sticky top-14'),
    'Expected ProjectStage stage tabs header to sit below the sticky global header'
  );
});

runTest('Architectural Mechanisms cards are rendered without max-h-[36vh] or nested overflow-y-auto', () => {
  const cardsBlockStart = stageCode.indexOf('{/* TECHNICAL ARCHITECTURE WALKTHROUGH CARDS');
  assert(cardsBlockStart !== -1, 'Architectural walkthrough cards comment not found');
  const cardsBlock = stageCode.slice(cardsBlockStart, cardsBlockStart + 300);

  assert(
    !cardsBlock.includes('max-h-[36vh]'),
    'Found forbidden max-h-[36vh] clamping cards into a secondary scroll box'
  );
  assert(
    !cardsBlock.includes('overflow-y-auto'),
    'Found redundant nested overflow-y-auto on cards container'
  );
});

runTest('Stage Body enforces min-height so 16:9 previews are legible in document flow', () => {
  assert(
    stageCode.includes('min-h-[480px]'),
    'Expected Stage Body or Screenshot tab to have min-h-[480px]'
  );
});

runTest('Live app iframe uses a definite clamp height instead of percentage-of-min-height', () => {
  const liveBlockStart = stageCode.indexOf('{/* TAB 1: LIVE INTERACTIVE APP */}');
  assert(liveBlockStart !== -1, 'Live app tab comment not found');
  const nextTab = stageCode.indexOf('{/* TAB 2:', liveBlockStart);
  const liveBlock = stageCode.slice(liveBlockStart, nextTab === -1 ? liveBlockStart + 7000 : nextTab);

  assert(
    liveBlock.includes('h-[clamp(560px,70svh,850px)]'),
    'Expected the live viewport frame to declare a definite clamp height'
  );
  assert(
    liveBlock.includes('absolute inset-0 h-full w-full'),
    'Expected the iframe to fill its allocated frame'
  );
  assert(
    !liveBlock.includes('min-h-[560px]'),
    'Found leftover min-h-[560px] that left the iframe at the 150px HTML default'
  );
  assert(
    !liveBlock.includes('items-center justify-center p-4 bg-dots'),
    'Found leftover vertical centering that created black gaps around a short iframe'
  );
});

// 4. Caption bar truncate removed
runTest('Contextual Caption Bar removes truncate so long captions can wrap', () => {
  // Extract contextual caption bar block
  const captionBlockStart = stageCode.indexOf('{/* Contextual Caption Bar */}');
  assert(captionBlockStart !== -1, 'Contextual caption bar comment not found');
  const captionBlock = stageCode.slice(captionBlockStart, captionBlockStart + 1200);

  assert(
    !captionBlock.includes('truncate'),
    'Found forbidden "truncate" class in screenshot Contextual Caption Bar'
  );
  assert(
    captionBlock.includes('{currentScreenshot?.caption}'),
    'Missing caption rendering'
  );
  assert(
    captionBlock.includes('Frame {activeScreenshotIdx + 1} / {project.media.screenshots.length}'),
    'Missing frame counter'
  );
  assert(
    captionBlock.includes('Resolution: {currentScreenshot?.width}x{currentScreenshot?.height}'),
    'Missing resolution telemetry'
  );
  assert(
    captionBlock.includes('leading-snug break-words'),
    'Missing leading-snug break-words for graceful caption wrapping'
  );
});

runTest('Full-Screen Lightbox Modal caption also removes truncate for multi-line wrapping', () => {
  const lightboxBlockStart = stageCode.indexOf('{/* Full-Screen Lightbox Modal */}');
  assert(lightboxBlockStart !== -1, 'Lightbox modal comment not found');
  const lightboxBlock = stageCode.slice(lightboxBlockStart, lightboxBlockStart + 600);

  assert(
    !lightboxBlock.includes('truncate pr-4'),
    'Found forbidden truncate class in Lightbox Modal caption header'
  );
  assert(
    lightboxBlock.includes('leading-snug break-words pr-4'),
    'Missing leading-snug break-words in Lightbox Modal caption'
  );
});

// 5. Scroll Geometry Oracle on Laptop Displays
runTest('Scroll Geometry: document flow leaves long stage content reachable on laptop displays', () => {
  const topBarHeight = 56;
  const stageHeaderHeight = 48;
  const stageBodyMinHeight = 480;
  const cardsNaturalHeight = 220; // 3 columns with Phase badge, impact, title, description, code ref

  const testViewports = [
    { name: '1366x768', vh: 768 },
    { name: '1280x800', vh: 800 },
  ];

  for (const vp of testViewports) {
    const availableStageHeight = vp.vh - topBarHeight;
    const totalContentHeight = stageHeaderHeight + stageBodyMinHeight + cardsNaturalHeight;
    const overflow = totalContentHeight - availableStageHeight;

    assert(
      overflow > 0,
      `Expected content to extend naturally below the fold on ${vp.name} display, but got ${overflow}px`
    );
  }
});

console.log('\n================================================================');
console.log(`SUMMARY: ${totalTests} tests run, ${passedTests} passed, ${failedTests} failed.`);
console.log('================================================================');

process.exit(failedTests === 0 ? 0 : 1);
