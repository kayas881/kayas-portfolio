/**
 * A listening demo, as written by scripts/prepare-listening-demo.py and passed
 * through scripts/compile-projects.mjs, which checks each recording against
 * its published hash and adds `src`.
 */
export interface DemoTranscript {
  recognizer: string;
  text: string;
  /** The study's own classification of the answer in this transcript. */
  outcome: string;
  value: number | null;
  /** Noisy clips only: the noise level this recognizer was given, in dB relative to the answer. */
  snrDb?: number;
  /** Noisy clips only: false when the recognizer heard the same speech at another noise level. */
  heardThisFile?: boolean;
}

export interface DemoClip {
  id: string;
  label: string;
  file: string;
  src: string;
  sha256: string;
  seconds: number;
  /** Where the spoken answer starts and ends, in seconds. */
  answerStart: number;
  answerEnd: number;
  /** The words before the answer, in order. */
  spoken: string[];
  answer: string;
  /** The answer the words before it lead to, or null where there is none. */
  implied: number | null;
  /** Shown before listening. Never gives the spoken answer away. */
  note: string;
  /** Shown with the answer once the visitor has listened or asked to see it. */
  after: string;
  snrDb?: number | null;
  /** Loudness outline: the peak of each equal slice of the recording, 0 to 100. */
  outline: number[];
  transcripts: DemoTranscript[];
}

export interface ListeningDemoData {
  revision: string;
  audioDataset: string;
  transcriptDataset: string;
  voice: string;
  licence: string;
  /** Clips whose audio is identical from the start of the answer to the end. */
  identicalAnswer: string[];
  clips: DemoClip[];
}
