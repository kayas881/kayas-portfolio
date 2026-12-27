---
title: Why I closed the CPI design after two weeks
summary: I tested whether a voice assistant could verify a spoken arithmetic mistake in time to say something. The work produced a replay method, three datasets and a clear timing result. The design did not pass the test I had set for it. These are the results, the decision to stop and what is still useful.
slug: cpi-research
---

## The question

I wanted to understand how a voice assistant can make a decision while it is still listening: speak now, or wait for more. Waiting for the whole sentence can be too late to help. Speaking at the first number that looks wrong can interrupt someone who is quoting another person, or who is about to correct themselves.

I narrowed that to one case I could measure. Someone says an arithmetic mistake aloud. Can the system verify the mistake while there is still time to say something?

The work ran from 29 November to 14 December 2026. I called it Causal Proactive Intervention, CPI for short.

## Who did what

I set the question, chose what to test, approved each protocol and made every decision to continue or stop. I recorded all the speech myself: 48 primary recordings, and four retakes that were held in reserve.

AI assistants wrote the code. Codex did the implementation from my prompts, ran the experiments and tests, and wrote documentation. ChatGPT helped me form hypotheses, argued against conclusions and reviewed what Codex reported. Claude helped with research and analysis.

People did the listening. At fixed points in each recording, listeners wrote down what they had understood so far. Afterwards they reviewed the whole recording and marked whether there had been a mistake and whether there was a suitable moment to speak. Replaying short clips again and again was tedious and unnatural. I pushed for a workflow people could finish, on one condition: a judgment made in the moment stays separate from anything noticed afterwards.

