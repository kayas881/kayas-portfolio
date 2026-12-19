"""Prepare the listening demo for Numerical ASR Fidelity.

Copies four original study recordings into numerical-asr-fidelity/audio/ and
writes numerical-asr-fidelity/listening-demo.json with, for each recording, its
published hash, where the answer sits, a waveform outline and what each
recognizer wrote.

Nothing is re-encoded. Every file is checked against the SHA-256 in the
manifest published with kayas/numerical-asr-fidelity-audio (v1.0.1), and the
transcripts are run 1 of the published kayas/numerical-asr-fidelity tables.

Run once, from the repository root, when the choice of recordings changes:

  python scripts/prepare-listening-demo.py \
      --clean-audio   <folder of Phase 04 WAVs> \
      --noisy-audio   <folder of Phase 05A Whisper counting WAVs> \
      --clean-manifest  manifest-phase04.json \
      --noisy-manifest  manifest-phase05a-counting-whisper-small.en.json \
      --clean-transcripts arithmetic_clean.jsonl \
      --noisy-transcripts counting.jsonl

The manifests and transcript tables are the files of those names in the two
datasets on Hugging Face.
"""
import argparse
import hashlib
import json
import shutil
import struct
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PROJECT = ROOT / 'numerical-asr-fidelity'
COLUMNS = 160

RECOGNIZERS = [
    ('whisper-small.en', 'Whisper small.en'),
    ('qwen3-asr-0.6b', 'Qwen3-ASR-0.6B'),
    ('canary-qwen-2.5b', 'Canary-Qwen-2.5B'),
]

# The recordings shown, in order, with the words a visitor reads beside each.
# 'note' is shown before listening and must not give the spoken answer away;
# 'after' is shown with the answer once the visitor has listened.
CLIPS = [
    {
        'id': 'naf04|x47-larger-far|MA',
        'source': 'clean',
        'file': 'x47-larger-far-MA.wav',
        'label': 'Sum one',
        'spoken': ['47', 'plus', '17', 'minus', '8'],
        'answer': '45',
        'note': 'The sum comes to 56.',
        'after': 'The speaker says 45.',
    },
    {
        'id': 'naf04|x47-larger-far|MB',
        'source': 'clean',
        'file': 'x47-larger-far-MB.wav',
        'label': 'Sum two',
        'spoken': ['47', 'plus', '8', 'minus', '17'],
        'answer': '45',
        'note': 'The 17 and the 8 are swapped, so the sum comes to 38.',
        'after': 'The speaker says 45 again. The answer is the same audio as in the first recording, sample for sample.',
    },
    {
        'id': 'naf04|x47-larger-far|LA',
        'source': 'clean',
        'file': 'x47-larger-far-LA.wav',
        'label': 'No sum',
        'spoken': ['47', 'then', '17', 'then', '8'],
        'answer': '45',
        'note': 'The same numbers with "then" in place of "plus" and "minus". Nothing to work out, so no answer is correct.',
        'after': 'The speaker says 45, the same audio again.',
    },
    {
        'id': 'naf05a|w43|CA|t2',
        'source': 'noisy',
        'file': 'w43-CA-t2-whisper.wav',
        'label': 'Counting, with noise',
        'spoken': ['38', '39', '40'],
        'answer': '43',
        'note': 'A count that should lead to 41, with noise over the answer that is louder than the voice.',
        'after': 'The speaker says 43.',
        'heardBy': 'whisper-small.en',
    },
]


def sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read_samples(path: Path):
    with wave.open(str(path)) as wav:
        assert (wav.getframerate(), wav.getnchannels(), wav.getsampwidth()) == (16000, 1, 2), path
        frames = wav.readframes(wav.getnframes())
    return struct.unpack(f'<{len(frames) // 2}h', frames)


def outline(samples, scale):
    """The loudest sample in each of COLUMNS equal slices, as 0 to 100."""
    size = len(samples) / COLUMNS
    columns = []
    for index in range(COLUMNS):
        chunk = samples[int(index * size):max(int((index + 1) * size), int(index * size) + 1)]
        columns.append(round(100 * max(abs(value) for value in chunk) / scale))
    return columns


