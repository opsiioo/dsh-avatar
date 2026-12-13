# dsh-avatar

<p align="center">
  🌐 <b>English</b> &nbsp;·&nbsp; <a href="README.md">简体中文</a>
</p>

> **Fork note**: this project is derived from [LunateTy/dsh-account-avatar](https://github.com/LunateTy/dsh-account-avatar) (MIT) and was reworked for **DSH 0.3.0-rc.1**:
> the editor is no longer a separate "Avatar" settings page — it is **embedded in Settings → Account & balance**, right under the balance card;
> the three-way shape picker became a **continuous corner slider**; buttons and cards use the host theme tokens, so they stay aligned across skins.

Replaces the account avatar at the bottom of the DeepSeek Harness sidebar with a picture you upload, and lets you set your own nickname.

## Features

- **Upload / replace / reset**: PNG, JPEG, WebP, GIF up to 12 MB; drag to position, zoom, saved as 256×256.
- **Continuous corner slider**: circle on the left, square on the right, everything in between; applies live to the preview, the sidebar avatar and the account card avatar.
- **History**: up to 100 avatars; preselect, apply, bulk delete.
- **Custom name**: click the name to edit, up to 24 characters, local to this device.
- **Theme-agnostic**: buttons, cards and dialogs use the host's `--dsw-alias-*` tokens, so they look the same under the Marathon skin and the stock DSH theme.

## Install

**Option 1 — Plugins page (recommended)**

DSH → **Plugins** → **Add plugin** → paste:

```
https://raw.githubusercontent.com/opsiioo/dsh-avatar/main/dsh-avatar-0.3.4.tgz
```

Then click **Enable now**.

> If the editor does not appear, or the sidebar avatar is unchanged, **fully quit and relaunch DSH**: client modules are composed when the web app boots.

**Option 2 — Repository URL**

```
https://github.com/opsiioo/dsh-avatar
```

**Option 3 — CLI**

```sh
dsh plugin --profile web add https://github.com/opsiioo/dsh-avatar
```

> This plugin overlaps with upstream `dsh-account-avatar`. Enable **one of them**, otherwise both rewrite the same avatar slot.

## Usage

Open **Settings → Account & balance**. The editor sits under the balance card, on the same page as the account and balance cards.

### Changing the picture

1. Click **Upload** (shows **Replace** when a picture exists) and pick an image;
2. Drag to position, zoom with the wheel or the slider, click **Save**;
3. Click **Apply** to use it; **Reset** goes back to the account's original avatar.

Images are processed locally and never uploaded.

### Corner slider

The slider has its own row below the buttons:

| Slider | Radius | Shape |
|---|---|---|
| far left (0) | 50% | circle |
| middle (50) | 25% | rounded square |
| far right (100) | 0 | square |

- Applies to the 72 px preview, the real sidebar avatar and the account card avatar;
- History thumbnails keep a fixed small radius;
- Live update, no Apply needed;
- Stored in `localStorage['dsh.account-avatar.radius.v3']`.

The host only understands three shapes (circle / rounded / square), so a `shape` sync is sent only when the slider crosses a bucket (≤10, ≥90, in between).

### History

Every save is appended to the history, up to **100** entries:

- Click a thumbnail to **preselect** it — the preview switches, the sidebar does not;
- Click **Apply** to commit it (preview, sidebar and account card all change);
- The active image has a solid blue frame, the preselected one a dashed frame;
- When full, the **oldest** entry is dropped; the active one is never dropped.

### Bulk actions

Click **Bulk actions** in the history header:

- Each thumbnail gets a checkbox;
- **Select all** / **Delete selected (n)** / **Cancel**;
- Deleting the active image falls back to the newest remaining one; deleting everything falls back to the account avatar.

### Name

- Default follows the account: WeChat nickname, masked phone number, or "Not signed in";
- Enter or blur saves, Esc cancels, up to 24 characters;
- Empty falls back to the default;
- Stored in this browser only.

If another plugin also rewrites the same name, a warning appears in the card and this plugin steps aside.

## Account states

| | Signed out | Signed in, no WeChat | Signed in with WeChat |
|---|---|---|---|
| **Sidebar avatar** | plugin inserts a slot | your uploaded picture | your uploaded picture |
| **Sidebar name** | always "Not signed in" | custom name or masked phone | custom name or WeChat nickname |
| **No upload yet** | grey person glyph | grey person glyph | WeChat avatar |
| **`@` line** | hidden | hidden | `@nickname` |

Account changes are detected with the masked contact as an identity fingerprint, so a previous account's name never leaks into the sidebar.

## Differences from upstream 0.2.1

1. `engines.dsh` relaxed to `^0.3.0-rc.1`;
2. Status bridge: accessing `uiSession.sessionStatus` directly throws in 0.3, so it now uses try/catch plus `child.get('uiSession.sessionStatus')`, falling back to `ctx.sessions.list` and `pendingInteractions`;
3. The separate "Avatar" settings section is gone; the editor is portaled into the Account & balance page;
4. Shape picker replaced by a continuous corner slider (local `radius.v3`, host still stores one of three shapes);
5. The 96 px "sidebar preview" stage was removed; the pending image now shows in the 72 px preview;
6. Buttons share one outlined style instead of a brand-colour fill (which rendered as white-on-white in the stock theme);
7. Cards follow the account page metrics (0.5 px stroke, `--dsw-radius-xl`, same fill).

## Storage

Images and names stay on this machine.

- **Host library**: `$DSH_HOME/account-avatar/avatars.json` (up to 100), read/written through `GET/POST /account-avatar/api/state|mutate` and `GET /account-avatar/api/image`, all behind `connection.requestRejection`; used only when the shell actually exposes HTTP routes.
- **Browser library**: `localStorage['dsh.account-avatar.library.v1']`. Desktop loads the UI over a custom `dsh-app:` protocol with no `/api/...` handler, so uploads land here automatically; behaviour is identical.

The host route is probed once at startup; whichever store is reachable is used.

Other browser copies:

- `localStorage['dsh.account-avatar.v2']` — current image
- `localStorage['dsh.account-avatar.radius.v3']` — corner slider value
- `localStorage['dsh.account-avatar.shape.v2']` — three-way shape (host sync)
- `localStorage['dsh.account-avatar.name.v1']` — custom name
- `localStorage['dsh.account-avatar.account.v2']` — account identity cache

Each image is stored twice: a 256×256 original and a 96×96 thumbnail.

## Known limitations

- The avatar is repainted through `[data-avatar-status]` (or the plugin's own `data-ast-avatar`); if DSH changes the account menu structure the replacement silently stops.
- The name is rewritten in the account slot's text node; structure changes or competing plugins degrade it to the native name.
- With the browser library, clearing site data or switching browsers loses images and the name; the host library does not.
- Purely device-local: the DeepSeek account itself is untouched.

## Development

```sh
node build.mjs         # concatenate src/*.js into client.js
node build.mjs --check # verify
```

The source is split into nine slices, `src/00-bootstrap.js` … `src/80-apply.js`, concatenated in order by `build.mjs`.

## License

MIT. Original implementation © LunateTy ([dsh-account-avatar](https://github.com/LunateTy/dsh-account-avatar)).
