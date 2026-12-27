import React, { useEffect, useRef, useState } from 'react';
import { Project, Screenshot } from '../types/project';
import { MEDIA_LABEL } from '../lib/labels';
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
  ShieldAlert,
} from 'lucide-react';

type MediaTab = 'live' | 'video' | 'screenshots';
type EmbedWidth = 'full' | 'tablet' | 'phone';

const EMBED_WIDTHS: { id: EmbedWidth; label: string; icon: React.ElementType; className: string }[] = [
  { id: 'full', label: 'Full width', icon: Monitor, className: 'w-full' },
  { id: 'tablet', label: 'Tablet width (768px)', icon: Tablet, className: 'w-[768px] max-w-full' },
  { id: 'phone', label: 'Phone width (390px)', icon: Smartphone, className: 'w-[390px] max-w-full' },
];

const TAB_ALIASES: Record<MediaTab, string[]> = {
  screenshots: ['screenshots', 'gallery', 'shots', 'screen'],
  live: ['live', 'app', 'interactive', 'demo-app'],
  video: ['video', 'walkthrough', 'demo'],
};

const arrowButton =
  'absolute top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-obsidian/85 text-white shadow-lg transition hover:border-cyan-300/60 hover:bg-obsidian';

const imageSrc = (shot: Screenshot) => shot.webPath || shot.path;

function youTubeEmbedUrl(url: string) {
  try {
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1]?.split('?')[0];
      return `https://www.youtube.com/embed/${id}?autoplay=0&rel=0`;
    }
    if (url.includes('youtube.com/watch')) {
      const id = new URL(url).searchParams.get('v');
      return `https://www.youtube.com/embed/${id}?autoplay=0&rel=0`;
    }
  } catch {
    // Fall through and use the address as given.
  }
  return url;
}

/** Left and right swipes on a touch screen. Vertical movement is left to scrolling. */
function useSwipe(onPrevious: () => void, onNext: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (event: React.TouchEvent) => {
      const touch = event.touches[0];
      start.current = { x: touch.clientX, y: touch.clientY };
    },
    onTouchEnd: (event: React.TouchEvent) => {
      if (!start.current) return;
      const touch = event.changedTouches[0];
      const dx = touch.clientX - start.current.x;
      const dy = touch.clientY - start.current.y;
      start.current = null;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      if (dx < 0) onNext();
      else onPrevious();
    },
  };
}

