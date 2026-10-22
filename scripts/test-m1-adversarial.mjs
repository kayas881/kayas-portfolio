import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// Replicate getCodeRefUrl from src/components/ProjectStage.tsx lines 90-114
function getCodeRefUrl(repoUrl, codeRef, secondaryRepoUrl) {
  if (!codeRef || !codeRef.trim()) return repoUrl;
  let targetRepo = repoUrl.trim().replace(/\.git$/, '').replace(/\/+$/, '');
  const cleanRef = codeRef.trim().replace(/^\/+/, '');

  if (cleanRef.startsWith('http://') || cleanRef.startsWith('https://')) {
    return cleanRef;
  }

  // Route to secondary repository if primary points to a landing page repo
  if (secondaryRepoUrl && targetRepo.toLowerCase().includes('landing-page')) {
    targetRepo = secondaryRepoUrl.trim().replace(/\.git$/, '').replace(/\/+$/, '');
  }

  // If directory (no extension or trailing slash) or Jupyter notebook, open repo root
  const lastSegment = cleanRef.split('/').pop() || '';
  const isNotebook = cleanRef.toLowerCase().endsWith('.ipynb');
  const isDirectory = cleanRef.endsWith('/') || !lastSegment.includes('.');

  if (isDirectory || isNotebook) {
    return targetRepo;
  }

  return `${targetRepo}/blob/main/${cleanRef}`;
}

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
console.log('EMPIRICAL ADVERSARIAL STRESS TEST: MILESTONE 1 (REQUIREMENT R2)');
console.log('================================================================\n');

// ----------------------------------------------------------------------
// Test Suite 1: College Chatbot Supabase Elimination
// ----------------------------------------------------------------------
console.log('--- Test Suite 1: College Chatbot Supabase Elimination ---');

const collegeChatbotJsonPath = path.join(rootDir, 'college chatbot', 'project.json');
const generatedJsonPath = path.join(rootDir, 'src', 'data', 'projects.generated.json');

const rawCollegeChatbot = fs.readFileSync(collegeChatbotJsonPath, 'utf8');
const collegeChatbotObj = JSON.parse(rawCollegeChatbot);

const rawGeneratedJson = fs.readFileSync(generatedJsonPath, 'utf8');
const generatedProjects = JSON.parse(rawGeneratedJson);
const generatedCollegeChatbot = generatedProjects.find(p => p.id === 'college-chatbot');

runTest('college chatbot/project.json contains strictly 0 occurrences of "Supabase" (case-insensitive)', () => {
  const matches = (rawCollegeChatbot.match(/supabase/gi) || []).length;
  assert.strictEqual(matches, 0, `Found ${matches} occurrences of 'supabase' in college chatbot/project.json`);
});

runTest('projects.generated.json entry for college-chatbot contains strictly 0 occurrences of "Supabase" (case-insensitive)', () => {
  assert(generatedCollegeChatbot, 'college-chatbot not found in projects.generated.json');
  const ccString = JSON.stringify(generatedCollegeChatbot);
  const matches = (ccString.match(/supabase/gi) || []).length;
  assert.strictEqual(matches, 0, `Found ${matches} occurrences of 'supabase' in generated college-chatbot`);
});

runTest('techStack.backend in college chatbot includes "Stateless Client History Tuples"', () => {
  assert(collegeChatbotObj.techStack?.backend?.includes('Stateless Client History Tuples'),
    'Expected techStack.backend to contain "Stateless Client History Tuples"');
});

runTest('Phase 03 architecture highlight mechanism specifies stateless client context with zero database overhead', () => {
  const hl = collegeChatbotObj.architectureHighlights?.find(h =>
    h.title?.includes('Conversational Anaphora') || h.codeReference === 'utils/makechain.ts'
  );
  assert(hl, 'Highlight for Conversational Anaphora Resolution Window not found');
  assert(hl.mechanism.includes('statelessly'), 'Highlight mechanism missing "statelessly"');
  assert(hl.mechanism.includes('ChatPromptTemplate'), 'Highlight mechanism missing "ChatPromptTemplate"');
  assert(hl.mechanism.includes('zero database overhead'), 'Highlight mechanism missing "zero database overhead"');
});

runTest('Other projects (e.g. gymnos) that legitimately require Supabase still preserve it', () => {
  const gymnos = generatedProjects.find(p => p.id === 'gymnos');
  assert(gymnos, 'gymnos not found in generated projects');
  assert(JSON.stringify(gymnos).toLowerCase().includes('supabase'), 'gymnos should contain supabase');
});

// ----------------------------------------------------------------------
// Test Suite 2: WanGP Typo Correction & Code References
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 2: WanGP Typo Correction & Code References ---');

