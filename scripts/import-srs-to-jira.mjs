#!/usr/bin/env node
/**
 * 从 docs/website-2.0-srs.md 第 6 章读取统一格式的任务，写入 Jira。
 *
 * 用法：
 *   node scripts/import-srs-to-jira.mjs --dry-run
 *   JIRA_EMAIL=... JIRA_API_TOKEN=... node scripts/import-srs-to-jira.mjs
 *
 * 环境变量：
 *   JIRA_BASE_URL   默认 https://shangxin1227.atlassian.net
 *   JIRA_EMAIL      Atlassian 账号邮箱
 *   JIRA_API_TOKEN  Atlassian API token
 *   JIRA_PROJECT    默认 SCRUM
 *   JIRA_BOARD_ID   默认 1
 *   JIRA_ASSIGNEE_ID  经办人 accountId，省略时按「指派」字段搜索
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");
const SRS_PATH = path.join(ROOT, "docs", "website-2.0-srs.md");
const MAP_PATH = path.join(__dirname, "jira-import-map.json");

const BASE_URL = (process.env.JIRA_BASE_URL || "https://shangxin1227.atlassian.net").replace(/\/$/, "");
const PROJECT_KEY = process.env.JIRA_PROJECT || "SCRUM";
const BOARD_ID = Number(process.env.JIRA_BOARD_ID || 1);
const DRY_RUN = process.argv.includes("--dry-run");

const WORK_TYPES = new Set(["管理", "设计", "开发", "测试"]);
const LEVELS = new Set(["Epic", "Story", "Sub-task"]);
const FIELD_KEYS = [
  "层级",
  "父级",
  "冲刺",
  "模块",
  "工作类型",
  "优先级",
  "状态",
  "指派",
  "截止日期",
  "估时",
  "需求",
  "说明",
  "故事",
  "验收",
];

function fail(message) {
  console.error(message);
  process.exit(1);
}

export function parseSrs(markdown) {
  const start = markdown.indexOf("## 6. 敏捷拆解");
  const end = markdown.indexOf("## 7. 需求追踪");
  if (start < 0 || end < 0 || end <= start) {
    fail("SRS 里找不到第 6 章或第 7 章，无法解析任务。");
  }
  const section = markdown.slice(start, end);
  const lines = section.split(/\r?\n/);
  const tasks = [];
  let current = null;

  const flush = () => {
    if (current) tasks.push(current);
    current = null;
  };

  for (const line of lines) {
    const heading = line.match(/^(#{3,5}) ((?:E\d+|S\d+(?:-\d+)?)) (.+)$/);
    if (heading) {
      flush();
      current = {
        depth: heading[1].length,
        id: heading[2],
        title: heading[3].trim(),
        fields: {},
      };
      continue;
    }
    if (!current) continue;
    const field = line.match(/^- ([^:：]+)[:：]\s*(.*)$/);
    if (!field) continue;
    const key = field[1].trim();
    if (!FIELD_KEYS.includes(key)) continue;
    current.fields[key] = field[2].trim();
  }
  flush();
  return tasks;
}

function hoursOf(value) {
  const matched = String(value || "").match(/(\d+(?:\.\d+)?)/);
  if (!matched) fail(`估时无法解析：${value}`);
  return Number(matched[1]);
}

export function validateTasks(tasks) {
  const errors = [];
  const byId = new Map();
  for (const task of tasks) {
    if (byId.has(task.id)) errors.push(`编号重复：${task.id}`);
    byId.set(task.id, task);
    for (const key of ["层级", "父级", "冲刺", "模块", "工作类型", "优先级", "状态", "指派", "截止日期", "估时", "需求"]) {
      if (!task.fields[key]) errors.push(`${task.id} 缺少${key}`);
    }
    if (!LEVELS.has(task.fields["层级"])) errors.push(`${task.id} 层级不是 Epic / Story / Sub-task`);
    if (!WORK_TYPES.has(task.fields["工作类型"])) errors.push(`${task.id} 工作类型不在管理/设计/开发/测试中`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(task.fields["截止日期"] || "")) errors.push(`${task.id} 截止日期不是 YYYY-MM-DD`);
    if (task.fields["层级"] === "Epic" && task.depth !== 3) errors.push(`${task.id} Epic 应该使用三级标题`);
    if (task.fields["层级"] === "Story" && task.depth !== 4) errors.push(`${task.id} Story 应该使用四级标题`);
    if (task.fields["层级"] === "Sub-task" && task.depth !== 5) errors.push(`${task.id} Sub-task 应该使用五级标题`);
  }

  for (const task of tasks) {
    const parentId = task.fields["父级"];
    if (task.fields["层级"] === "Epic") {
      if (parentId !== "无") errors.push(`${task.id} 的父级应该是无`);
      continue;
    }
    const parent = byId.get(parentId);
    if (!parent) {
      errors.push(`${task.id} 的父级 ${parentId} 不存在`);
      continue;
    }
    if (task.fields["层级"] === "Story" && parent.fields["层级"] !== "Epic") {
      errors.push(`${task.id} 的父级不是 Epic`);
    }
    if (task.fields["层级"] === "Sub-task" && parent.fields["层级"] !== "Story") {
      errors.push(`${task.id} 的父级不是 Story`);
    }
    if (task.fields["冲刺"] !== parent.fields["冲刺"]) {
      errors.push(`${task.id} 的冲刺 ${task.fields["冲刺"]} 与父级 ${parent.fields["冲刺"]} 不一致`);
    }
  }

  const sumChildren = (id) =>
    tasks
      .filter((task) => task.fields["父级"] === id)
      .reduce((total, task) => total + hoursOf(task.fields["估时"]), 0);

  for (const task of tasks) {
    if (task.fields["层级"] === "Sub-task") continue;
    const expected = sumChildren(task.id);
    const actual = hoursOf(task.fields["估时"]);
    if (expected !== actual) errors.push(`${task.id} 估时 ${actual}h 不等于子项合计 ${expected}h`);
  }

  if (errors.length) fail(errors.join("\n"));
  return byId;
}

export function jiraSummary(task) {
  const title = task.title.endsWith("。") ? task.title : `${task.title}。`;
  return `【${task.fields["冲刺"]}】【${task.fields["工作类型"]}】${title}`;
}

function requirementLabels(value) {
  return [...new Set((value || "").match(/[A-Z]+-\d+/g) || [])];
}

export function labelsFor(task) {
  return [
    "srs",
    task.id,
    `模块-${task.fields["模块"]}`,
    `类型-${task.fields["工作类型"]}`,
    `冲刺-${task.fields["冲刺"]}`,
    ...requirementLabels(task.fields["需求"]),
  ];
}

function adfParagraphs(lines) {
  return {
    type: "doc",
    version: 1,
    content: lines.filter(Boolean).map((text) => ({
      type: "paragraph",
      content: [{ type: "text", text }],
    })),
  };
}

export function descriptionFor(task, byId) {
  const fields = task.fields;
  const lines = [];
  if (fields["层级"] === "Epic") {
    lines.push(fields["说明"]);
    lines.push(`对应需求：${fields["需求"]}`);
  } else if (fields["层级"] === "Story") {
    lines.push(fields["故事"]);
    lines.push(`验收：${fields["验收"]}`);
    lines.push(`对应需求：${fields["需求"]}`);
  } else {
    const parent = byId.get(fields["父级"]);
    lines.push(task.title.endsWith("。") ? task.title : `${task.title}。`);
    lines.push(`所属故事：${parent.id} ${parent.title}`);
    lines.push(`验收看所属故事：${parent.fields["验收"]}`);
    lines.push(`对应需求：${fields["需求"]}`);
  }
  lines.push("子任务是否完成，只看对应需求的验收条件。");
  return adfParagraphs(lines);
}

function authHeader() {
  const email = process.env.JIRA_EMAIL;
  const token = process.env.JIRA_API_TOKEN;
  if (!email || !token) {
    fail("缺少 JIRA_EMAIL 或 JIRA_API_TOKEN。可以先运行 --dry-run 只检查 SRS。");
  }
  return `Basic ${Buffer.from(`${email}:${token}`).toString("base64")}`;
}

async function jira(pathname, { method = "GET", body } = {}) {
  const response = await fetch(`${BASE_URL}${pathname}`, {
    method,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      Authorization: authHeader(),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await response.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }
  if (!response.ok) {
    const detail = typeof parsed === "string" ? parsed : JSON.stringify(parsed);
    throw new Error(`${method} ${pathname} → ${response.status} ${detail}`);
  }
  return parsed;
}

function pickIssueType(issueTypes, level) {
  const wanted = {
    Epic: ["Epics", "Epic", "长篇故事"],
    Story: ["Story", "故事"],
    "Sub-task": ["Sub-task", "Subtask", "子任务"],
  }[level];
  const found = issueTypes.find((type) => wanted.includes(type.name) || wanted.includes(type.untranslatedName));
  if (!found) {
    const names = issueTypes.map((type) => `${type.name}/${type.untranslatedName || ""}`).join("、");
    throw new Error(`项目里没有${level}对应的工作项类型。现有类型：${names}`);
  }
  return found;
}

async function loadIssueTypes() {
  const project = await jira(`/rest/api/3/project/${PROJECT_KEY}`);
  return project.issueTypes;
}

async function ensureSprints(versionNames) {
  const existing = await jira(`/rest/agile/1.0/board/${BOARD_ID}/sprint?state=active,future,closed`);
  const sprints = existing.values || [];
  const byName = new Map(sprints.map((sprint) => [sprint.name, sprint]));
  const renamePairs = [
    ["V0.0", "SCRUM Sprint 0"],
    ["V1.0", "SCRUM Sprint 1"],
  ];
  for (const [target, legacy] of renamePairs) {
    if (!byName.has(target) && byName.has(legacy)) {
      const sprint = byName.get(legacy);
      const renamed = await jira(`/rest/agile/1.0/sprint/${sprint.id}`, {
        method: "PUT",
        body: { name: target },
      });
      byName.delete(legacy);
      byName.set(target, { ...sprint, ...renamed, name: target });
      console.log(`冲刺改名：${legacy} → ${target}`);
    }
  }

  const goals = {
    "V0.0": "E1 数据与正确性",
    "V1.0": "E2 内容可以读完",
    "V2.0": "E3 搜索、时间轴与主题",
    "V3.0": "E4 可达、联系与发布",
  };
  for (const name of versionNames) {
    if (byName.has(name)) continue;
    const created = await jira("/rest/agile/1.0/sprint", {
      method: "POST",
      body: { name, originBoardId: BOARD_ID, goal: goals[name] || name },
    });
    byName.set(name, created);
    console.log(`已创建冲刺 ${name}（id ${created.id}）`);
  }
  return byName;
}

async function findAccountId(displayName) {
  if (process.env.JIRA_ASSIGNEE_ID) return process.env.JIRA_ASSIGNEE_ID;
  const users = await jira(`/rest/api/3/user/search?query=${encodeURIComponent(displayName)}`);
  const exact = users.find((user) => user.displayName === displayName) || users[0];
  if (!exact) throw new Error(`找不到经办人：${displayName}`);
  return exact.accountId;
}

function fieldIdByName(fields, name) {
  const found = fields.find((field) => field.name === name);
  if (!found) throw new Error(`找不到 Jira 字段：${name}`);
  return found.id;
}

async function findExisting(taskId) {
  const jql = `project = ${PROJECT_KEY} AND labels = "${taskId}" AND labels = srs ORDER BY created ASC`;
  const result = await jira(`/rest/api/3/search/jql?jql=${encodeURIComponent(jql)}&fields=key,summary&maxResults=5`);
  return result.issues || [];
}

function buildFields({ task, byId, issueType, accountId, sprintFieldId, pointsFieldId, sprintId, parentKey }) {
  const fields = {
    project: { key: PROJECT_KEY },
    issuetype: { id: issueType.id },
    summary: jiraSummary(task),
    description: descriptionFor(task, byId),
    assignee: { accountId },
    labels: labelsFor(task),
    [pointsFieldId]: hoursOf(task.fields["估时"]),
    [sprintFieldId]: sprintId,
  };
  if (parentKey) fields.parent = { key: parentKey };
  if (task.fields["层级"] !== "Sub-task") fields.duedate = task.fields["截止日期"];
  if (task.fields["层级"] === "Story") fields.priority = { name: task.fields["优先级"] };
  return fields;
}

async function createOrUpdate(task, context) {
  const parentKey = task.fields["父级"] && task.fields["父级"] !== "无" ? context.keys.get(task.fields["父级"]) : null;
  const existing = await findExisting(task.id);
  const issueType = context.types.get(task.fields["层级"]);
  const sprintId = context.sprints.get(task.fields["冲刺"]).id;
  const fields = buildFields({
    task,
    byId: context.byId,
    issueType,
    accountId: context.accountId,
    sprintFieldId: context.sprintFieldId,
    pointsFieldId: context.pointsFieldId,
    sprintId,
    parentKey,
  });

  let key;
  if (existing.length) {
    key = existing[0].key;
    const { project, issuetype, ...editable } = fields;
    await jira(`/rest/api/3/issue/${key}`, { method: "PUT", body: { fields: editable } });
    console.log(`更新 ${key}  ${task.id}  ${fields.summary}`);
  } else {
    const created = await jira("/rest/api/3/issue", { method: "POST", body: { fields } });
    key = created.key;
    console.log(`创建 ${key}  ${task.id}  ${fields.summary}`);
  }

  if (task.fields["层级"] === "Sub-task" || task.fields["层级"] === "Epic") {
    const extra = {};
    if (task.fields["层级"] === "Sub-task") extra.duedate = task.fields["截止日期"];
    extra.priority = { name: task.fields["优先级"] };
    try {
      await jira(`/rest/api/3/issue/${key}`, { method: "PUT", body: { fields: extra } });
    } catch (error) {
      console.warn(`${key} 未能写入优先级或截止日期：${error.message}`);
    }
  }

  try {
    await jira(`/rest/agile/1.0/sprint/${sprintId}/issue`, {
      method: "POST",
      body: { issues: [key] },
    });
  } catch (error) {
    console.warn(`${key} 未能加入冲刺 ${task.fields["冲刺"]}：${error.message}`);
  }

  context.keys.set(task.id, key);
}

async function importTasks(tasks, byId) {
  const issueTypes = await loadIssueTypes();
  const types = new Map([
    ["Epic", pickIssueType(issueTypes, "Epic")],
    ["Story", pickIssueType(issueTypes, "Story")],
    ["Sub-task", pickIssueType(issueTypes, "Sub-task")],
  ]);
  for (const [level, type] of types) {
    console.log(`层级 ${level} → 工作项类型 ${type.name}（${type.untranslatedName || type.id}）`);
  }

  const versions = [...new Set(tasks.map((task) => task.fields["冲刺"]))];
  const sprints = await ensureSprints(versions);
  const fields = await jira("/rest/api/3/field");
  const accountId = await findAccountId(tasks[0].fields["指派"]);
  const context = {
    byId,
    types,
    sprints,
    accountId,
    sprintFieldId: fieldIdByName(fields, "冲刺"),
    pointsFieldId: fieldIdByName(fields, "Story point estimate"),
    keys: new Map(),
  };

  if (fs.existsSync(MAP_PATH)) {
    const previous = JSON.parse(fs.readFileSync(MAP_PATH, "utf8"));
    for (const [id, key] of Object.entries(previous)) context.keys.set(id, key);
  }

  const order = { Epic: 0, Story: 1, "Sub-task": 2 };
  const sorted = [...tasks].sort((a, b) => order[a.fields["层级"]] - order[b.fields["层级"]]);
  for (const task of sorted) {
    await createOrUpdate(task, context);
  }

  const map = Object.fromEntries(context.keys);
  fs.writeFileSync(MAP_PATH, `${JSON.stringify(map, null, 2)}\n`);
  console.log(`已写入 ${Object.keys(map).length} 条编号对照：${path.relative(ROOT, MAP_PATH)}`);
}

function printDryRun(tasks) {
  const counts = { Epic: 0, Story: 0, "Sub-task": 0 };
  for (const task of tasks) counts[task.fields["层级"]] += 1;
  console.log(`共 ${tasks.length} 条：Epic ${counts.Epic}，Story ${counts.Story}，Sub-task ${counts["Sub-task"]}`);
  console.log("标题示例：");
  for (const task of tasks.filter((item) => ["E1", "S6", "S6-2", "S9-1", "S13-3"].includes(item.id))) {
    console.log(`  ${task.id}  ${jiraSummary(task)}  ${task.fields["估时"]}  截止 ${task.fields["截止日期"]}  父级 ${task.fields["父级"]}`);
  }
}

const invokedDirectly = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (invokedDirectly) {
  const markdown = fs.readFileSync(SRS_PATH, "utf8");
  const tasks = parseSrs(markdown);
  const byId = validateTasks(tasks);
  printDryRun(tasks);
  if (DRY_RUN) {
    console.log("dry-run 通过，未请求 Jira。");
  } else {
    await importTasks(tasks, byId);
  }
}
