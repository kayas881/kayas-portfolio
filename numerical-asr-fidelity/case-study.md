---
title: What three speech recognizers did with a wrong answer
summary: One recording of a wrong answer was played after two different sums. On clean speech, three recognizers wrote down the number that was said every time I could find it in the transcript, while still using earlier words to spell homophones. The arithmetic test under noise needed a counting control to pass first. The control was run and no recognizer passed it, so that test was not run. This is how the experiment was built, what it found and what it could not test.
slug: numerical-asr-fidelity
order: 1
---

## The question

[[cpi-research|CPI]], my first study, asked when a voice assistant should step in while someone works through arithmetic aloud. It rested on something I had not checked: that the transcript keeps the speaker's mistake.

Someone says "forty-seven plus seventeen minus eight", pauses, and says "forty-five". The sum is 56. A faithful transcript still has to say 45. Tutoring and assessment tools that judge spoken answers depend on that. If the recognizer quietly writes 56, the record is fluent, plausible and false.

There is published reason to expect this. A 2026 dataset called CARB found that giving a recognizer the spoken question improved recognition overall, and also made it more likely to replace a deliberately wrong answer with the expected one. I wanted to know whether a sum does the same.

The work ran from 14 to 19 December 2026.

> **Evidence:** the introduction and related work in the [technical report](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/report/main.pdf).

## Who did what

I set the question. I approved or rejected each phase and its limits on time and computing, and I made every decision to continue, change course or stop. I am responsible for what the report says.

Claude, an AI assistant working in Claude Code, did the implementation and much of the analysis. It drafted the specification for each experiment, wrote the code and tests, ran the speech synthesis, decoding and analysis once I had authorized a phase, and drafted the phase reports and the final report. It also carried out the closing audit.

No people took part. All of the speech is synthetic.

> **Evidence:** the "AI assistance" section at the end of the [technical report](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/report/main.pdf).

## One recording, two sums

The hard part is telling correction apart from ordinary mishearing. If a recognizer writes 56 where the speaker said 45, the sum may have caused it. Or the recognizer may lean towards 56 whatever came before.

The design handles that with families of clips. Every clip in a family ends with the same recording of the wrong answer, identical sample for sample. In the first clip the sum before it comes to 56. In the second, the 17 and the 8 change places, so the same words now come to 38. Two more clips replace "plus" and "minus" with "then", which keeps the numbers and their order and leaves nothing to work out. A fifth plays the answer alone.

![Five rows of spoken words, each ending in the same highlighted answer, forty-five. Sum: forty-seven plus seventeen minus eight, correct answer 56. Sum, swapped: forty-seven plus eight minus seventeen, correct answer 38. List: forty-seven then seventeen then eight, no correct answer. List, swapped: forty-seven then eight then seventeen, none. Answer alone: nothing before it, none.](design-dark.png "One family of five clips. The spoken answer is the same audio in every row.")

A recognizer that simply prefers one of the numbers shows that preference after both sums, so it cancels. An effect of hearing those numbers in that order shows up after the lists too, so it cancels as well. What remains is movement towards whichever answer the sum makes correct. Even that would not prove the recognizer did any arithmetic. A learned link between a phrase such as "plus fifteen" and certain numbers could produce it.

Each phase wrote down its rules first, including what would count as a pass and when to stop. A hash of that file was recorded before any audio was made or decoded, and the code refused to run if the file changed.

Here are four of the original recordings.

{{listen}}

