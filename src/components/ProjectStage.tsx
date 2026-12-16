import React, { useState, useEffect } from 'react';
import { Project, Screenshot } from '../types/project';
import { MEDIA_LABEL, NEUTRAL_BADGE } from '../lib/labels';
import { 
  Globe, 
  Video, 
  Image as ImageIcon, 
  ExternalLink, 
  RotateCw, 
  Monitor, 
  Tablet, 
  Smartphone, 
  Maximize2, 
  ChevronLeft, 
  ChevronRight, 
  X, 
  FileCode,
  ShieldAlert,
  GitBranch
} from 'lucide-react';

interface ProjectStageProps {
  project: Project;
  onSelectLinkedProject?: (projectKey: string) => void;
}

const PROJECT_LINK_PATTERN = /\[\[([a-z0-9-]+)\|([^\]]+)\]\]/g;

function renderLinkedCopy(text: string, onSelectLinkedProject?: (projectKey: string) => void) {
  const nodes: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  const pattern = new RegExp(PROJECT_LINK_PATTERN.source, 'g');

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    const projectKey = match[1];
    const label = match[2];
    nodes.push(
      <a
        key={`${projectKey}-${match.index}`}
        href={`/?project=${projectKey}`}
        className="text-cyan-300 underline decoration-cyan-500/40 underline-offset-2 hover:text-cyan-200"
        onClick={(event) => {
          if (!onSelectLinkedProject) return;
          event.preventDefault();
          onSelectLinkedProject(projectKey);
        }}
      >
        {label}
      </a>
    );
    lastIndex = match.index + match[0].length;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

type StageTab = 'live' | 'video' | 'screenshots';
type ViewportSize = 'desktop' | 'tablet' | 'mobile';

export const ProjectStage: React.FC<ProjectStageProps> = ({ project, onSelectLinkedProject }) => {
  // Determine available tabs
  const hasLive = Boolean(project.liveUrl);
  const hasVideo = Boolean(
    project.media.youtubeUrl ||
    project.media.videoWalkthroughUrl ||
    project.media.demoGifUrl
  );
  const hasScreenshots = (project.media.screenshots?.length || 0) > 0;

  // Set default active tab based on URL param, presentationMode & special project rules
  const getDefaultTab = (): StageTab => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const tabParam = params.get('tab')?.toLowerCase();
      if (tabParam) {
        if (['screenshots', 'gallery', 'shots', 'screen'].includes(tabParam) && hasScreenshots) return 'screenshots';
        if (['live', 'app', 'interactive', 'demo-app'].includes(tabParam) && hasLive) return 'live';
        if (['video', 'walkthrough', 'demo'].includes(tabParam) && hasVideo) return 'video';
      }
    }

    // Race-OS sits behind a sign-in, so its screenshots are the more useful first view.
    if (project.id === 'raceos' && hasScreenshots) return 'screenshots';
    if (project.presentationMode === 'LIVE_EMBED' && hasLive) return 'live';
    if (project.presentationMode === 'VIDEO_DEMO' && hasVideo) return 'video';
    if (project.presentationMode === 'SCREENSHOT_GALLERY' && hasScreenshots) return 'screenshots';
    if (hasLive) return 'live';
    if (hasVideo) return 'video';
    return 'screenshots';
  };

  const [activeTab, setActiveTab] = useState<StageTab>(getDefaultTab());
  const [viewportSize, setViewportSize] = useState<ViewportSize>('desktop');
  const [iframeKey, setIframeKey] = useState<number>(0);
  const [iframeLoading, setIframeLoading] = useState<boolean>(true);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [activeScreenshotIdx, setActiveScreenshotIdx] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);

  // Sync tab when project changes
  useEffect(() => {
    setActiveTab(getDefaultTab());
    setActiveScreenshotIdx(0);
    setIframeLoading(true);
    setMediaError(null);
    setIframeKey((prev) => prev + 1);
  }, [project.id]);

  useEffect(() => {
    setMediaError(null);
  }, [activeTab, activeScreenshotIdx]);

  // Keyboard navigation for screenshots and lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && lightboxOpen) {
        setLightboxOpen(false);
        return;
      }
      if (activeTab === 'screenshots' && hasScreenshots) {
        if (e.key === 'ArrowRight') {
          setActiveScreenshotIdx((prev) => (prev + 1) % project.media.screenshots.length);
        } else if (e.key === 'ArrowLeft') {
          setActiveScreenshotIdx((prev) => (prev - 1 + project.media.screenshots.length) % project.media.screenshots.length);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTab, hasScreenshots, project.media.screenshots?.length, lightboxOpen]);

  const hasMedia = hasLive || hasVideo || hasScreenshots;
  const isContribution = project.kind === 'contribution';

  // Tabs use the site-wide media vocabulary. Race-OS leads with screenshots (see above).
  const tabs: { id: StageTab; label: string; icon: React.ElementType }[] = [
    ...(hasLive ? [{ id: 'live' as const, label: MEDIA_LABEL.LIVE_EMBED, icon: Globe }] : []),
    ...(hasVideo ? [{ id: 'video' as const, label: MEDIA_LABEL.VIDEO_DEMO, icon: Video }] : []),
    ...(hasScreenshots
      ? [{ id: 'screenshots' as const, label: `${MEDIA_LABEL.SCREENSHOT_GALLERY} (${project.media.screenshots.length})`, icon: ImageIcon }]
      : []),
  ];
  if (project.id === 'raceos') tabs.sort((a, b) => Number(b.id === 'screenshots') - Number(a.id === 'screenshots'));

  const currentScreenshot: Screenshot | undefined = project.media.screenshots?.[activeScreenshotIdx];

  // A hosted video shows a black frame until it starts. Use the project's
  // cover image or lead screenshot as the still.
  const heroScreenshot = project.media.screenshots?.find((shot) => shot.isHero) ?? project.media.screenshots?.[0];
  const videoPoster = project.media.coverImage?.webPath ?? heroScreenshot?.webPath;

  const selectTab = (tab: StageTab) => {
    setActiveTab(tab);
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      params.set('project', project.slug || project.id);
      params.set('tab', tab);
      window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}${window.location.hash}`);
    }
  };

  // Helper for GitHub source code URLs
  const getCodeRefUrl = (repoUrl: string, codeRef?: string, secondaryRepoUrl?: string | null) => {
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
  };

  // Helper for YouTube Embed URLs
  const getYouTubeEmbedUrl = (url?: string | null) => {
    if (!url) return '';
    try {
      if (url.includes('youtu.be/')) {
        const id = url.split('youtu.be/')[1]?.split('?')[0];
        return `https://www.youtube.com/embed/${id}?autoplay=0&rel=0`;
      }
      if (url.includes('youtube.com/watch')) {
        const urlObj = new URL(url);
        const id = urlObj.searchParams.get('v');
        return `https://www.youtube.com/embed/${id}?autoplay=0&rel=0`;
      }
    } catch (e) {
      // return as-is
    }
    return url;
  };

  const renderMediaError = (message: string, href?: string | null) => (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-obsidian/95 p-6 text-center">
      <ShieldAlert className="h-5 w-5 text-amber-300" />
      <p className="max-w-sm text-sm leading-6 text-slate-300">{message}</p>
      {href && <a href={href} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-xs font-medium text-cyan-300 hover:border-cyan-400/50">Open media directly <ExternalLink className="h-3.5 w-3.5" /></a>}
    </div>
  );

  return (
    <section className="w-full min-w-0 max-w-full overflow-x-clip bg-obsidian">
      {/* Media tabs, and width toggles for the embedded live site */}
      {hasMedia && (
      <div className="min-h-12 bg-workbench-panel border-hairline-b px-3 py-2 flex items-center justify-between gap-2 z-10 flex-shrink-0 sticky top-[var(--header-h,3.5rem)]">
        <div className="flex min-w-0 items-center space-x-1 overflow-x-auto sm:space-x-2">
          {tabs.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => selectTab(id)}
              aria-pressed={activeTab === id}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-all ${
                activeTab === id
                  ? 'bg-workbench-card text-white border border-white/15'
                  : 'border border-transparent text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              {id === 'live' && <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />}
              <Icon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Right side: Live viewport size toggles AND Mobile Drawer Trigger Buttons */}
        <div className="flex items-center space-x-2">
          {activeTab === 'live' && (
            <div className="hidden sm:flex items-center space-x-1 bg-obsidian/70 border border-white/10 p-0.5 rounded-md">
              <button
                onClick={() => setViewportSize('desktop')}
                className={`p-1.5 rounded ${
                  viewportSize === 'desktop' ? 'bg-workbench-card text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Full width"
                aria-label="Show live site at full width"
              >
                <Monitor className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewportSize('tablet')}
                className={`p-1.5 rounded ${
                  viewportSize === 'tablet' ? 'bg-workbench-card text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Tablet width (768px)"
                aria-label="Show live site at tablet width"
              >
                <Tablet className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewportSize('mobile')}
                className={`p-1.5 rounded ${
                  viewportSize === 'mobile' ? 'bg-workbench-card text-white' : 'text-slate-400 hover:text-slate-200'
                }`}
                title="Phone width (390px)"
                aria-label="Show live site at phone width"
              >
                <Smartphone className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
      </div>
      )}

      {/* Project summary */}
      <div className="border-hairline-b bg-workbench-panel/50 px-4 py-4 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
            <div className="max-w-3xl">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px] uppercase tracking-wider text-slate-300">
                <span>{project.category}</span><span className="text-slate-600">·</span><span className="text-slate-400">{project.status.replace(/-/g, ' ')}</span><span className="text-slate-600">·</span><span className="text-slate-400">{project.year}</span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-white sm:text-2xl">{project.title}</h1>
              <p className="mt-2 text-sm leading-6 text-slate-300">{renderLinkedCopy(project.problem || project.tagline, onSelectLinkedProject)}</p>
              {project.contribution && <p className="mt-2 text-sm leading-6 text-slate-400"><span className="font-medium text-slate-200">{isContribution ? 'What I did:' : 'Implementation:'}</span> {project.contribution}</p>}
            </div>
            <div className="flex flex-wrap gap-2 xl:max-w-sm xl:justify-end">
              <a href={project.repoUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-white/10 bg-obsidian px-3 text-xs font-medium text-slate-200 hover:border-cyan-400/40"><GitBranch className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />{isContribution ? 'Upstream repository' : 'Source repository'}</a>
              {project.artifacts?.map(({ label, url }) => (
                <a key={url} href={url} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 px-1 text-xs font-medium text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100">
                  {label} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" />
                </a>
              ))}
              {project.liveUrl && <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-emerald-400/20 bg-emerald-400/10 px-3 text-xs font-medium text-emerald-200 hover:border-emerald-400/50">Open live site <ExternalLink className="h-3.5 w-3.5" /></a>}
            </div>
          </div>
          {(project.limitations?.length || project.evidenceNote) && (
            <details className="mt-4 rounded-lg border border-white/10 bg-obsidian/60 px-3 py-2 text-xs text-slate-400">
              <summary className="cursor-pointer font-medium text-slate-300">Evidence, trade-offs, and limitations</summary>
              {project.evidenceNote && <p className="mt-2 leading-5 whitespace-pre-line">{project.evidenceNote}</p>}
              {project.limitations?.length ? <ul className="mt-2 list-disc space-y-1 pl-4">{project.limitations.map((item) => <li key={item}>{item}</li>)}</ul> : null}
            </details>
          )}
        </div>
      </div>

      {/* Media */}
      {hasMedia && (
      <div className="min-h-[480px] relative flex flex-col bg-obsidian-deep">
        {/* Live site, embedded */}
        {activeTab === 'live' && project.liveUrl && (
          <div className="flex min-w-0 flex-col relative">
            {/* Address and reload. The "Open live site" button is in the summary above. */}
            <div className="min-h-9 bg-workbench-panel/90 border-hairline-b px-3 py-1 flex items-center gap-2 text-xs text-slate-400 flex-shrink-0">
              <div className="min-w-0 flex-1 max-w-xl bg-obsidian px-3 py-1 rounded border border-white/10 font-mono text-slate-300 truncate text-[11px] select-all">
                {project.liveUrl}
              </div>
              <button
                onClick={() => {
                  setIframeLoading(true);
                  setMediaError(null);
                  setIframeKey((k) => k + 1);
                }}
                className="p-1 rounded hover:bg-white/5 text-slate-400 hover:text-white"
                title="Reload"
                aria-label="Reload the embedded site"
              >
                <RotateCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Race-OS stops at its sign-in page, so point to the screenshots instead. */}
            {project.id === 'raceos' && hasScreenshots && (
              <div className="border-hairline-b bg-workbench-panel/80 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                <span>Race-OS needs a sign-in, so the embedded site stops at the login page.</span>
                <button
                  onClick={() => selectTab('screenshots')}
                  className="text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100"
                >
                  See the signed-in screens
                </button>
              </div>
            )}

            {/*
              The iframe must receive a definite height. Percentage height (h-full)
              cannot resolve against min-height-only ancestors, so the browser keeps
              the HTML iframe default of 150px and the dotted canvas looks empty.
            */}
            <div
              className={`w-full max-w-full overflow-x-auto bg-dots p-3 sm:p-4 ${
                viewportSize === 'desktop' ? '' : 'flex justify-center'
              }`}
            >
              <div
                className={`relative h-[clamp(560px,70svh,850px)] transition-all duration-300 bg-obsidian border border-white/15 rounded-lg shadow-panel overflow-hidden ${
                  viewportSize === 'desktop'
                    ? 'w-full'
                    : viewportSize === 'tablet'
                    ? 'w-[768px] max-w-full'
                    : 'w-[390px] max-w-full'
                }`}
              >
                {iframeLoading && !mediaError && (
                  <div className="absolute inset-0 bg-obsidian flex flex-col items-center justify-center z-10 text-xs text-slate-400 space-y-2">
                    <div className="w-6 h-6 border-2 border-white/10 border-t-slate-300 rounded-full animate-spin" />
                    <span>Loading {new URL(project.liveUrl).hostname}…</span>
                  </div>
                )}
                <iframe
                  key={iframeKey}
                  src={project.liveUrl}
                  title={`${project.title} live site`}
                  className="absolute inset-0 h-full w-full border-0 bg-obsidian"
                  onLoad={() => setIframeLoading(false)}
                  onError={() => {
                    setIframeLoading(false);
                    setMediaError('This live embed could not be loaded here. You can still open the project in a new tab.');
                  }}
                  sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
                />
                {mediaError && renderMediaError(mediaError, project.liveUrl)}
              </div>
            </div>
          </div>
        )}

        {/* Video */}
        {activeTab === 'video' && hasVideo && (
          <div className="flex-1 flex flex-col p-4">
            <div className="max-w-5xl mx-auto w-full flex flex-col space-y-4">
              {/* Media Player Box */}
              <div className="aspect-video w-full bg-obsidian border border-white/15 rounded-lg overflow-hidden shadow-panel relative">
                {mediaError ? renderMediaError(mediaError, project.media.youtubeUrl || project.media.videoWalkthroughUrl || project.media.demoGifUrl) : project.media.youtubeUrl ? (
                  <iframe
                    src={getYouTubeEmbedUrl(project.media.youtubeUrl)}
                    title={`${project.title} video`}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    onError={() => setMediaError('This walkthrough could not be loaded in the embedded player.')}
                  />
                ) : project.media.videoWalkthroughUrl ? (
                  <video
                    src={project.media.videoWalkthroughUrl}
                    poster={videoPoster}
                    preload="metadata"
                    controls
                    autoPlay={false}
                    className="w-full h-full object-contain bg-black"
                    onError={() => setMediaError('This walkthrough video is unavailable in the embedded player.')}
                  />
                ) : project.media.demoGifUrl ? (
                  <div className="w-full h-full flex items-center justify-center bg-black">
                    <img
                      src={project.media.demoGifUrl}
                      alt={`${project.title} animated demo`}
                      className="max-h-full max-w-full object-contain"
                      loading="lazy"
                      onError={() => setMediaError('This animated walkthrough preview is unavailable.')}
                    />
                  </div>
                ) : null}
              </div>

              {project.id !== 'dental-system-management' && (
                <div className="bg-workbench-panel border-hairline rounded-lg p-4">
                  <h3 className="text-sm font-semibold text-white tracking-tight">About this video</h3>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    {project.description}
                  </p>
                  <a
                    href={project.media.youtubeUrl || project.media.videoWalkthroughUrl || project.media.demoGifUrl || project.repoUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-100"
                  >
                    Open the video on its own <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Screenshots */}
        {activeTab === 'screenshots' && hasScreenshots && (
          <div className="p-3 sm:p-4">
            {/* Top Stage Image Display: 16:9 Aspect Ratio Frame with Radial Ambient Glow */}
            <div className="w-full flex items-center justify-center relative overflow-hidden rounded-lg bg-obsidian-deep/80 border border-white/10 p-2 sm:p-4">
              {/* Subtle Radial Ambient Glow behind preview image */}
              <div className="absolute inset-0 pointer-events-none flex items-center justify-center overflow-hidden">
                {/* Primary radial gradient glow with cyan/emerald tones */}
                <div className="w-[110%] h-[110%] max-w-4xl max-h-96 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(6,182,212,0.18)_0%,rgba(16,185,129,0.06)_40%,transparent_70%)] blur-3xl opacity-80 transition-all duration-500" />
                {/* Screen reflection backdrop glow */}
                {currentScreenshot && (
                  <div
                    className="absolute inset-6 blur-3xl opacity-25 transform scale-105 pointer-events-none bg-cover bg-center transition-all duration-500"
                    style={{ backgroundImage: `url(${currentScreenshot.webPath || currentScreenshot.path})` }}
                  />
                )}
              </div>

              {/* 16:9 Aspect Ratio Wrapper: Eliminates excessive black letterboxing */}
              <div className="relative w-full max-w-6xl flex items-center justify-center">
                <div className="relative aspect-video w-full flex items-center justify-center rounded-lg border border-white/20 bg-obsidian/95 shadow-2xl overflow-hidden group select-none">
                  {currentScreenshot && (
                    mediaError ? renderMediaError(mediaError, currentScreenshot.webPath || currentScreenshot.path) : <img
                        src={currentScreenshot.webPath || currentScreenshot.path}
                        alt={currentScreenshot.caption}
                        className="w-full h-full object-contain cursor-zoom-in transition-transform duration-300 hover:scale-[1.01]"
                        onClick={() => setLightboxOpen((prev) => !prev)}
                        onError={() => setMediaError('This screenshot could not be loaded. You can try opening the original image directly.')}
                        title="Click to enlarge"
                      />
                  )}

                  {/* Nav arrows overlay */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveScreenshotIdx(
                        (prev) => (prev - 1 + project.media.screenshots.length) % project.media.screenshots.length
                      );
                    }}
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/80 border border-white/15 text-white opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity hover:bg-white/20 shadow-lg"
                    title="Previous screenshot (left arrow)"
                    aria-label="Previous screenshot"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>

                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveScreenshotIdx((prev) => (prev + 1) % project.media.screenshots.length);
                    }}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-obsidian/80 border border-white/15 text-white opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity hover:bg-white/20 shadow-lg"
                    title="Next screenshot (right arrow)"
                    aria-label="Next screenshot"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>

                  {/* Lightbox toggle button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setLightboxOpen((prev) => !prev);
                    }}
                    className="absolute top-3 right-3 p-1.5 rounded-md bg-obsidian/80 border border-white/15 text-slate-300 hover:text-white opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity shadow-lg"
                    title="Enlarge"
                    aria-label="Enlarge screenshot"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Caption */}
            <div className="mt-2.5 bg-workbench-panel border-hairline p-2.5 rounded-lg flex items-center justify-between text-xs flex-shrink-0 gap-3">
              <div className="flex items-start gap-2 pr-2 sm:pr-4 min-w-0 flex-1">
                <span className={`px-2 py-0.5 rounded border text-[10px] font-mono flex-shrink-0 whitespace-nowrap mt-0.5 ${NEUTRAL_BADGE}`}>
                  {activeScreenshotIdx + 1} / {project.media.screenshots.length}
                </span>
                <span className="text-slate-200 leading-snug break-words">{currentScreenshot?.caption}</span>
              </div>
              <a className="flex-shrink-0 text-cyan-300 underline underline-offset-4" href={currentScreenshot?.webPath || currentScreenshot?.path} target="_blank" rel="noreferrer">Full size</a>
            </div>

            {/* Thumbnails */}
            <div className="mt-2 h-16 overflow-x-auto flex items-center space-x-2 pb-1 flex-shrink-0">
              {project.media.screenshots.map((sc, i) => (
                <button
                  key={i}
                  onClick={() => setActiveScreenshotIdx(i)}
                  className={`h-14 aspect-video rounded-md overflow-hidden border flex-shrink-0 relative transition-all ${
                    activeScreenshotIdx === i
                      ? 'border-accent-cyan ring-1 ring-accent-cyan'
                      : 'border-white/10 opacity-60 hover:opacity-100 hover:border-white/30'
                  }`}
                  title={sc.caption}
                >
                  <img
                    src={sc.webPath || sc.path}
                    alt={sc.caption}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
      )}

      {/* Implementation highlights. Omitted when a project lists none. */}
      {project.architectureHighlights.length > 0 && (
      <div className="border-hairline-t bg-workbench-panel/95 p-3.5 flex-shrink-0 z-10 select-text">
        <h2 className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
          {isContribution ? 'The bug, the cause and the fix' : project.artifacts?.length ? 'Methods and findings' : 'How it works'}
        </h2>

        <div className={project.artifacts?.length ? 'mx-auto grid max-w-3xl gap-3' : 'grid grid-cols-1 md:grid-cols-3 gap-3'}>
          {project.architectureHighlights.map((hl, i) => (
            <div
              key={i}
              className="p-3 rounded-lg bg-obsidian border border-white/10 flex flex-col justify-between hover:border-white/20 transition-all space-y-2.5"
            >
              {project.artifacts?.length ? (
                <div className="space-y-2 p-1 text-sm leading-6 text-slate-300">
                  <h3 className="text-base font-semibold text-white">{hl.title}</h3>
                  <p>{hl.mechanism}</p>
                  <p className="border-l-2 border-cyan-400/40 pl-3 text-slate-200">{hl.impact}</p>
                </div>
              ) : (
                <div className="space-y-1.5">
                  <h3 className="text-xs font-semibold text-white tracking-tight leading-snug">
                    {hl.title}
                  </h3>

                  <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
                    {hl.mechanism}
                  </p>

                  <p className="border-l-2 border-white/15 pl-2 text-[11px] leading-relaxed text-slate-200">
                    {hl.impact}
                  </p>
                </div>
              )}

              {hl.codeReference && (
                <div className="pt-2 border-t border-white/5">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wide mb-1">
                    In the code
                  </div>
                  <a
                    href={getCodeRefUrl(project.repoUrl, hl.codeReference, project.secondaryRepoUrl)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-black/60 border border-white/10 hover:border-accent-cyan/60 hover:bg-accent-cyan/10 text-accent-cyan text-[11px] font-mono transition-all group max-w-full"
                    title={`View ${hl.codeReference} on GitHub`}
                  >
                    <FileCode className="w-3.5 h-3.5 text-accent-cyan group-hover:scale-110 transition-transform flex-shrink-0" />
                    <span className="font-semibold break-all">{hl.codeReference}</span>
                    <ExternalLink className="w-2.5 h-2.5 opacity-60 group-hover:opacity-100 flex-shrink-0" />
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      )}

      {/* Full-Screen Lightbox Modal */}
      {lightboxOpen && currentScreenshot && (
        <div
          className="fixed inset-0 z-50 bg-black/95 flex flex-col justify-between p-4 backdrop-blur-md cursor-zoom-out select-none"
          onClick={() => setLightboxOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`${project.title} screenshot viewer`}
        >
          <div className="flex items-center justify-between text-xs font-mono text-slate-400 px-4">
            <span className="leading-snug break-words pr-4">{currentScreenshot.caption}</span>
            <button
              onClick={() => setLightboxOpen(false)}
              className="p-2 rounded hover:bg-white/10 text-white transition-all flex-shrink-0"
              title="Close (Esc)"
              aria-label="Close screenshot viewer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            className="flex-1 flex items-center justify-center p-4 min-h-0"
            onClick={() => setLightboxOpen(false)}
          >
            <img
              src={currentScreenshot.webPath || currentScreenshot.path}
              alt={currentScreenshot.caption}
              className="max-h-full max-w-full object-contain cursor-zoom-out shadow-2xl rounded-sm"
              onClick={() => setLightboxOpen(false)}
              title="Click to close"
            />
          </div>

          <div
            className="flex items-center justify-center gap-4 text-xs font-mono text-slate-400 pb-2"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveScreenshotIdx(
                  (prev) => (prev - 1 + project.media.screenshots.length) % project.media.screenshots.length
                );
              }}
              className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white flex items-center gap-1"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <span>
              {activeScreenshotIdx + 1} / {project.media.screenshots.length}
            </span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setActiveScreenshotIdx((prev) => (prev + 1) % project.media.screenshots.length);
              }}
              className="px-3 py-1 rounded bg-white/10 hover:bg-white/20 text-white flex items-center gap-1"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </section>
  );
};
