import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getToken, setToken } from "../infrastructure/apiClient";
import { loadMe } from "./loadMe";

const respond = (status: number, body: unknown) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

beforeEach(() => {
  const store = new Map<string, string>();
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => store.set(key, value),
    removeItem: (key: string) => store.delete(key),
  });
  setToken("token");
});

afterEach(() => vi.unstubAllGlobals());

describe("loadMe", () => {
  it("成功したらユーザーを返す", async () => {
    const user = { id: 1, loginId: "taro", nickname: "たろう" };
    respond(200, user);
    expect(await loadMe()).toEqual({ kind: "ok", user });
    expect(getToken()).toBe("token");
  });

  it.each([400, 401, 403])("API が %i を返したら、トークンを消す", async (status) => {
    respond(status, {});
    expect(await loadMe()).toEqual({ kind: "unauthorized" });
    expect(getToken()).toBeNull();
  });

  it.each([404, 429, 500, 502, 503])("API が %i を返しても、トークンは残す", async (status) => {
    respond(status, {});
    expect(await loadMe()).toEqual({ kind: "unavailable" });
    expect(getToken()).toBe("token");
  });

  it.each([
    ["Chrome", "Failed to fetch"],
    ["Safari", "Load failed"],
    ["Firefox", "NetworkError when attempting to fetch resource."],
  ])("通信に失敗しても、トークンは残す（%s）", async (_browser, message) => {
    vi.stubGlobal("fetch", vi.fn(async () => { throw new TypeError(message); }));
    expect(await loadMe()).toEqual({ kind: "unavailable" });
    expect(getToken()).toBe("token");
  });
});
