/**
 * Technologies the Stack map may show. One is listed only while at least two
 * projects match it, so the map never shows a technology with a single line.
 *
 * `match` is tested against each entry of a project's stack and against its
 * main language. Keep the patterns narrow: "React" must not match
 * "React Router DOM", and "Express" must not match "Express Rate Limit".
 *
 * Left out on purpose: small libraries that happen to repeat (icons,
 * animation), and names that mean different things in different projects.
 */
export interface SharedTechnology {
  id: string;
  name: string;
  /** Names the group this technology falls in when the map splits into groups. */
  cluster: string;
  match: RegExp;
}

export const sharedTechnologies: SharedTechnology[] = [
  { id: 'react', name: 'React', cluster: 'Web', match: /^React( \d[\d.]*)?$|^React Native$/i },
  { id: 'javascript', name: 'JavaScript', cluster: 'Web', match: /^JavaScript$/i },
  { id: 'typescript', name: 'TypeScript', cluster: 'Web', match: /^TypeScript( \d[\d.]*)?$/i },
  { id: 'tailwind', name: 'Tailwind CSS', cluster: 'Web', match: /^Tailwind CSS/i },
  { id: 'node', name: 'Node.js', cluster: 'Web', match: /^Node\.js( \d[\d.]*)?$/i },
  { id: 'express', name: 'Express', cluster: 'Web', match: /^Express \d/i },
  { id: 'vercel', name: 'Vercel', cluster: 'Web', match: /\bVercel\b/i },
  { id: 'supabase', name: 'Supabase', cluster: 'Web', match: /^Supabase\b/i },
  { id: 'postgres', name: 'PostgreSQL', cluster: 'Web', match: /^PostgreSQL|^PLpgSQL/i },
  { id: 'python', name: 'Python', cluster: 'Python and models', match: /^Python( \d[\d.]*)?$/i },
  { id: 'pytorch', name: 'PyTorch', cluster: 'Python and models', match: /^PyTorch/i },
  // Qwen Image (in WanGP) is an image model and is not counted here.
  { id: 'qwen', name: 'Qwen language models', cluster: 'Python and models', match: /^Qwen(?! Image)/i },
  // Faster-Whisper in the assistant, Whisper small.en in the second study.
  { id: 'whisper', name: 'Whisper', cluster: 'Python and models', match: /\bWhisper\b/i },
  { id: 'sherpa-onnx', name: 'sherpa-onnx', cluster: 'Python and models', match: /^sherpa-onnx$/i },
  { id: 'kaggle', name: 'Kaggle', cluster: 'Python and models', match: /^Kaggle\b/i },
];
