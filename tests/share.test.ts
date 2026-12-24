import { describe, expect, it } from "vitest";
import { TOOLS } from "@/lib/data";
import { PRESETS, PROJECT_TYPES } from "@/lib/stack/conditions";
import { parseSearch, toSearch } from "@/lib/stack/share";
import { conditions, selection } from "./fixtures";

const parse = (search: string) => parseSearch(search, TOOLS);
const base = toSearch({ conditions: conditions(), selection: selection() });
const change = (key: string, value: string) => {
  const params = new URLSearchParams(base);
  params.set(key, value);
  return parse(params.toString());
};

describe("공유 주소", () => {
  it("만든 주소를 다시 읽으면 같은 값이 나온다", () => {
    const state = {
      conditions: conditions({ capabilities: ["project", "repo", "deploy"], commercial: true, publicRepo: false }),
      selection: selection({ strategy: "evidence", pins: { project: "asana" }, excluded: ["slack", "google-docs"] }),
    };
    expect(parse(toSearch(state))).toEqual({ ok: true, state });
  });

  it("빠른 시작 조건은 모두 올바른 주소가 된다", () => {
    for (const type of PROJECT_TYPES) {
      const state = { conditions: PRESETS[type].conditions, selection: selection() };
      expect(parse(toSearch(state))).toEqual({ ok: true, state });
    }
  });

  it("빈 주소, 다른 형식 버전, 너무 긴 주소를 구분한다", () => {
    expect(parse("")).toEqual({ ok: false, reason: "empty" });
    expect(change("v", "99")).toEqual({ ok: false, reason: "version" });
    expect(parse(`${base}&junk=${"a".repeat(2000)}`)).toEqual({ ok: false, reason: "too_long" });
  });

  it.each([
    ["team", "0"],
    ["team", "-3"],
    ["team", "2.5"],
    ["team", "201"],
    ["team", "1e9"],
    ["budget", "abc"],
    ["budget", ""],
    ["budget", "100000001"],
    ["months", "0"],
    ["type", "<script>"],
    ["fn", ""],
    ["fn", "project.hack"],
    ["biz", "yes"],
    ["s", "best"],
    ["pin", "project_unknown-tool"],
    ["pin", "chat_slack"],
    ["pin", "project_slack"],
    ["pin", "../../etc"],
    ["x", "unknown-tool"],
  ])("잘못된 값 %s=%s는 거절한다", (key, value) => {
    expect(change(key, value)).toEqual({ ok: false, reason: "invalid" });
  });
});
