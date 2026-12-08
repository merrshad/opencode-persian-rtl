# opencode-persian-rtl

Persian/RTL display fix for **OpenCode Desktop** (GUI plugin). It forces message
text to RTL and right-aligns it inside the normal centered transcript, while
keeping code, commands and paths LTR.

> **Status: experimental.** The OpenCode GUI plugin API is experimental and may
> change between releases. Tested with OpenCode Desktop 2.4.x on Windows.

## Features

- Forces RTL direction and right alignment for message text in the desktop app
  (assistant markdown and user messages).
- Keeps `pre`, `code`, `kbd` and `samp` LTR and isolated from the RTL run.
- Strips legacy NBSP padding and hard `<br>` wraps from messages that were
  generated while `alignRtlParagraphs` was enabled. This is display-only; the
  stored text is never modified.
- Leaves the transcript column centered on the page.
- GUI-only: no model, prompt, tool output or stored-data changes.

## Install

On Windows, `~/.config/opencode` is `%USERPROFILE%\.config\opencode`.

### From GitHub (recommended)

Add the Git package to `~/.config/opencode/opencode.json`:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "plugins": [
    "opencode-persian-rtl@git+https://github.com/merrshad/opencode-persian-rtl.git"
  ]
}
```

or use the CLI:

```sh
opencode plugin add "opencode-persian-rtl@git+https://github.com/merrshad/opencode-persian-rtl.git"
```

Then restart OpenCode Desktop.

### Local checkout

Copy or clone this folder into `~/.config/opencode/plugins/opencode-persian-rtl`.
Local plugins in that directory are discovered automatically:

```sh
git clone https://github.com/merrshad/opencode-persian-rtl.git \
  ~/.config/opencode/plugins/opencode-persian-rtl
```

On Windows PowerShell:

```powershell
git clone https://github.com/merrshad/opencode-persian-rtl.git "$env:USERPROFILE\.config\opencode\plugins\opencode-persian-rtl"
```

Restart OpenCode Desktop after adding it.

## How it works

- `index.ts` is a no-op server part. The desktop app needs a server part to load
  the plugin's `./gui-experimental` entry.
- `gui-experimental.cjs` runs in every desktop window:
  - injects a `Style` CSS rule that sets `direction: rtl` and
    `text-align: right` on message text, while isolating code as LTR;
  - watches rendered messages and removes NBSP padding + hard `<br>` wraps from
    legacy messages that carry them.

## Notes and limitations

- This is a **desktop GUI** plugin. The terminal TUI prompt still has no native
  bidi input support; that is an upstream OpenCode limitation.
- Force-RTL applies to every markdown block, including English-only assistant
  text. Code and tool output stay LTR. It is intended for Persian-dominant
  chats.
- Selectors target the current desktop DOM (`data-component="markdown"`,
  `data-slot="user-message-text"`). A future app update may require updating
  them.
- If you already use a local `persian-rtl` plugin, remove or disable it to avoid
  duplicate styles.
- The legacy cleanup is display-only; existing message rows in the database are
  left untouched.

## فارسی

افزونه‌ای برای اصلاح نمایش راست‌به‌چپ در **OpenCode Desktop**: متن پیام‌ها را
RTL و راست‌چین می‌کند، کد/دستور/مسیر را LTR نگه می‌دارد، و فاصله‌های NBSP و
شکست‌خط‌های اضافی پیام‌های قدیمی را هنگام نمایش پاک می‌کند. ستون گفتگو وسط
صفحه می‌ماند. این افزونه فقط برای نسخه‌ی دسکتاپ است؛ محدودیت bidi در ترمینال
همچنان مربوط به خود OpenCode است.

## License

MIT
