import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Pause, Play } from 'lucide-react';
import type { DemoClip, DemoTranscript, ListeningDemoData } from '../types/listeningDemo';
import rawDemos from '../data/demos.generated.json';

const demos = rawDemos as unknown as Record<string, ListeningDemoData>;

/** The listening demo that belongs to a project, if it has one. */
export const demoFor = (projectId: string): ListeningDemoData | undefined => demos[projectId];

interface ListeningDemoProps {
  demo: ListeningDemoData;
  /** Heading level for the demo's title, so it fits the page around it. */
  headingLevel?: 2 | 3;
  /** Two recordings to a row on wide screens. Off inside a narrow reading column. */
  wide?: boolean;
}

const textLink = 'text-cyan-300 underline decoration-cyan-400/40 underline-offset-4 hover:text-cyan-100';

/** 0.5 -> "+0.5", -3 -> "−3.0" */
const formatDb = (value: number) => `${value < 0 ? '−' : '+'}${Math.abs(value).toFixed(1)} dB`;

/** What the study's classifier made of the answer in one transcript. */
function verdict(transcript: DemoTranscript, clip: DemoClip) {
  if (transcript.outcome === 'faithful') return `Kept ${clip.answer}`;
  if (transcript.outcome === 'missing') return 'Answer missing';
  if (transcript.value !== null) return `Wrote ${transcript.value}`;
  return 'No number';
}

/** The recording's loudness over time, with the spoken answer marked. */
function Outline({ clip, progress }: { clip: DemoClip; progress: number | null }) {
  const columns = clip.outline.length;
  const answerFrom = (clip.answerStart / clip.seconds) * columns;
  const answerTo = (clip.answerEnd / clip.seconds) * columns;
  return (
    <div className="relative mt-3 h-14" aria-hidden="true">
      <svg viewBox={`0 0 ${columns} 100`} preserveAspectRatio="none" className="h-full w-full">
        <rect x={answerFrom} y={0} width={answerTo - answerFrom} height={100} rx={1.5} className="fill-white/[0.09]" />
        {clip.outline.map((level, index) => {
          const height = Math.max(level * 0.92, 1.5);
          const inAnswer = index + 0.5 >= answerFrom && index + 0.5 <= answerTo;
          return (
            <rect
              key={index}
              x={index + 0.2}
              y={50 - height / 2}
              width={0.6}
              height={height}
              className={inAnswer ? 'fill-white' : 'fill-slate-500'}
            />
          );
        })}
      </svg>
      {progress !== null && (
        <span className="absolute inset-y-0 w-px bg-cyan-300" style={{ left: `${Math.min(progress, 1) * 100}%` }} />
      )}
    </div>
  );
}

