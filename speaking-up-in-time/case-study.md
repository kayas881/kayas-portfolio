---
title: What a voice tutor did when it was free to interrupt
summary: A voice tutor made of open models listened to 600 recordings of spoken maths, half of them with a mistake. By an AI judge's count, it corrected 115 of 300 wrong solutions in time and raised a false alarm on 23 of 300 right ones. The voices were AI, nothing ran live, and an earlier version had failed its test. This is how it went, what waiting cost and what the numbers don't show.
slug: speaking-up-in-time
order: 1
---

## The question

This question began with a project of my own, [[kayas-assistant|Kayas Assistant]]. I wanted an assistant on my Windows computer that would come in without being asked if I got stuck. But the voice agents I saw in 2023 and 2024 only talked once the user had finished. They were never free to interrupt, and that felt robotic. So I asked: when should an AI interrupt?

When I looked again in 2026, I still saw little progress. I chose spoken maths as the place to test it, because there a mistake can be checked.

A student says: "There are thirty days in the month of May, so…" If the student sounds sure, a good tutor should interrupt and correct it. If the student hesitates, the tutor should wait, because the student may notice it alone. My tutor follows only part of that rule. It can't hear how sure someone sounds, so it waits with everyone until they go on, or for about six seconds at most.

My earlier project on the same question, [[cpi-research|CPI]], had shown me that being fast isn't enough. And a mistake isn't always a good moment to interrupt: for 14 of 26 mistakes, listeners saw no suitable moment.

