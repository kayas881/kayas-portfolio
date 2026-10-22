import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';

const EDGE_PATH = 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';
const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

const browserExe = fs.existsSync(EDGE_PATH) ? EDGE_PATH : CHROME_PATH;

const outputDir = path.resolve('screenshots');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const views = [
  {
    name: '01-workbench-raceos-screenshots.png',
    url: 'http://localhost:5173/?project=raceos&tab=screenshots',
    description: 'Race-OS: Screenshot & Blueprint Inspector (Primary Financial Dashboard)'
  },
  {
    name: '02-workbench-raceos-live.png',
    url: 'http://localhost:5173/?project=raceos&tab=live',
    description: 'Race-OS: Live Interactive App Embed'
  },
  {
    name: '03-workbench-st-xaviers-chatbot-video.png',
    url: 'http://localhost:5173/?project=st-xaviers-chatbot&tab=video',
    description: "St. Xavier's Chatbot: Video Walkthrough & Architecture Highlights"
  },
  {
    name: '04-workbench-st-xaviers-chatbot-blueprint.png',
    url: 'http://localhost:5173/?project=st-xaviers-chatbot&tab=blueprint',
    description: "St. Xavier's Chatbot: Architecture Blueprint"
  },
  {
    name: '05-workbench-dental-lab-video.png',
    url: 'http://localhost:5173/?project=dental-lab-management-system&tab=video',
    description: 'Dental Lab Management System: Video Demo & Architecture'
  },
  {
    name: '06-workbench-dental-lab-screenshots.png',
    url: 'http://localhost:5173/?project=dental-lab-management-system&tab=screenshots',
    description: 'Dental Lab Management System: Screenshot Gallery'
  },
  {
    name: '07-workbench-gymnos-live.png',
    url: 'http://localhost:5173/?project=gymnos&tab=live',
    description: 'Gymnos: Live Interactive App Viewport'
  },
  {
    name: '08-workbench-gymnos-screenshots.png',
    url: 'http://localhost:5173/?project=gymnos&tab=screenshots',
    description: 'Gymnos: Mobile Screens Gallery'
  },
  {
    name: '09-workbench-kayas-ai-assistant-blueprint.png',
    url: 'http://localhost:5173/?project=kayas-ai-assistant&tab=blueprint',
    description: 'Kayas AI Assistant: Autonomous Perception Blueprint'
  },
  {
    name: '10-workbench-saral-watch-telemetry.png',
    url: 'http://localhost:5173/?project=saral-watch&tab=screenshots',
    description: 'Saral Watch: High-Density Telemetry Dashboard & Latency Curves'
  },
  {
    name: '11-workbench-wangp-gpu-orchestrator.png',
    url: 'http://localhost:5173/?project=wangp-new-kaggle&tab=screenshots',
    description: 'WanGP Kaggle GPU Orchestrator: Multi-GPU Cluster Screens'
  },
  {
    name: '12-system-topology-graph.png',
    url: 'http://localhost:5173/?view=topology',
    description: 'System Topology: Deterministic 3-Tier Bézier Connection Graph'
  }
];

console.log(`Starting automated capture of ${views.length} pages/views using headless browser...`);
console.log(`Browser: ${browserExe}`);
console.log(`Output Directory: ${outputDir}\n`);

const tempUserDir = path.join(os.tmpdir(), 'browser_screenshot_profile_' + Date.now());

for (const [index, item] of views.entries()) {
  const filePath = path.join(outputDir, item.name);
  console.log(`[${index + 1}/${views.length}] Capturing: ${item.name}`);
  console.log(`      URL: ${item.url}`);
  
  const cmd = `"${browserExe}" --headless=new --disable-gpu --user-data-dir="${tempUserDir}" --window-size=1920,1080 --virtual-time-budget=3000 --screenshot="${filePath}" "${item.url}"`;
  
  try {
    execSync(cmd, { stdio: 'pipe' });
    if (fs.existsSync(filePath)) {
      const stats = fs.statSync(filePath);
      console.log(`      ✓ Saved (${(stats.size / 1024).toFixed(1)} KB): ${item.description}\n`);
    } else {
      console.log(`      ✗ Failed to write file: ${item.name}\n`);
    }
  } catch (err) {
    console.error(`      ✗ Error capturing ${item.name}:`, err.message);
  }
}

// Clean up temp user data dir
try {
  fs.rmSync(tempUserDir, { recursive: true, force: true });
} catch (e) {
  // ignore
}

console.log(`All done! Screenshots saved in: ${outputDir}`);