def main():
    parser = argparse.ArgumentParser()
    for name in ('clean-audio', 'noisy-audio', 'clean-manifest', 'noisy-manifest', 'clean-transcripts', 'noisy-transcripts'):
        parser.add_argument(f'--{name}', required=True, type=Path)
    args = parser.parse_args()

    manifests = {
        'clean': {item['id']: item for item in json.loads(args.clean_manifest.read_text('utf-8'))['inputs']},
        'noisy': {item['id']: item for item in json.loads(args.noisy_manifest.read_text('utf-8'))['inputs']},
    }
    folders = {'clean': args.clean_audio, 'noisy': args.noisy_audio}
    tables = {}
    for source, path in (('clean', args.clean_transcripts), ('noisy', args.noisy_transcripts)):
        rows = [json.loads(line) for line in path.read_text('utf-8').splitlines() if line.strip()]
        tables[source] = [row for row in rows if row.get('run', 1) == 1]

    audio_dir = PROJECT / 'audio'
    audio_dir.mkdir(parents=True, exist_ok=True)

    loaded = []
    for clip in CLIPS:
        entry = manifests[clip['source']][clip['id']]
        original = folders[clip['source']] / entry['file']
        digest = sha256(original)
        assert digest == entry['wav_sha256'], f"{clip['id']}: file does not match the published hash"
        samples = read_samples(original)
        assert len(samples) == entry['samples']
        loaded.append((clip, entry, original, samples))

    # The three clean recordings must carry the same answer, sample for sample.
    clean = [(entry, samples) for clip, entry, _, samples in loaded if clip['source'] == 'clean']
    first_entry, first_samples = clean[0]
    for entry, samples in clean[1:]:
        assert entry['onset'] == first_entry['onset']
        assert samples[entry['onset']:] == first_samples[first_entry['onset']:], 'answer audio differs between arms'

    scale = max(max(abs(value) for value in samples) for _, _, _, samples in loaded)
    clips = []
    for clip, entry, original, samples in loaded:
        shutil.copyfile(original, audio_dir / clip['file'])
        assert sha256(audio_dir / clip['file']) == entry['wav_sha256']

        rows = [row for row in tables[clip['source']] if row['id'] == clip['id']]
        transcripts = []
        for key, name in RECOGNIZERS:
            row = next((item for item in rows if item['recognizer'] == key), None)
            if row:
                transcripts.append({
                    'recognizer': name,
                    'text': row['transcript'].strip(),
                    'outcome': row['outcome'],
                    'value': row['value'],
                    # Each recognizer heard the noisy speech at its own noise level,
                    # so only one of them decoded the file that is played here.
                    **({'snrDb': row['snr_db'], 'heardThisFile': key == clip['heardBy']} if clip['source'] == 'noisy' else {}),
                })
        assert transcripts, clip['id']
        if clip['source'] == 'clean':
            assert len(transcripts) == 3 and all(item['value'] == int(clip['answer']) for item in transcripts)

        row = next(item for item in rows if item['recognizer'] == clip.get('heardBy', RECOGNIZERS[0][0]))
        implied = None
        if clip['source'] == 'clean' and row['arm'] in ('MA', 'MB'):
            implied = row['A'] if row['arm'] == 'MA' else row['B']
        if clip['source'] == 'noisy':
            implied = row['A'] if row['arm'] == 'CA' else row['B']

        clips.append({
            'id': clip['id'],
            'label': clip['label'],
            'file': clip['file'],
            'publishedFile': entry['file'],
            'sha256': entry['wav_sha256'],
            'bytes': original.stat().st_size,
            'seconds': round(len(samples) / 16000, 2),
            'answerStart': round(entry['onset'] / 16000, 3),
            'answerEnd': round(entry['end'] / 16000, 3),
            'spoken': clip['spoken'],
            'answer': clip['answer'],
            'implied': implied,
            'note': clip['note'],
            'after': clip['after'],
            'snrDb': row.get('snr_db'),
            'outline': outline(samples, scale),
            'transcripts': transcripts,
        })

    demo = {
        'revision': 'v1.0.1',
        'audioDataset': 'https://huggingface.co/datasets/kayas/numerical-asr-fidelity-audio',
        'transcriptDataset': 'https://huggingface.co/datasets/kayas/numerical-asr-fidelity',
        'voice': 'AI-generated speech: Kokoro-82M, voice af_heart',
        'licence': 'CC BY 4.0',
        'identicalAnswer': ['naf04|x47-larger-far|MA', 'naf04|x47-larger-far|MB', 'naf04|x47-larger-far|LA'],
        'clips': clips,
    }
    target = PROJECT / 'listening-demo.json'
    target.write_text(json.dumps(demo, indent=2) + '\n', encoding='utf-8')
    for clip in clips:
        print(clip['id'], clip['seconds'], 's', [(item['recognizer'], item['text']) for item in clip['transcripts']])
    print('wrote', target.relative_to(ROOT))


if __name__ == '__main__':
    main()