const wangpJsonPath = path.join(rootDir, 'Wangp-new-kaggle', 'project.json');
const rawWangp = fs.readFileSync(wangpJsonPath, 'utf8');
const wangpObj = JSON.parse(rawWangp);
const generatedWangp = generatedProjects.find(p => p.id === 'wangp-kaggle');

runTest('Wangp-new-kaggle/project.json contains strictly 0 occurrences of "wangpp.ipynb" (case-insensitive)', () => {
  const matches = (rawWangp.match(/wangpp\.ipynb/gi) || []).length;
  assert.strictEqual(matches, 0, `Found ${matches} occurrences of 'wangpp.ipynb' in Wangp-new-kaggle/project.json`);
});

runTest('All architectureHighlights in Wangp-new-kaggle/project.json have codeReference === "wangp.ipynb"', () => {
  assert(wangpObj.architectureHighlights && wangpObj.architectureHighlights.length === 3, 'Expected 3 highlights');
  wangpObj.architectureHighlights.forEach((h, idx) => {
    assert.strictEqual(h.codeReference, 'wangp.ipynb', `Highlight ${idx} codeReference is "${h.codeReference}", expected "wangp.ipynb"`);
  });
});

runTest('All architectureHighlights for wangp-kaggle in projects.generated.json have codeReference === "wangp.ipynb"', () => {
  assert(generatedWangp, 'wangp-kaggle not found in projects.generated.json');
  assert(generatedWangp.architectureHighlights && generatedWangp.architectureHighlights.length === 3, 'Expected 3 highlights');
  generatedWangp.architectureHighlights.forEach((h, idx) => {
    assert.strictEqual(h.codeReference, 'wangp.ipynb', `Generated Highlight ${idx} codeReference is "${h.codeReference}"`);
  });
});

runTest('No file in src/ or project definitions contains the typo "wangpp.ipynb"', () => {
  const checkFiles = [
    generatedJsonPath,
    path.join(rootDir, 'src', 'components', 'ProjectStage.tsx'),
    path.join(rootDir, 'src', 'components', 'SystemTopology.tsx')
  ];
  for (const f of checkFiles) {
    if (fs.existsSync(f)) {
      const content = fs.readFileSync(f, 'utf8');
      assert(!content.includes('wangpp.ipynb'), `Found 'wangpp.ipynb' in ${f}`);
    }
  }
});

// ----------------------------------------------------------------------
// Test Suite 3: Global Code Reference GitHub Linking Across All 7 Projects
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 3: Global Code Reference GitHub Linking across All 7 Projects ---');

runTest('Generated project database contains exactly 7 projects', () => {
  assert.strictEqual(generatedProjects.length, 7, `Expected 7 projects, found ${generatedProjects.length}`);
});

let totalBadgesTested = 0;

