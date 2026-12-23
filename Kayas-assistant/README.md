# Kayas Assistant

Kayas Assistant combines voice input with desktop and browser tools on Windows. I've always been interested in JARVIS-style automation, and I wanted to speak an instruction and see my computer carry it out.

The code, setup steps and current README are in [kayas881/kayas_Assistant](https://github.com/kayas881/kayas_Assistant). This folder holds the portfolio's copy of the project details.

## Demo

<div align="center">
  <video src="https://github.com/user-attachments/assets/84f3ddf8-f055-472e-9134-be1e9cbe1cfa" width="60%"> </video>
</div>

A recorded walkthrough of selected Windows tasks. Also on [YouTube](https://youtu.be/nnDcUl4WiPE).

## How it works

- **Tool loop:** the ReAct loop can use tool results to decide what to try next. Configured backends can emit structured tool calls.
- **Finding Windows controls:** the perception code can use UI Automation, app-specific handlers, OpenCV image matching or Tesseract OCR. The available methods depend on how the app exposes or draws its controls.
- **Browser:** Playwright handles browser actions.
- **Voice:** the voice path can wait for a wake word and pass recognized speech to the agent.
- **Memory:** SQLite stores history, and Chroma can be used for vector search.

## Limits

- Results depend on the app, screen state, permissions and the chosen model and speech configuration.
- The walkthrough covers selected tasks. Reliability across Windows apps and configurations has not been established.
- It is a personal project, not a finished product.