> **Evidence:** the contributions and AI assistance statements at the end of the [technical report](https://github.com/kayas881/cpi-research/blob/v0.1.0/paper/report.pdf), and the listening procedure in [protocol.md](https://github.com/kayas881/cpi-research/blob/main/docs/protocol.md).

## Audio features: no conclusion either way

The first idea was that the sound of the speech might reveal something the transcript alone would miss. A probe on synthetic speech tested whether audio features could flag the cases where the recognizer wrote down a different number from the one spoken.

Mean group average precision was 0.643 for the current text, 0.700 for transcript history, 0.783 for audio alone and 0.667 for audio and text combined. Those are the observed scores. They do not establish a reliable ranking of the approaches. Only two groups contained both kinds of example, and the 90% interval for combined minus current text ran from 0 to 0.048.

I kept the audio comparison as exploratory and moved to human speech and to what the words meant. The result does not show that audio is useless. It shows that this test could not tell.

> **Evidence:** "Earlier negative results" in [results.md](https://github.com/kayas881/cpi-research/blob/main/docs/results.md).

## The right number was not the right claim

On controlled text, an extractor that falls back to a language model produced the right result on all 448 active targets. Of the 449 values it emitted, 17 had an unsupported result or expression. Sixteen kept the number while losing the correct expression. One endorsed a quotation as if the speaker had claimed it.

![Bar chart of four text methods on 60 controlled groups. Value recall out of 448: prior grammar 188, revised rules 360, guarded model 444, hybrid 448. Exact state out of 1,080: revised rules 960, guarded model 598, hybrid 1,021.](semantics.png "Four text methods on 60 controlled groups. Left: values recovered, out of 448. Right: rows where every reference field was right, out of 1,080.")

So a system can report the right number and still be wrong about what was said. The evaluation already asked whether the whole claim was supported by what the speaker had said so far. These 17 showed why that test mattered more than recovering the number.

Human speech showed a second problem. On 197 checkpoints from the recordings, each taken before the recording ended, the same extractor asked the language model for help 196 times. I had already inspected these recordings, so this was a check and not a blind test. A routing change that tracked unfinished arithmetic and waited for enough evidence cut the requests to one.

That saving exposed what was underneath. Only ten of the 197 checkpoints supported a numerical value at all. Nine were accepted and one was held. The other 187 did not support a numerical target. That is a statement about targets, and it does not show that those moments held no useful evidence.

> **Evidence:** "Why controlled extraction did not settle the question" in [results.md](https://github.com/kayas881/cpi-research/blob/main/docs/results.md).

## Removing the processing time barely helped

If the information arrives too late, the first thing to rule out is computing time. Listeners found a mistake in 26 of the 48 recordings. For 14 of those they found no suitable moment to interrupt, and for one the timing was unknown. That left 11 opportunities with a clear window.

A streaming recognizer on a CPU used about 51 ms of processing for each second of audio. With 200 ms reserved to start speaking, a number matching the listener's reference had appeared in the transcript in time for 3 of the 11. I then replayed the same transcript updates with the processing time set to zero. That raised it to 4 of 11.

![Line chart of opportunities meeting the deadline, out of 11, at 0, 100, 200, 300 and 500 ms reserved. Continuous reference: 9, 9, 8, 8, 6. Zero service cost: 7, 5, 4, 3, 2. Queued service: 7, 5, 3, 3, 2. Accepted error: 0 throughout.](deadlines-dark.png "Opportunities met, out of 11, as more time is reserved to start speaking. The dashed line is the replay with processing time set to zero.")

The transcript updates were identical in both runs. Removing computing time only helps where the number has already been recognized. It cannot make a number appear in an earlier update. For the same reason I did not go on to benchmark smaller language models or a different scheduler.

This was a replay of one recognizer's output with its cost removed. It does not test every way of making recognition faster, and a different recognizer could produce different updates.

> **Evidence:** the deadline table in [results.md](https://github.com/kayas881/cpi-research/blob/main/docs/results.md), from [deadlines.csv](https://github.com/kayas881/cpi-research/blob/main/results/deadlines.csv).

## The decision to stop

Before the streaming run I set a bar: a matching number in time for at least 8 of the 11 opportunities with no time reserved, and at least 7 of 11 with 200 ms reserved. This was the lenient test, where a matching number anywhere in the transcript counts. The result was 7 and 3. On the strict test, where the system must also accept the value and verify that the arithmetic is false, it was 0 of 11.

That bar has two weaknesses, and the protocol states both. I set it after I had already looked at the recordings, and it was not registered publicly. It is a feasibility bar that I chose, and nothing calibrates it.

I closed the design because even the lenient test failed. I could have kept adjusting it against the same 48 recordings until something passed, and a pass found that way would have meant little. The result is about this design, tested on one speaker. It does not show that intervening in time is impossible.

> **Evidence:** "Timing gate" in [protocol.md](https://github.com/kayas881/cpi-research/blob/main/docs/protocol.md).

## What is still useful

- A replay framework that gives a system only the audio available at a given moment, and measures when each piece of information appears.
- Listening tools that keep in-the-moment judgments separate from later corrections.
- Three datasets on Hugging Face: [Synthetic Reasoning](https://huggingface.co/datasets/kayas/cpi-synthetic-reasoning) (1,240 scripts in 124 groups), [Causal Semantic Evaluation](https://huggingface.co/datasets/kayas/cpi-causal-semantic-evaluation) (1,440 prefixes in 80 groups) and [Human Speech](https://huggingface.co/datasets/kayas/cpi-human-speech) (the 48 recordings, the four retakes and the listener judgments).

Someone testing a different recognizer or a different interruption policy can start from these.

## What I would do differently

- Test whether the evidence arrives in time before anything else. Extraction and routing were built first, and the timing result made much of that work beside the point.
- Settle the listening procedure before collecting recordings, and find out whether the study needs ethics review. I did not assess that, and the report says so.
- Record more than one speaker. With one voice I cannot say how far any of this generalizes.

## The question this left open

CPI's timing test assumed that the transcript keeps the number the speaker said. I had not checked that. If the exact same recording of a wrong answer is placed after two different sums, does the recognizer keep the spoken number, or does its output shift towards the expected answer?

I tested that next, as a separate study with its own protocol: [[numerical-asr-fidelity|Numerical ASR Fidelity]]. I had also planned to measure when a number first appears in a streaming transcript and when it settles. That part did not happen, because the streaming recognizer failed its checks before any sum was tried.

Later I came back to CPI's own question, when an assistant should speak up. [[speaking-up-in-time|Speaking up in time]] is a voice tutor that interrupts when a step in spoken maths is wrong, tested on recordings of an AI voice.

[[cpi-research|The project page]] has the figures, the report and the code.
