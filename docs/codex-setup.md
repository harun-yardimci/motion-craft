# Using motion-craft with Codex

The repository is also a [Codex plugin](https://developers.openai.com/codex/plugins/build). Codex reads the same `skills/motion-craft` folder that Claude Code uses; nothing is copied.

## Install

```bash
codex plugin marketplace add harun-yardimci/motion-craft
```

Requires Codex CLI v0.122 or later (older releases used `codex marketplace add`). A local clone works too: `codex plugin marketplace add /path/to/motion-craft`. Restart Codex if it is already running.

Manual alternative, without the plugin system:

```bash
git clone https://github.com/harun-yardimci/motion-craft.git
cp -R motion-craft/skills/motion-craft ~/.agents/skills/
```

## Setup

The engine needs its dependencies once:

```bash
cd ~/.codex/plugins/cache/motion-craft/motion-craft/*/skills/motion-craft/scripts && npm install
```

Codex caches plugins under `~/.codex/plugins/cache/<marketplace>/<plugin>/<version>/`; adjust the path for a manual install. `npm install` fetches FFmpeg and the fonts. Frames are captured with the Chrome or Edge already on the machine; no browser is downloaded.

## Usage

Invoke it with `$motion-craft` or `@motion-craft`, or describe the task ("make a 30-second vertical video from this script") and let Codex pick the skill. `agents/openai.yaml` provides the display name and default prompt in the Codex UI.

## How it works

- `.codex-plugin/plugin.json` at the repository root: the Codex plugin manifest; `skills` points at `./skills/`, the same folder Claude Code reads.
- `.agents/plugins/marketplace.json`: the marketplace entry. Its `source.path` is `./`, so the repository root is the plugin root, and `installation` is `INSTALLED_BY_DEFAULT`, so `codex plugin marketplace add` installs the plugin in one step. If it is listed but not active, run `codex plugin add motion-craft@motion-craft` or use `/plugins` in Codex.

No symlinks are involved, so the layout works the same on Windows.
