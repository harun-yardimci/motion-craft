# Using motion-craft with Gemini CLI

The repository is also a [Gemini CLI extension](https://geminicli.com/docs/extensions/). Gemini auto-discovers the `skills/` folder bundled with the extension; the skill file is the same one Claude Code and Codex read.

## Install

```bash
gemini extensions install https://github.com/harun-yardimci/motion-craft
```

Installing from the GitHub URL takes the **latest GitHub release**, not `main`. To track `main` instead, install from a clone: `gemini extensions install /path/to/motion-craft`. Restart Gemini CLI if it is already running.

## Setup

```bash
cd ~/.gemini/extensions/motion-craft/skills/motion-craft/scripts && npm install
```

This fetches FFmpeg and the fonts. Frames are captured with the Chrome or Edge already on the machine; no browser is downloaded.

## Usage

Describe the task ("turn this voice-over into a video with captions", "make a quote card video") and the skill activates when the request matches its description.

## Workspace mode

Running Gemini CLI from inside a clone of this repository loads the skill as a workspace skill through the `.gemini/skills` symlink, without a global install.

## How it works

- `gemini-extension.json`: the extension manifest at the repository root.
- `.gemini/skills`: a git-tracked symlink to `../skills` for workspace mode. On Windows, replace it with a copy after cloning (`rm .gemini/skills && cp -R skills .gemini/skills`) and keep that change local.
