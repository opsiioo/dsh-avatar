# dsh-avatar

<p align="center">
  🌐 <a href="README.en.md">English</a> &nbsp;·&nbsp; <b>简体中文</b>
</p>

> **Fork 说明**：本项目派生自 [LunateTy/dsh-account-avatar](https://github.com/LunateTy/dsh-account-avatar)（MIT），为 **DSH 0.3.0-rc.1** 重做了界面部分：
> 编辑器不再是一个独立的「头像」设置页，而是**整合在「设置 → 账号与余额」页面里**，紧挨着余额卡片；
> 原来的「圆形 / 圆角方形 / 方形」三选一改成了**连续圆角滑杆**；按钮和卡片改用宿主主题变量，换皮肤不会错位。

把 DeepSeek Harness 侧栏最下面的账号头像换成你自己上传的图片，并且可以自定义昵称。

## 功能

- **上传 / 替换 / 恢复默认**：PNG / JPEG / WebP / GIF，12 MB 以内；拖动定位 + 缩放，保存为 256×256。
- **连续圆角滑杆**：左端正圆、右端方形，中间连续过渡；实时作用于预览、侧栏头像和账号卡头像。
- **历史头像**：最多保留 100 张，可预选、应用、批量删除。
- **自定义名字**：点名字即可编辑，最长 24 字，仅本机生效。
- **跨主题一致**：按钮、卡片、对话框都使用宿主的 `--dsw-alias-*` 变量，Marathon 皮肤和 DSH 原生主题下样式一致。

## 安装

**方式一：插件页安装（推荐）**

DSH →「插件」→「添加插件」→ 粘贴：

```
https://raw.githubusercontent.com/opsiioo/dsh-avatar/main/dsh-avatar-0.3.5.tgz
```

安装后点「立即启用」。

> 若界面里没出现编辑器、或侧栏头像没有变化，请**完全退出 DSH 再启动**一次：客户端模块在 Web 应用启动时装配。

**方式二：仓库地址**

```
https://github.com/opsiioo/dsh-avatar
```

**方式三：命令行**

```sh
dsh plugin --profile web add https://github.com/opsiioo/dsh-avatar
```

> 本插件与上游 `dsh-account-avatar` 功能重叠，**二选一启用**，否则两边会同时改写同一个头像位。

## 使用

打开 **设置 → 账号与余额**，编辑器出现在「充值余额」卡片下方，与账号信息、余额同属一页。

### 换头像

1. 点 **上传**（已有头像时显示「替换」）→ 选一张图；
2. 在弹窗里拖动定位、滚轮或滑块缩放，点 **保存**；
3. 点 **应用** 正式换上；**恢复默认** 回到账号原本的头像。

图片在本机处理，不上传任何服务器。

### 圆角滑杆

滑杆在按钮行的下方，独占一行：

| 滑杆位置 | 圆角 | 外观 |
|---|---|---|
| 最左（0） | 50% | 正圆 |
| 中间（50） | 25% | 圆角方形 |
| 最右（100） | 0 | 方形 |

- 作用范围：卡片左侧 72px 预览、侧栏真实头像、账号页顶部的小头像；
- 历史头像缩略图保持固定小圆角，不受滑杆影响；
- 拖动即时生效，不需要点应用；
- 值保存在本机 `localStorage['dsh.account-avatar.radius.v3']`。

宿主侧只有「圆 / 圆角方 / 方」三档，所以跨越档位时（≤10、≥90、中间）会同步一次 `shape`，避免拖动过程中连续请求。

### 历史头像

每次保存都会进历史，最多 **100 张**：

- 点任意一张 = **预选**：卡片左侧预览立刻变成那张，侧栏暂时不动；
- 点 **应用** = 真正换上（预览、侧栏、账号卡一起变）；
- 正在用的那张是实心蓝框，预选的是虚线蓝框；
- 存满 100 张后再存会顶掉**最旧**的一张，当前那张不会被顶掉。

### 批量操作

点历史区右上角 **批量操作**：

- 每张缩略图出现勾选圆圈；
- **全选** / **删除选中 (n)** / **取消**；
- 如果删掉了正在用的那张，会自动退到剩下的最新一张；全删光则回到账号头像。

### 名字

- 默认值跟随账号状态：微信昵称、脱敏手机号，或未登录时的「未登录」；
- 回车或点别处保存，Esc 取消，最长 24 字；
- 清空则回落到默认值；
- 名字只存在本机浏览器，不进账号、不上传。

如果别的插件也在改同一个位置的名字，卡片里会出现橙色提示，本插件会让位。

## 账号状态与显示

| | 未登录 | 登录，未绑微信 | 登录，已绑微信 |
|---|---|---|---|
| **侧栏头像** | 插件自己插入头像位 | 你上传的图 | 你上传的图 |
| **侧栏名字** | 常驻「未登录」 | 自定义名，或脱敏手机号 | 自定义名，或微信昵称 |
| **没上传图时** | 灰色人形图标 | 灰色人形图标 | 微信头像 |
| **`@` 那一行** | 不显示 | 不显示 | 显示 `@昵称` |

换账号时用「脱敏联系方式」做身份指纹识别，缓存会自动失效，不会把上一个账号的名字留在侧栏。

## 与上游 0.2.1 的差异

1. `engines.dsh` 放宽到 `^0.3.0-rc.1`；
2. 状态桥接：0.3 的 `uiSession.sessionStatus` 访问方式变化（会抛异常），改为 try/catch + `child.get('uiSession.sessionStatus')` 兜底，再退回 `ctx.sessions.list` 与 `pendingInteractions`；
3. 设置项：删除独立的「头像」页，改为 portal 进「账号与余额」页；
4. 形状三选一 → 连续圆角滑杆（本地 `radius.v3`，宿主仍存三档 shape）；
5. 右侧 96px「侧栏效果」预览移除，待应用图片直接在左侧 72px 预览中显示；
6. 按钮改为统一描边样式，不依赖品牌色填充（原生主题下曾出现白底白字）；
7. 卡片样式对齐账号页（0.5px 描边、`--dsw-radius-xl`、同一底色）。

## 存放位置

图片和名字只在这台设备上，不上传任何服务器。

- **Host 图库**：`$DSH_HOME/account-avatar/avatars.json`（最多 100 张），通过 `GET/POST /account-avatar/api/state|mutate` 与 `GET /account-avatar/api/image` 读写，三条路由都经过 `connection.requestRejection` 检查；仅在宿主确实挂了 HTTP 路由时使用。
- **浏览器图库**：`localStorage['dsh.account-avatar.library.v1']`。桌面端以自定义 `dsh-app:` 协议加载界面，相对路径的 `/api/...` 无处理器，此时自动落到这里，功能一致。

启动时探测一次 Host 路由，能通就用 Host 图库，否则用浏览器图库。

浏览器里的其他副本：

- `localStorage['dsh.account-avatar.v2']` —— 当前图片
- `localStorage['dsh.account-avatar.radius.v3']` —— 圆角滑杆值
- `localStorage['dsh.account-avatar.shape.v2']` —— 三档形状（与宿主同步用）
- `localStorage['dsh.account-avatar.name.v1']` —— 自定义名字
- `localStorage['dsh.account-avatar.account.v2']` —— 账号身份缓存

每张图存两份：256×256 原图（显示用）和 96×96 缩略图（历史列表用）。

## 已知限制

- 头像靠 `[data-avatar-status]`（或插件自打的 `data-ast-avatar`）上的样式重绘；DSH 若改了账号菜单结构，替换会静默失效。
- 名字靠改写账号位里的文本节点；原生结构变化或别的插件同时写同一位置时会退化。
- 用浏览器图库时，清缓存或换浏览器会丢图和名字；用 Host 图库不会。
- 纯本机个人化：DeepSeek 账号完全没动。

## 开发

```sh
node build.mjs         # 把 src/*.js 拼成 client.js
node build.mjs --check # 校验
```

源码按功能切成 `src/00-bootstrap.js` … `src/80-apply.js` 共 9 段，`build.mjs` 顺序拼接。

## 许可

MIT。原始实现 © LunateTy（[dsh-account-avatar](https://github.com/LunateTy/dsh-account-avatar)）。