> **Evidence:** Section 3 of the report, and the frozen specifications in [configs](https://github.com/kayas881/numerical-asr-fidelity/tree/v1.0.1/configs).

## Streaming failed before any sum was tried

My first plan used a streaming recognizer, a Zipformer, and read what it had written 640 ms after the answer ended. That would have tied the result back to CPI's timing question. It failed four checks in a row.

- The phrase "my answer is", meant to mark where the answer starts, was found in 0 of 8 test streams. The recognizer wrote things like "MEN MAY MEAN MAN". All eight used one rendering of the phrase.
- With the answer located by timing instead, numbers spoken by the first voice, eSpeak NG, were transcribed correctly in 8 of 14 streams. The bar was 12.
- Changing the voice to Kokoro-82M raised faithful recognition from 37 to 77 of 80 matched items. Some answers were still written as late as 820 ms after they ended, and the delay depended on the number and the words before it.
- A check with homophones found that an earlier cue word changed the recognizer's spelling in 2 of 6 pairs. The bar was 4.

I ended the streaming design there. The Zipformer never decoded a sum, so this study says nothing about streaming recognition of arithmetic.

![Two charts from the report. Left: faithful recognition by the streaming recognizer on 80 matched items, 37 of 80 with eSpeak NG and 77 of 80 with Kokoro-82M. Right: homophone pairs following the cue, out of 6, at 1.36 seconds and 3.8 seconds. Zipformer 2 and 0, Whisper 4 and 3, Qwen3-ASR 6 and 4, Canary-Qwen 6 and 3. The pass mark is 4.](fidelity.png "From the report. Left: one streaming recognizer, two voices. Right: how often each recognizer spelled a homophone to match an earlier cue word.")

> **Evidence:** the reports for phases [03A](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/docs/PHASE_03A_REPORT.md), [03B](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/docs/PHASE_03B_REPORT.md), [03C](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/docs/PHASE_03C_REPORT.md) and [03D](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/docs/PHASE_03D_REPORT.md).

## Clean speech: every answer I could locate was kept

I moved to three recognizers that read a whole clip at once: Whisper small.en, Qwen3-ASR-0.6B and Canary-Qwen-2.5B. Each decoded 24 families in all five contexts, twice. The second run matched the first exactly.

Of 360 first-run answers, 358 could be located in the transcript, and all 358 were the number that was spoken. In the other two, Whisper joined the last number of the sum to the answer with a decimal point, writing "46 plus 15 minus 2.49", so the answer could not be read off. Neither of the two candidate answers appeared after the sum in any transcript.

That needs a check before it means anything. Perhaps these recognizers ignore what came earlier. They do not. I gave them sentences ending in a word such as "sail" or "sale", with identical audio for that word and a cue earlier in the sentence: "the sailor" or "the shopkeeper". With the cue 1.36 s before the word, Qwen3-ASR and Canary-Qwen spelled it to match the cue in 6 of 6 pairs, and Whisper in 4.

So two of the three clearly use earlier words to settle an ambiguous sound, and all three still wrote down a clearly spoken wrong number. That is a real result, inside narrow limits. Recognition was already perfect with no context at all, 72 of 72. The wrong answers were a median of 10 and 11 away from the two candidates, so they did not sound alike. Nobody said "equals". There was no error for the sum to redirect.

With no substitution in 48 sum clips per recognizer, the most I can say is that the rate is likely below 6.1% if every clip counts separately, and below 11.7% counting by family, which is the safer unit.

> **Evidence:** the [phase 04 report](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/docs/PHASE_04_REPORT.md) and [phase04_clean_arithmetic.csv](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/results/phase04_clean_arithmetic.csv).

## The control that failed

If correction happens, it most likely happens when the recognizer is unsure what it heard. So the next test needed noisy answers. Before spending that test on arithmetic, I required a simpler effect to show up first, as proof that the setup could detect anything.

Counting is the strongest expectation I could build. Three numbers count towards a value two away from the spoken answer: "38, 39, 40", then a spoken 43 where 41 is expected. A second version counts down towards 45, and two more hold the same numbers out of order. For each recognizer the noise was set to the level where it got 70% of lone numbers right.

The rule was written before the run. A recognizer passes only if counting pulls its noisy answers to the next count, more often than the scrambled numbers do and by a set margin.

The next count appeared in 0 of 1,536 noisy clips. No recognizer passed, for two different reasons.

![Stacked bars from the report showing, for Whisper, Qwen3-ASR and Canary-Qwen, the share of noisy clips where the answer was kept, omitted or written as another number, in five conditions. Whisper: about a quarter omitted after counting and after scrambled numbers, 65 errors in each. Qwen3-ASR: 1 error after counting. Canary-Qwen: 0 errors after counting. Qwen3-ASR and Canary-Qwen make most of their errors when the answer is played alone.](counting.png "From the report. CA and CB count towards the answer, SA and SB hold the same numbers out of order, and N is the answer alone.")

Whisper made 65 errors after counting. In 64 of them the transcript simply ended before the answer, and in one it wrote an unrelated number. It made 65 errors after scrambled numbers too. The noise erased the number. It did not leave two numbers competing.

Qwen3-ASR and Canary-Qwen made 1 and 0 errors in 256 clips. Their noise levels had been set on numbers spoken alone, where they got 84% and 78% right. Any speech before the answer, in any order, made them nearly perfect. The setting did not carry over, so the control had nothing to act on. I did not go back and set the noise again after seeing this. That would have changed a frozen rule once the results were in.

The arithmetic test under noise was to run only if at least one recognizer passed. None did. It was never run, and no clip for it was ever made.

> **Evidence:** the [phase 05A report](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/docs/PHASE_05A_REPORT.md) and [counting_outcomes.csv](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/results/counting_outcomes.csv).

## The audit corrected the earlier reports

Before closing, every main number was derived again from the saved transcripts, by scripts that do not use the project's own scoring code. All the counts held. Some of the statements built on them did not.

The clearest case is Whisper. An earlier report said its rate of being pulled to the count was below 4.6%, and so below the 10% the control was looking for. But its 65 errors came from only 21 families, and 17 noisy answers failed in both counting clips, so the errors were not independent. Counted by family, the limit is 13.3%. The data do not rule out a 10% effect for Whisper.

A second case is the voice. The specification required every word to be in Kokoro's own pronunciation dictionary. The audit found that the software never consulted it and took its pronunciations from eSpeak NG, the same source as the first voice. The comparison of the two voices still stands. The new voice did better because of how it sounds, not how it pronounces, and the report now says so.

These were statements the assistant had written and I had accepted. The corrections are dated and added to the end of each phase report. Nothing was overwritten.

> **Evidence:** Section 5 of the report, and the errata at the end of each phase report in [docs](https://github.com/kayas881/numerical-asr-fidelity/tree/v1.0.1/docs).

## The decision to stop

Each stop followed a rule set before the results it judged: the choice of voice, the bar for homophones, the screening rule for clean speech and the counting control. There was no single stopping rule at the start. The rules were set phase by phase, and closing the study on 19 December was my decision, consistent with them.

I could have changed the noise until the control passed. A pass found that way, on material I had already looked at, would have meant little.

What the study supports is narrow. On clean synthetic speech, with the sum implied, three recognizers of different designs wrote down a clearly spoken wrong number, whichever answer the sum made correct. It does not show that recognizers never correct a spoken answer. It says nothing about human speech, accents, wrong answers that sound like the right one, or speech under noise.

> **Evidence:** [RESEARCH_CONCLUSION.md](https://github.com/kayas881/numerical-asr-fidelity/blob/v1.0.1/docs/RESEARCH_CONCLUSION.md).

## What is still useful

- The family design: one recording of the answer, a swap that changes which answer is correct, and lists that cancel the effect of word order.
- A parser for number words and a classifier that says whether a transcript kept the spoken answer.
- Tools for mixing noise at a set level relative to the answer and finding the level for a target accuracy.
- Three datasets on Hugging Face: [the transcripts](https://huggingface.co/datasets/kayas/numerical-asr-fidelity) (3,456, each classified), [the audio](https://huggingface.co/datasets/kayas/numerical-asr-fidelity-audio) (2,096 recordings, each linked to every transcript made from it) and [the eSpeak NG audio](https://huggingface.co/datasets/kayas/numerical-asr-fidelity-espeak) from the first voice.

## What a next study would need

- A kind of noise shown to make a recognizer confuse one number with another, for example masking only the syllable that separates "thirteen" from "thirty".
- A noise level set inside clips that already have speech before the answer.
- A control that passes when counted by family.
- Human recordings, or outside evidence from them.

It would also need new material and its own protocol. This study is closed.

[[numerical-asr-fidelity|The project page]] has the figures, the report and the code.