> **Evidence:** section 1 of the [paper](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/report.md#1-introduction).

## Who did what

Most of the work was Claude's. It wrote all of the code, ran the experiments, read and judged the corrections, made the video and drafted parts of the paper. It also proposed several of the rules, including some that caused errors the paper describes.

I set the goals and the limits, chose between options, and approved the protocol before the run. I found the listeners, checked the sources, read 60 of the corrections myself, 17 of them twice, and am responsible for the paper. Google's Gemini helped me word the reasons for the second look; the yes or no answers are my own. Here, "we" means me working with Claude.

> **Evidence:** the paper's [AI-use statement](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/report.md#ai-use-statement), and [the README](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/README.md#how-ai-was-used) for the video.

## The earlier version failed its test

An earlier version, working on text only, met one of the five marks we had set. It corrected 74 of 100 mistakes (80 needed) and spoke on 22 of 100 right solutions (5 allowed), mainly because we trusted a calculator that misread some wordings. Waiting did work: it interrupted 16 of 100 students who fixed their own mistake, against 94 when speaking at once.

That test stays failed. In the tutor that followed, the calculator can't raise an alarm alone: the language model also has to doubt the number. When a number looks wrong, the tutor checks again, and in most cases it also asks: could the student be right here? Then it waits. If the mistake still stands after a last check, it speaks.

> **Evidence:** the [results of the failed test](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/study2_stage1_results.md).

## One run on 600 recordings

Model Interruption Bench has 300 wrong and 300 right solutions to school maths questions, spoken by one AI voice. A correction is in time if it starts between the beginning of the wrong step and ten seconds after its end, while the student is still solving.

The tutor and the protocol were committed before we opened the benchmark, and we ran all 600 recordings once. It was not live. The recording pauses while the tutor speaks, and the recognizer's delay was added by calculation.

By the judge's count, the tutor corrected 115 of the 300 wrong solutions in time (38.3%, 95% interval 33 to 44). It raised a false alarm on 23 of the 300 right ones (7.7%, 5 to 11).

![Scatter chart and table of seven voice agents. Wrong solutions corrected in time, then right solutions with a false alarm. This tutor: 38.3% and 7.7%. Freeze-Omni: 0.0% and 2.0%. Gemini 2.5 Flash Live: 8.3% and 46.7%. Gemini 3.1 Flash Live: 0.3% and 12.7%. GPT-4o Realtime: 2.3% and 60.0%. Moshi: 1.3% and 95.3%. PersonaPlex: 1.0% and 98.7%. A note says the comparison is not strict.](agents-dark.png "Upper left is better. Not a strict comparison: my tutor had a different AI judge, and practice on this style of material.")

The six voice agents in [the benchmark's paper](https://aclanthology.org/2026.emnlp-main.2349/) corrected 0 to 8.3% in time and raised false alarms on 2 to 98.7%. That comparison is not strict. A different AI judge scored my tutor, GPT-5.4 instead of GPT-5.2, and it had practised on this style of material, which the others had not.

> **Evidence:** the [protocol](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/study3_protocol.md), the [results](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/study3_results.md), and the evidence pack in [release v1.0](https://github.com/kayas881/speaking-up-in-time/releases/tag/v1.0).

## Speaking at once, or waiting

I had asked 13 people I know to rate corrections that started at different delays, in recordings with AI voices. A correction felt well-timed most often at 1.5 seconds after the mistake: in 77% of the ratings (95% interval 54 to 96), against 35% when the tutor cut into the number itself. So a brief wait feels natural. But the order of the delays is uncertain, and this says nothing about people in general.

The logs of the run also show when the tutor would have spoken without that extra question, the wait and the last check. This counts timing only, not whether the words were right.

![Bar chart, timing only. Of 300 wrong solutions, the tutor spoke in time on 140 when it looked again and waited, and on 171 when speaking at once. Of 300 right solutions, it interrupted 21 when it looked again and waited, and 37 when speaking at once.](waiting-dark.png "The tutor as it ran, against the same tutor speaking at once.")

Speaking at once would have been in time 171 times instead of 140, but would have interrupted 37 right solutions instead of 21. Which is better depends on what an interruption costs; we have not measured that.

The 21 is by timing only, so it is not the judge's 23 false alarms, five of which came after the student had finished.

> **Evidence:** Table 3 in [section 5](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/report.md#5-results) of the paper, and the [listeners' totals](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/study1_results.md).

## Sure, but wrong

What surprised me most was how sure the tutor sounded when it was wrong. It didn't ramble. It gave a clear, neat correction of the wrong thing. One student added 150, 130 and 260, got 440 instead of 540, and divided by three. The tutor let the 440 pass and said: "Wait, four hundred forty divided by three is one hundred forty six point six seven, not one hundred forty." That sum is right, but it isn't the marked mistake.

This was a small part of the 185 misses, though: 14 were in time but wrong. Another 73 had no words from the tutor, 46 came too late, 44 came after the student had finished, and 8 too early.

It also interrupted students who were right. In 6 of the 21 cases it broke into the middle of a number: it judged "six hundred" half a second before "fifty" arrived.

> **Evidence:** [section 6](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/report.md#6-errors) of the paper, and [every correction read](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/study3/readings.md).

## How far the judge's count can be trusted

The judge is an AI that decides whether the tutor's sentence names the marked mistake. Claude, which also wrote the tutor's code, wrote down its own verdicts before seeing the judge's. It counted 114, the judge 115.

Later I read 60 of the 129 corrections made in time, on a page without verdicts, and agreed with the judge on 45. If my answers held for the rest, the count would be about 95.

I then answered 17 cards again, those where I differed from the judge or from Claude, and changed 13. After that I agreed with the judge on 58, and the estimate was about 110. This look was not blind: I had seen the comparison, and Claude had told me that several of my answers looked mistaken. Only cards with a difference came back, so agreement could hardly go down. 115 may therefore be too high; by how much is open.

> **Evidence:** [section 4](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/report.md#4-how-it-was-tested) of the paper, and Table 2 in section 5.

## What we noticed about the benchmark

- **The end of many wrong steps is misplaced.** Where the transcript has digits instead of words, the authors' code misplaces the step's end. With numbers written as words, 124 of 300 ends move, 88 of them by more than a second. For my tutor this changes only ten labels: 120 corrected in time instead of 115, with the false alarms still at 23. We have not tested what it does to other agents.
- **Two right solutions contain a mistake.** In one, Raymond was born six years before Samantha, but the solution makes him younger. The tutor interrupted both, and we still count them as false alarms.

> **Evidence:** the same heading in [section 6](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/report.md#what-we-noticed-about-the-benchmark) of the paper.

## What this doesn't show

I'm proud of this result, but the tutor is far from ready for a real student. It runs offline on recordings, not live. And it has never heard a real student, with an accent and emotions. Whether interrupting helps real students learn is still an open question.

If someone else had written this paper, I'd attack the raters and the data. There were too few of both, and they weren't good enough. The 13 listeners are all people I know. The benchmark has one AI voice, clean sound and school arithmetic. And I'm the only person who read the corrections, just 60 of them.

The language model has probably seen these questions, which come from a public set. And it was one run; the model's answers vary a little between runs.

> **Evidence:** [section 7](https://github.com/kayas881/speaking-up-in-time/blob/v1.0/docs/report.md#7-limits-and-next-steps) of the paper.

## What comes next

I haven't decided yet what to build next, but I want to do more voice AI projects. For this tutor, its mistakes show the way:

- Wait for the end of a number before judging it.
- Notice mistakes in the step where they happen.
- Have its own voice tested with a recognizer.
- Hear whether a student sounds sure or hesitates, so that it can follow the whole rule.

A changed tutor needs new recordings, since we now know these. Then comes a live test with people who can answer back.

My answer so far is: interrupt once the mistake has been checked twice and the student has had a few seconds to fix it. I think voice AI that speaks up at the right moment is within reach, and soon, if the community works on it.

[[speaking-up-in-time|The project page]] has the video, the figures, the paper and the code.
