import { describe, expect, it } from "vitest";
import { getKeyHint, resolveShortcut, type ShortcutKeyEvent } from "./keyboardInput";
import { getKeyboardNotesForClef } from "../domain/noteCollection";

const key = (code: string, extra: Partial<ShortcutKeyEvent> = {}): ShortcutKeyEvent => ({
  code,
  ctrlKey: false,
  metaKey: false,
  altKey: false,
  repeat: false,
  isComposing: false,
  ...extra,
});

const gClef = getKeyboardNotesForClef("gClef-keyboard");
const chord = getKeyboardNotesForClef("chord-name");

describe("resolveShortcut", () => {
  it("A S D F G H J で、ドからシを答える", () => {
    const codes = ["KeyA", "KeyS", "KeyD", "KeyF", "KeyG", "KeyH", "KeyJ"];
    const answered = codes.map((code) => {
      const action = resolveShortcut(key(code), "waiting", gClef);
      return action?.type === "note" ? action.note.jaName : null;
    });
    expect(answered).toEqual(["ド", "レ", "ミ", "ファ", "ソ", "ラ", "シ"]);
  });

  it("鍵盤にある最初の同じ音を返す", () => {
    const action = resolveShortcut(key("KeyA"), "waiting", gClef);
    expect(action).toEqual({ type: "note", note: gClef.find((n) => n.name === "C4") });
  });

  it("コードの鍵盤では W E T Y U で黒鍵を答え、4 オクターブ目の鍵を返す", () => {
    const names = ["KeyW", "KeyE", "KeyT", "KeyY", "KeyU"].map((code) => {
      const action = resolveShortcut(key(code), "waiting", chord);
      return action?.type === "note" ? action.note.name : null;
    });
    expect(names).toEqual(["C#4", "D#4", "F#4", "G#4", "A#4"]);
  });

  it("黒鍵のない鍵盤では、黒鍵のキーは何もしない", () => {
    expect(resolveShortcut(key("KeyW"), "waiting", gClef)).toBeNull();
  });

  it("Space で答えを見る、Enter で次の問題", () => {
    expect(resolveShortcut(key("Space"), "waiting", gClef)).toEqual({ type: "reveal" });
    expect(resolveShortcut(key("Enter"), "finished", gClef)).toEqual({ type: "next" });
    expect(resolveShortcut(key("NumpadEnter"), "finished", gClef)).toEqual({ type: "next" });
  });

  it("答えが出たあとは音のキーと Space は効かず、答える前は Enter が効かない", () => {
    expect(resolveShortcut(key("KeyA"), "finished", gClef)).toBeNull();
    expect(resolveShortcut(key("Space"), "finished", gClef)).toBeNull();
    expect(resolveShortcut(key("Enter"), "waiting", gClef)).toBeNull();
  });

  it("修飾キーつき、押しっぱなし、日本語入力の変換中は無視する", () => {
    expect(resolveShortcut(key("KeyA", { metaKey: true }), "waiting", gClef)).toBeNull();
    expect(resolveShortcut(key("KeyA", { ctrlKey: true }), "waiting", gClef)).toBeNull();
    expect(resolveShortcut(key("KeyA", { altKey: true }), "waiting", gClef)).toBeNull();
    expect(resolveShortcut(key("KeyA", { repeat: true }), "waiting", gClef)).toBeNull();
    expect(resolveShortcut(key("KeyA", { isComposing: true }), "waiting", gClef)).toBeNull();
  });

  it("割り当てのないキーは無視する", () => {
    expect(resolveShortcut(key("KeyZ"), "waiting", gClef)).toBeNull();
  });
});

describe("getKeyHint", () => {
  it("鍵に対応するキーの文字を返す", () => {
    expect(getKeyHint(gClef.find((n) => n.name === "C5")!)).toBe("A");
    expect(getKeyHint(chord.find((n) => n.name === "A#5")!)).toBe("U");
  });
});