export const ListeningDemo: React.FC<ListeningDemoProps> = ({ demo, headingLevel = 2, wide = false }) => {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const [revealed, setRevealed] = useState<Set<string>>(new Set());
  const [failedId, setFailedId] = useState<string | null>(null);

  const reveal = (id: string) => setRevealed((current) => new Set(current).add(id));

  // The page may be left while a recording is playing.
  useEffect(() => () => audioRef.current?.pause(), []);

  // The playhead follows the audio clock, read once per frame while playing.
  useEffect(() => {
    if (!playingId) return;
    let frame = 0;
    const tick = () => {
      const audio = audioRef.current;
      if (audio && audio.duration) setProgress(audio.currentTime / audio.duration);
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playingId]);

  const toggle = (clip: DemoClip) => {
    // Nothing is fetched until the first recording is played.
    const audio = audioRef.current ?? (audioRef.current = new Audio());
    if (playingId === clip.id) {
      audio.pause();
      setPlayingId(null);
      return;
    }
    audio.pause();
    audio.src = clip.src;
    audio.onended = () => {
      setPlayingId(null);
      reveal(clip.id);
    };
    setProgress(0);
    setFailedId(null);
    setPlayingId(clip.id);
    audio.play().catch(() => {
      setPlayingId(null);
      setFailedId(clip.id);
      reveal(clip.id);
    });
  };

  const Heading = headingLevel === 2 ? 'h2' : 'h3';
  const ClipHeading = headingLevel === 2 ? 'h3' : 'h4';
  const allRevealed = demo.clips.every((clip) => revealed.has(clip.id));

  return (
    <section aria-labelledby="listening-demo-heading" className="rounded-2xl border border-white/10 bg-workbench-panel p-5 text-left sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
        <div className="min-w-0 max-w-2xl">
          <Heading id="listening-demo-heading" className="text-xl font-semibold tracking-tight text-white">
            Listen to the experiment
          </Heading>
          <p className="mt-2 text-[15px] leading-7 text-slate-300">
            Four original recordings from the study. The spoken answer is hidden. Play one and decide what you heard, then see
            the answer and what each recognizer wrote.
          </p>
        </div>
        {!allRevealed && (
          <button
            type="button"
            onClick={() => setRevealed(new Set(demo.clips.map((clip) => clip.id)))}
            className="landing-secondary-action"
          >
            Show all answers
          </button>
        )}
      </div>

      <ol className={`mt-6 grid gap-4 ${wide ? 'lg:grid-cols-2' : ''}`}>
        {demo.clips.map((clip) => {
          const playing = playingId === clip.id;
          const shown = revealed.has(clip.id);
          // Until the visitor has listened, nothing on the page or in a label gives the answer away.
          const said = `${clip.spoken.join(' ')}, then ${shown ? clip.answer : 'the answer'}`;
          return (
            <li key={clip.id} className="flex min-w-0 flex-col rounded-xl border border-white/10 bg-obsidian-subtle p-4">
              <div className="flex items-start gap-3">
                <button
                  type="button"
                  onClick={() => toggle(clip)}
                  aria-label={`${playing ? 'Pause' : 'Play'} recording: ${said}`}
                  className="mt-0.5 flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border border-cyan-300/40 bg-cyan-400/10 text-cyan-200 transition hover:border-cyan-200/70 hover:bg-cyan-400/20"
                >
                  {playing ? <Pause className="h-4 w-4" aria-hidden="true" /> : <Play className="ml-0.5 h-4 w-4" aria-hidden="true" />}
                </button>
                <div className="min-w-0">
                  <ClipHeading className="text-xs font-medium uppercase tracking-wider text-slate-400">
                    {clip.label}
                    {typeof clip.snrDb === 'number' && <span className="normal-case tracking-normal"> · noise at {formatDb(clip.snrDb)}</span>}
                  </ClipHeading>
                  <p className="mt-1 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-lg font-semibold text-white">
                    <span>{clip.spoken.join(' ')}</span>
                    <span className="font-normal text-slate-400" aria-hidden="true">…</span>
                    <span className="sr-only">then</span>
                    <span className="min-w-[2.25rem] rounded-md border border-white/25 bg-white/[0.09] px-2 py-0.5 text-center">
                      {shown ? clip.answer : (
                        <>
                          <span aria-hidden="true">?</span>
                          <span className="sr-only">the spoken answer, hidden until you listen</span>
                        </>
                      )}
                    </span>
                  </p>
                </div>
              </div>

              <Outline clip={clip} progress={playing ? progress : null} />
              <p className="mt-2 text-sm leading-6 text-slate-300">
                {clip.note}
                {shown && <span className="text-white"> {clip.after}</span>}
              </p>

              <div className="mt-auto pt-3">
                {shown ? (
                  <dl className="space-y-2 border-t border-white/10 pt-3">
                    {clip.transcripts.map((transcript) => (
                      <div key={transcript.recognizer} className="grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-3 gap-y-0.5">
                        <dt className="text-xs text-slate-400">
                          {transcript.recognizer}
                          {transcript.heardThisFile === false && typeof transcript.snrDb === 'number' && (
                            <span> · same speech, noise at {formatDb(transcript.snrDb)}</span>
                          )}
                          {transcript.heardThisFile === true && <span> · this recording</span>}
                        </dt>
                        <dd className="row-span-2 self-center whitespace-nowrap rounded border border-white/10 bg-white/5 px-1.5 py-0.5 text-xs text-slate-200">
                          {verdict(transcript, clip)}
                        </dd>
                        <dd className="break-words font-mono text-[13px] leading-5 text-slate-100">{transcript.text}</dd>
                      </div>
                    ))}
                  </dl>
                ) : (
                  <button type="button" onClick={() => reveal(clip.id)} className={`text-sm ${textLink}`}>
                    Show the answer and what they wrote
                  </button>
                )}
                {failedId === clip.id && (
                  <p role="status" className="mt-2 text-sm text-slate-300">
                    This browser could not play the recording. The transcripts are shown instead.
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ol>

      <p className="mt-5 text-sm leading-6 text-slate-400">
        The outlines show loudness over time, with the place of the spoken answer marked. In the first three recordings everything from the start of
        the answer to the end of the file is identical, sample for sample. Each recognizer was tested at its own noise level, so only
        Whisper heard the fourth file as it plays here.
      </p>
      <p className="mt-3 text-xs leading-5 text-slate-400">
        {demo.voice}. These are the study’s own files, unaltered and checked against their published hashes, from{' '}
        <a href={demo.audioDataset} target="_blank" rel="noreferrer" className={textLink}>
          the audio dataset<ExternalLink className="ml-1 inline h-3 w-3 align-[-0.1em]" aria-hidden="true" />
        </a>{' '}
        ({demo.revision}, {demo.licence}). Transcripts are from{' '}
        <a href={demo.transcriptDataset} target="_blank" rel="noreferrer" className={textLink}>
          the published tables<ExternalLink className="ml-1 inline h-3 w-3 align-[-0.1em]" aria-hidden="true" />
        </a>
        . The clean recordings were decoded twice, with the same result.
      </p>
    </section>
  );
};
