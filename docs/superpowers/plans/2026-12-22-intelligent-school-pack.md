# “智能学派”与正式服卡包调整 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 新增正式服“智能学派”，更新“一念之差”和“重置与决定”，并隐藏正式服“重装上阵”。

**Architecture:** 新卡包使用独立 `pack13.js` 并加入正式服 `PACK_REGISTRY`；旧 `pack5.js` 保留但从正式服注册表移除。数据测试直接通过 `vm` 加载包文件，并用注册表源码切片验证正式服、亚服和时代服边界。

**Tech Stack:** 原生 JavaScript、静态数据包、Node.js `node:test`、`assert`、`vm`。

## Global Constraints

- 仅更新正式服；亚服与时代服文件和注册表保持不变。
- “智能学派”使用键 `pack13`，包含低垂果实、重复劳作、模型训练、子代理。
- “一念之差”用二本“复制中心”替换“焦土策略”。
- “重置与决定”调整为 6 单位、1350 战力。
- “重装上阵”只从正式服注册表移除，`resource/data/pack5.js` 保留。
- 不修改版本号和更新日志。

---

### Task 1: 锁定正式服卡包更新行为

**Files:**
- Create: `tests/official-pack-update.test.js`

**Interfaces:**
- Consumes: `window._packData[packKey]` 数据和 `app.js` 三个注册表。
- Produces: 对新包、替换卡、数值调整、隐藏旧包和服务器隔离的回归约束。

- [x] **Step 1: 写入失败测试**

创建测试文件，加载 `pack13.js`、`pack7.js`、`pack12.js`，并断言：

```js
test('official intelligent school pack contains the confirmed cards', () => {
	assert.deepEqual(loadPack('resource/data/pack13.js', 'pack13'), {
		name: '智能学派',
		cards: [
			{id: '低垂果实', race: 'Terran', level: 1, number: 2, value: 225},
			{id: '重复劳作', race: 'Neutral', level: 2, number: 6, value: 450},
			{id: '模型训练', race: 'Protess', level: 3, number: 1, value: 800},
			{id: '子代理', race: 'Zerg', level: 4, number: 7, value: 1600}
		]
	});
});
```

同一文件还需断言正式服注册表包含 `pack13`、不包含 `pack5`，亚服和时代服注册表不含 `pack13`；`pack7` 包含二本“复制中心”且不含“焦土策略”；`pack12` 的“重置与决定”为 6/1350；亚服与时代服现有相关数据未改变。

- [x] **Step 2: 运行测试确认失败**

Run: `node --test tests/official-pack-update.test.js`

Expected: FAIL，首先报告缺少 `resource/data/pack13.js`。

### Task 2: 实现正式服卡包数据与注册表

**Files:**
- Create: `resource/data/pack13.js`
- Modify: `resource/data/pack7.js`
- Modify: `resource/data/pack12.js`
- Modify: `app.js`

**Interfaces:**
- Produces: 可由记牌器和模拟器动态加载的 `pack13`；正式服注册表用 `pack13` 替换 `pack5`。

- [x] **Step 1: 新增智能学派数据**

```js
window._packData = window._packData || {};
window._packData["pack13"] = {"name":"智能学派","cards":[
{"id":"低垂果实","race":"Terran","level":1,"number":2,"value":225},
{"id":"重复劳作","race":"Neutral","level":2,"number":6,"value":450},
{"id":"模型训练","race":"Protess","level":3,"number":1,"value":800},
{"id":"子代理","race":"Zerg","level":4,"number":7,"value":1600}
]};
```

- [x] **Step 2: 更新现有正式服卡牌**

将 `pack7.js` 的“焦土策略”替换为：

```js
{"id":"复制中心","race":"Terran","level":2,"number":5,"value":1150},
```

将 `pack12.js` 的“重置与决定”改为：

```js
{"id":"重置与决定","race":"Protess","level":4,"number":6,"value":1350},
```

- [x] **Step 3: 更新正式服注册表**

从 `PACK_REGISTRY` 删除 `pack5` 项，并在 `pack12` 后加入：

```js
{key: 'pack13', name: '智能学派', file: 'resource/data/pack13.js'},
```

- [x] **Step 4: 运行目标测试**

Run: `node --test tests/official-pack-update.test.js`

Expected: PASS。

### Task 3: 同步 README 与完整验证

**Files:**
- Modify: `README.md`

**Interfaces:**
- Produces: 与当前数据包注册和文件数量一致的项目说明。

- [x] **Step 1: 更新 README**

- 可选包列表删除 `pack5`、加入 `pack13`。
- 目录树保留 `pack5.js` 并标记为历史保留，新增 `pack13.js`。
- 总脚本数改为 15，总卡牌数改为 164。
- 正式服仍启用 12 个包、152 张卡。
- 核心包表格计数由旧文档的 92 修正为实际的 91。
- 表格将 `pack5.js` 标记为未启用，并新增 `pack13.js | 智能学派 | 4 | 启用`。

- [x] **Step 2: 运行完整验证**

Run: `node --check app.js`

Run: `node --test tests/*.test.js`

Run: `git diff --check`

Expected: 全部状态码为 0，无测试失败。

- [x] **Step 3: 提交实现**

```bash
git add app.js README.md resource/data/pack7.js resource/data/pack12.js resource/data/pack13.js tests/official-pack-update.test.js
git commit -m "data: add intelligent school expansion"
```

### Task 4: 浏览器验收

**Files:**
- No file changes.

**Interfaces:**
- Consumes: 本地静态页面。
- Produces: 正式服和模拟器的可见行为验证记录。

- [x] **Step 1: 验证正式服入口和卡牌**

确认正式服卡包列表包含“智能学派”、不含“重装上阵”，并在记牌器中按种族和等级看到四张新卡。

- [x] **Step 2: 验证模拟器与服务器隔离**

确认模拟器启用“智能学派”后显示四张新卡，亚服卡包列表不含“智能学派”，浏览器控制台无错误。
