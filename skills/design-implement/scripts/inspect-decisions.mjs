import { readFileSync } from "node:fs";

const text = value => typeof value === "string" && value.trim().length > 0;

function inspect(data) {
  if (data?.schemaVersion !== 1 || !["draft", "approved"].includes(data.status)
      || !Array.isArray(data.decisions)) {
    throw new Error("스튜디오 결과 형식이나 버전을 확인하세요.");
  }
  const project = typeof data.project === "string" ? data.project : data.project?.name;
  if (!text(project)) throw new Error("대상 프로젝트를 확인할 수 없습니다.");

  const applicable = [];
  const deferred = [];
  const seen = new Set();
  for (const item of data.decisions) {
    if (!text(item?.id) || seen.has(item.id) || !text(item.label)
        || typeof item.locked !== "boolean" || typeof item.skipped !== "boolean"
        || typeof item.comment !== "string") {
      throw new Error("항목이 중복되거나 필수 정보가 올바르지 않습니다.");
    }
    const { id, label, choice, comment, locked, skipped } = item;
    seen.add(id);
    if (choice !== null && (!text(choice?.id) || !text(choice.title)
        || typeof choice.description !== "string")) {
      throw new Error(`선택 정보가 올바르지 않습니다. (${id})`);
    }
    if (data.status !== "approved" || skipped || choice === null) {
      const reason = data.status === "draft" ? "초안" : skipped ? "건너뜀" : "선택 없음";
      deferred.push({ id, label, reason });
      continue;
    }
    const picked = Array.isArray(item.shortlist) ? item.shortlist.find(candidate=>candidate?.id===choice.id) : null;
    applicable.push({
      ...(text(picked?.reason) ? { choiceReason:picked.reason } : {}),
      id, label, comment, locked,
      choice: {
        id: choice.id, title: choice.title, description: choice.description,
        ...(text(choice.source) ? { source: choice.source } : {}),
      },
    });
  }
  return { project, status: data.status, applicable, deferred };
}

try {
  if (process.argv.length !== 3) {
    throw new Error("사용법  node inspect-decisions.mjs <design-decisions.json 경로>");
  }
  const raw = readFileSync(process.argv[2], "utf8").replace(/^\uFEFF/, "");
  console.log(JSON.stringify(inspect(JSON.parse(raw)), null, 2));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