const MediaError: React.FC<{ message: string; href?: string | null }> = ({ message, href }) => (
  <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-obsidian/95 p-6 text-center">
    <ShieldAlert className="h-5 w-5 text-amber-300" aria-hidden="true" />
    <p className="max-w-sm text-sm leading-6 text-slate-300">{message}</p>
    {href && (
      <a
        href={href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-sm font-medium text-cyan-300 hover:border-cyan-400/50"
      >
        Open it directly <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    )}
  </div>
);

interface LightboxProps {
  title: string;
  shots: Screenshot[];
  index: number;
  onPrevious: () => void;
  onNext: () => void;
  onClose: () => void;
}

/** Full-window viewer. Arrow keys and swipes change the image; Escape closes it. */
const Lightbox: React.FC<LightboxProps> = ({ title, shots, index, onPrevious, onNext, onClose }) => {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const swipe = useSwipe(onPrevious, onNext);
  const shot = shots[index];
  const many = shots.length > 1;

  useEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    closeRef.current?.focus();
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = overflow;
      opener?.focus?.();
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      else if (event.key === 'ArrowRight' && many) onNext();
      else if (event.key === 'ArrowLeft' && many) onPrevious();
      else if (event.key === 'Tab') {
        // Keep keyboard focus inside the viewer while it is open.
        const buttons = dialogRef.current?.querySelectorAll<HTMLElement>('button, a[href]');
        if (!buttons || buttons.length === 0) return;
        const first = buttons[0];
        const last = buttons[buttons.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [many, onClose, onNext, onPrevious]);

  return (
    <div
      ref={dialogRef}
      role="dialog"
      aria-modal="true"
      aria-label={`${title} screenshots`}
      className="fixed inset-0 z-[60] flex flex-col bg-black/95"
      onClick={onClose}
    >
      <div className="flex items-start justify-between gap-4 px-4 py-3 sm:px-6" onClick={(event) => event.stopPropagation()}>
        <p className="min-w-0 text-sm leading-6 text-slate-200">
          {many && <><span className="mr-1 text-slate-400">{index + 1} of {shots.length}</span>{' '}</>}
          {shot.caption}
        </p>
        <button
          ref={closeRef}
          onClick={onClose}
          className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full border border-white/20 text-white hover:border-cyan-300/60"
          aria-label="Close the viewer"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 pb-4 sm:px-16" {...swipe}>
        <img
          src={imageSrc(shot)}
          alt={shot.caption}
          className="max-h-full max-w-full object-contain"
          onClick={(event) => event.stopPropagation()}
        />
        {many && (
          <>
            <button
              onClick={(event) => {
                event.stopPropagation();
                onPrevious();
              }}
              className={`${arrowButton} left-2 sm:left-4`}
              aria-label="Previous screenshot"
            >
              <ChevronLeft className="h-5 w-5" aria-hidden="true" />
            </button>
            <button
              onClick={(event) => {
                event.stopPropagation();
                onNext();
              }}
              className={`${arrowButton} right-2 sm:right-4`}
              aria-label="Next screenshot"
            >
              <ChevronRight className="h-5 w-5" aria-hidden="true" />
            </button>
          </>
        )}
      </div>
    </div>
  );
};

interface ProjectMediaProps {
  project: Project;
}

/**
 * The live site, video and screenshots for one project. The parent gives this
 * component the project's id as its key, so every project starts from a clean state.
 */
export const ProjectMedia: React.FC<ProjectMediaProps> = ({ project }) => {
  const shots = project.media.screenshots ?? [];
  const videoUrl = project.media.youtubeUrl || project.media.videoWalkthroughUrl || project.media.demoGifUrl || null;
  const hasLive = Boolean(project.liveUrl);
  const hasVideo = Boolean(videoUrl);
  const hasShots = shots.length > 0;
  // Race-OS sits behind a sign-in, so its screenshots are the more useful first view.
  const leadsWithShots = project.id === 'raceos' && hasShots;

  const available: MediaTab[] = [
    ...(hasLive ? ['live' as const] : []),
    ...(hasVideo ? ['video' as const] : []),
    ...(hasShots ? ['screenshots' as const] : []),
  ];
  if (leadsWithShots) available.sort((a, b) => Number(b === 'screenshots') - Number(a === 'screenshots'));

  const initialTab = (): MediaTab => {
    const asked = new URLSearchParams(window.location.search).get('tab')?.toLowerCase();
    const fromUrl = asked && available.find((tab) => TAB_ALIASES[tab].includes(asked));
    if (fromUrl) return fromUrl;
    if (leadsWithShots) return 'screenshots';
    if (project.presentationMode === 'LIVE_EMBED' && hasLive) return 'live';
    if (project.presentationMode === 'VIDEO_DEMO' && hasVideo) return 'video';
    if (project.presentationMode === 'SCREENSHOT_GALLERY' && hasShots) return 'screenshots';
    return available[0];
  };

  const [tab, setTab] = useState<MediaTab>(initialTab);
  const [embedWidth, setEmbedWidth] = useState<EmbedWidth>('full');
  const [embedKey, setEmbedKey] = useState(0);
  const [embedLoading, setEmbedLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [index, setIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const previous = () => {
    setError(null);
    setIndex((current) => (current - 1 + shots.length) % shots.length);
  };
  const next = () => {
    setError(null);
    setIndex((current) => (current + 1) % shots.length);
  };
  const swipe = useSwipe(previous, next);

  if (available.length === 0) return null;

  const selectTab = (nextTab: MediaTab) => {
    setTab(nextTab);
    setError(null);
    const params = new URLSearchParams(window.location.search);
    params.set('project', project.slug || project.id);
    params.set('tab', nextTab);
    window.history.replaceState(null, '', `${window.location.pathname}?${params.toString()}`);
  };

  const tabMeta: Record<MediaTab, { label: string; icon: React.ElementType }> = {
    live: { label: MEDIA_LABEL.LIVE_EMBED, icon: Globe },
    video: { label: MEDIA_LABEL.VIDEO_DEMO, icon: Video },
    screenshots: { label: `${MEDIA_LABEL.SCREENSHOT_GALLERY} (${shots.length})`, icon: ImageIcon },
  };

  const shot = shots[index];
  const many = shots.length > 1;
  const { videoDetails } = project.media;
  const squareVideo = videoDetails?.aspectRatio === '1:1';
  // A hosted video shows a black frame until it starts, so give it a still.
  const poster = videoDetails?.posterWebPath ?? project.media.coverImage?.webPath ?? imageSrc(shots.find((item) => item.isHero) ?? shots[0] ?? ({} as Screenshot));

  return (
    <section aria-label="Media" className="min-w-0">
      {(available.length > 1 || tab === 'live') && (
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          {available.length > 1 ? (
            <div className="flex flex-wrap items-center gap-1.5">
              {available.map((id) => {
                const { label, icon: Icon } = tabMeta[id];
                const active = tab === id;
                return (
                  <button
                    key={id}
                    onClick={() => selectTab(id)}
                    aria-pressed={active}
                    className={`inline-flex min-h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium transition ${
                      active
                        ? 'border-white/20 bg-workbench-card text-white'
                        : 'border-transparent text-slate-400 hover:bg-white/5 hover:text-slate-200'
                    }`}
                  >
                    {id === 'live' && <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />}
                    <Icon className="h-4 w-4" aria-hidden="true" />
                    {label}
                  </button>
                );
              })}
            </div>
          ) : (
            <span />
          )}

          {tab === 'live' && (
            <div className="hidden items-center gap-0.5 rounded-md border border-white/10 bg-obsidian p-0.5 sm:flex">
              {EMBED_WIDTHS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => setEmbedWidth(id)}
                  aria-pressed={embedWidth === id}
                  title={label}
                  aria-label={`Show the live site at ${label.toLowerCase()}`}
                  className={`rounded p-2 ${embedWidth === id ? 'bg-workbench-card text-white' : 'text-slate-400 hover:text-slate-200'}`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Live site, embedded */}
      {tab === 'live' && project.liveUrl && (
        <div className="overflow-hidden rounded-xl border border-white/10 bg-obsidian-deep">
          <div className="flex min-h-10 items-center gap-2 border-b border-white/10 bg-workbench-panel px-3 py-1.5">
            <div className="min-w-0 flex-1 truncate rounded border border-white/10 bg-obsidian px-3 py-1 font-mono text-xs text-slate-300 select-all">
              {project.liveUrl}
            </div>
            <button
              onClick={() => {
                setEmbedLoading(true);
                setError(null);
                setEmbedKey((key) => key + 1);
              }}
              className="rounded p-2 text-slate-400 hover:bg-white/5 hover:text-white"
              title="Reload"
              aria-label="Reload the embedded site"
            >
              <RotateCw className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {leadsWithShots && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 bg-workbench-panel/70 px-3 py-2 text-sm text-slate-300">
              <span>Race-OS needs a sign-in, so the embedded site stops at the login page.</span>
              <button
                onClick={() => selectTab('screenshots')}
                className="text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100"
              >
                See the signed-in screens
              </button>
            </div>
          )}

          {/* The frame needs a definite height: an iframe cannot size itself from a percentage here. */}
          <div className={`overflow-x-auto p-2 sm:p-3 ${embedWidth === 'full' ? '' : 'flex justify-center'}`}>
            <div
              className={`relative h-[clamp(480px,70svh,820px)] overflow-hidden rounded-lg border border-white/15 bg-obsidian ${
                EMBED_WIDTHS.find(({ id }) => id === embedWidth)?.className
              }`}
            >
              {embedLoading && !error && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-obsidian text-sm text-slate-400">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-white/10 border-t-slate-300" />
                  <span>Loading {new URL(project.liveUrl).hostname}…</span>
                </div>
              )}
              <iframe
                key={embedKey}
                src={project.liveUrl}
                title={`${project.title} live site`}
                className="absolute inset-0 h-full w-full border-0 bg-obsidian"
                onLoad={() => setEmbedLoading(false)}
                onError={() => {
                  setEmbedLoading(false);
                  setError('The live site could not be shown here. You can still open it in a new tab.');
                }}
                sandbox="allow-scripts allow-same-origin allow-forms allow-popups"
              />
              {error && <MediaError message={error} href={project.liveUrl} />}
            </div>
          </div>
        </div>
      )}

      {/* Video */}
      {tab === 'video' && videoUrl && (
        // A square video gets a square frame, with its caption beside it on wide screens.
        <div className={squareVideo ? 'lg:grid lg:grid-cols-[minmax(0,36rem)_minmax(0,1fr)] lg:items-end lg:gap-8' : undefined}>
          <div className={`relative w-full overflow-hidden rounded-xl border border-white/10 bg-black ${squareVideo ? 'aspect-square max-w-[36rem]' : 'aspect-video'}`}>
            {error ? (
              <MediaError message={error} href={videoUrl} />
            ) : project.media.youtubeUrl ? (
              <iframe
                src={youTubeEmbedUrl(project.media.youtubeUrl)}
                title={`${project.title} video`}
                className="h-full w-full border-0"
                allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            ) : project.media.videoWalkthroughUrl ? (
              <video
                src={project.media.videoWalkthroughUrl}
                aria-label={`${project.title} video`}
                poster={poster}
                preload="metadata"
                controls
                className="h-full w-full bg-black object-contain"
                onError={() => setError('The video could not be played here.')}
              />
            ) : (
              <img
                src={project.media.demoGifUrl ?? undefined}
                alt={`${project.title} animated demo`}
                className="h-full w-full object-contain"
                loading="lazy"
                onError={() => setError('The animated demo could not be loaded.')}
              />
            )}
          </div>
          <div className="mt-2 text-sm text-slate-400">
            {videoDetails?.caption && <p className="mb-3 mt-3 max-w-[36rem] leading-6 text-slate-300">{videoDetails.caption}</p>}
            <a
              href={videoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100"
            >
              Open the video on its own <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      )}

      {/* Screenshots. Arrow keys work while focus is anywhere inside this group. */}
      {tab === 'screenshots' && shot && (
        <div
          role="group"
          aria-roledescription="carousel"
          aria-label={`${project.title} screenshots`}
          tabIndex={many ? 0 : undefined}
          className="rounded-xl"
          onKeyDown={(event) => {
            if (!many) return;
            if (event.key === 'ArrowRight') {
              event.preventDefault();
              next();
            } else if (event.key === 'ArrowLeft') {
              event.preventDefault();
              previous();
            }
          }}
        >
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-obsidian-deep" {...swipe}>
            {error ? (
              <MediaError message={error} href={imageSrc(shot)} />
            ) : (
              // A small capture is shown at its own size, not stretched until it blurs.
              <div className="flex h-full w-full items-center justify-center">
                <img
                  src={imageSrc(shot)}
                  alt={shot.caption}
                  width={shot.width}
                  height={shot.height}
                  style={shot.width ? { maxWidth: `min(100%, ${shot.width}px)` } : undefined}
                  className="h-auto max-h-full w-auto max-w-full cursor-zoom-in object-contain"
                  onClick={() => setLightboxOpen(true)}
                  onError={() => setError('This screenshot could not be loaded.')}
                />
              </div>
            )}

            {many && (
              <>
                <button onClick={previous} className={`${arrowButton} left-2 sm:left-3`} aria-label="Previous screenshot">
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </button>
                <button onClick={next} className={`${arrowButton} right-2 sm:right-3`} aria-label="Next screenshot">
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </button>
              </>
            )}

            <button
              onClick={() => setLightboxOpen(true)}
              className="absolute right-2 top-2 flex h-9 w-9 items-center justify-center rounded-md border border-white/20 bg-obsidian/85 text-slate-200 shadow-lg transition hover:border-cyan-300/60 hover:text-white sm:right-3 sm:top-3"
              aria-label="Enlarge this screenshot"
              title="Enlarge"
            >
              <Maximize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          <p className="mt-3 text-sm leading-6 text-slate-300" aria-live="polite">
            {many && <><span className="mr-1 text-slate-400">{index + 1} of {shots.length}</span>{' '}</>}
            {shot.caption}
          </p>

          {many && (
            <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
              {shots.map((item, itemIndex) => (
                <button
                  key={imageSrc(item)}
                  onClick={() => {
                    setError(null);
                    setIndex(itemIndex);
                  }}
                  aria-label={`Screenshot ${itemIndex + 1}: ${item.caption}`}
                  aria-current={itemIndex === index ? 'true' : undefined}
                  className={`relative aspect-video h-14 flex-shrink-0 overflow-hidden rounded-md border transition ${
                    itemIndex === index
                      ? 'border-cyan-300 ring-1 ring-cyan-300'
                      : 'border-white/10 opacity-60 hover:border-white/30 hover:opacity-100'
                  }`}
                >
                  <img src={imageSrc(item)} alt="" className="h-full w-full object-cover" loading="lazy" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {lightboxOpen && shot && (
        <Lightbox
          title={project.title}
          shots={shots}
          index={index}
          onPrevious={previous}
          onNext={next}
          onClose={() => setLightboxOpen(false)}
        />
      )}
    </section>
  );
};