runTest('Every codeReference badge across all 7 projects resolves to a valid GitHub URL', () => {
  for (const proj of generatedProjects) {
    assert(proj.repoUrl, `Project ${proj.id} missing repoUrl`);
    assert(proj.repoUrl.startsWith('https://github.com/'), `Project ${proj.id} repoUrl must be GitHub URL: ${proj.repoUrl}`);

    for (const hl of proj.architectureHighlights || []) {
      if (!hl.codeReference) continue;
      totalBadgesTested++;

      const url = getCodeRefUrl(proj.repoUrl, hl.codeReference, proj.secondaryRepoUrl);

      // Validate URL syntax
      let parsedUrl;
      try {
        parsedUrl = new URL(url);
      } catch (err) {
        throw new Error(`Invalid URL "${url}" for project ${proj.id}, ref: "${hl.codeReference}"`);
      }

      assert.strictEqual(parsedUrl.protocol, 'https:', `Expected https protocol for ${url}`);
      assert(parsedUrl.hostname === 'github.com', `Expected github.com host for ${url}`);

      // Must not contain undefined, null, NaN
      assert(!url.includes('undefined'), `URL contains 'undefined': ${url}`);
      assert(!url.includes('null'), `URL contains 'null': ${url}`);
      assert(!url.includes('NaN'), `URL contains 'NaN': ${url}`);

      // Must not have double slashes (except after https:)
      const pathPart = url.replace(/^https?:\/\//, '');
      assert(!pathPart.includes('//'), `URL path contains double slashes: ${url}`);

      // If notebook or directory, must route to repo root (not /blob/main/)
      if (hl.codeReference.endsWith('.ipynb') || !hl.codeReference.includes('.')) {
        assert(!url.includes('/blob/main/'), `Notebook or directory "${hl.codeReference}" should route to repo root, got: ${url}`);
      } else {
        // Normal file should route to blob/main/
        assert(url.includes('/blob/main/'), `Standard file "${hl.codeReference}" should route to blob/main, got: ${url}`);
      }
    }
  }
  console.log(`    (Verified ${totalBadgesTested} architecture highlight code reference badges across 7 projects)`);
});

runTest('Gymnos code references link to mobile repo (gym-app) and not landing page', () => {
  const gymnos = generatedProjects.find(p => p.id === 'gymnos');
  assert(gymnos, 'gymnos not found');
  for (const hl of gymnos.architectureHighlights || []) {
    const url = getCodeRefUrl(gymnos.repoUrl, hl.codeReference, gymnos.secondaryRepoUrl);
    assert(url.includes('github.com/kayas881/gym-app'), `Expected gym-app repository in URL, got: ${url}`);
  }
});

// ----------------------------------------------------------------------
// Test Suite 4: Adversarial Stress-Testing of getCodeRefUrl
// ----------------------------------------------------------------------
console.log('\n--- Test Suite 4: Adversarial Edge Cases for getCodeRefUrl ---');

const repoA = 'https://github.com/user/test-repo';
const landingRepo = 'https://github.com/user/my-landing-page';
const mobileRepo = 'https://github.com/user/my-mobile-app';

runTest('Handles trailing slash on repoUrl: https://github.com/user/test-repo/', () => {
  const url = getCodeRefUrl(`${repoA}/`, 'src/index.ts');
  assert.strictEqual(url, `${repoA}/blob/main/src/index.ts`);
});

runTest('Handles multiple trailing slashes on repoUrl: https://github.com/user/test-repo///', () => {
  const url = getCodeRefUrl(`${repoA}///`, 'src/index.ts');
  assert.strictEqual(url, `${repoA}/blob/main/src/index.ts`);
});

runTest('Strips .git suffix from repoUrl: https://github.com/user/test-repo.git', () => {
  const url = getCodeRefUrl(`${repoA}.git`, 'src/index.ts');
  assert.strictEqual(url, `${repoA}/blob/main/src/index.ts`);
});

runTest('Handles leading slash in codeReference: /src/index.ts', () => {
  const url = getCodeRefUrl(repoA, '/src/index.ts');
  assert.strictEqual(url, `${repoA}/blob/main/src/index.ts`);
});

runTest('Handles multiple leading slashes in codeReference: ///src/index.ts', () => {
  const url = getCodeRefUrl(repoA, '///src/index.ts');
  assert.strictEqual(url, `${repoA}/blob/main/src/index.ts`);
});

runTest('Routes Jupyter notebook (.ipynb) to repo root', () => {
  const url = getCodeRefUrl(repoA, 'notebooks/experiment.ipynb');
  assert.strictEqual(url, repoA);
});

runTest('Routes case-variant Jupyter notebook (.IPYNB) to repo root', () => {
  const url = getCodeRefUrl(repoA, 'model.IPYNB');
  assert.strictEqual(url, repoA);
});

runTest('Routes directory with trailing slash (src/components/) to repo root', () => {
  const url = getCodeRefUrl(repoA, 'src/components/');
  assert.strictEqual(url, repoA);
});

runTest('Routes directory without trailing slash or extension (src/components) to repo root', () => {
  const url = getCodeRefUrl(repoA, 'src/components');
  assert.strictEqual(url, repoA);
});

runTest('Preserves absolute external HTTP/HTTPS codeReference URLs as-is', () => {
  const extUrl = 'https://github.com/external/repo/blob/main/file.ts';
  const url = getCodeRefUrl(repoA, extUrl);
  assert.strictEqual(url, extUrl);
});

runTest('Falls back cleanly when codeReference is undefined or empty', () => {
  assert.strictEqual(getCodeRefUrl(repoA, undefined), repoA);
  assert.strictEqual(getCodeRefUrl(repoA, ''), repoA);
  assert.strictEqual(getCodeRefUrl(repoA, '   '), repoA);
  assert.strictEqual(getCodeRefUrl(repoA, null), repoA);
});

runTest('Reroutes landing-page repoUrl to secondaryRepoUrl when secondary is provided', () => {
  const url = getCodeRefUrl(landingRepo, 'app/main.tsx', mobileRepo);
  assert.strictEqual(url, `${mobileRepo}/blob/main/app/main.tsx`);
});

runTest('Reroutes landing-page notebook to secondaryRepoUrl root', () => {
  const url = getCodeRefUrl(landingRepo, 'test.ipynb', mobileRepo);
  assert.strictEqual(url, mobileRepo);
});

runTest('Falls back to landingRepo if secondaryRepoUrl is null or undefined', () => {
  const url = getCodeRefUrl(landingRepo, 'app/main.tsx', null);
  assert.strictEqual(url, `${landingRepo}/blob/main/app/main.tsx`);
});

runTest('Handles code reference with whitespace padding: "  utils/date.ts  "', () => {
  const url = getCodeRefUrl(repoA, '  utils/date.ts  ');
  assert.strictEqual(url, `${repoA}/blob/main/utils/date.ts`);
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
