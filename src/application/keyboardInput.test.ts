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

  it("文字を出しているオクターブの鍵を返す（ト音記号のファは F3 ではなく F4）", () => {
    expect(resolveShortcut(key("KeyA"), "waiting", gClef)).toEqual({
      type: "note",
      note: gClef.find((n) => n.name === "C4"),
    });
    expect(resolveShortcut(key("KeyF"), "waiting", gClef)).toEqual({
      type: "note",
      note: gClef.find((n) => n.name === "F4"),
    });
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
  const hints = (notes: typeof gClef) => notes.map((n) => `${n.name}:${getKeyHint(n, notes) ?? ""}`);

  it("ト音記号では、ドから始まる 1 オクターブ（C4〜B4）にだけ文字を出す", () => {
    const labeled = hints(gClef).filter((h) => !h.endsWith(":"));
    expect(labeled).toEqual(["C4:A", "D4:S", "E4:D", "F4:F", "G4:G", "A4:H", "B4:J"]);
  });

  it("ヘ音記号では、いちばん左のド（C2〜B2）に文字を出す", () => {
    const fClef = getKeyboardNotesForClef("fClef-keyboard");
    const labeled = hints(fClef).filter((h) => !h.endsWith(":"));
    expect(labeled).toEqual(["C2:A", "D2:S", "E2:D", "F2:F", "G2:G", "A2:H", "B2:J"]);
  });

  it("コードの鍵盤では、C4〜B4 の 12 本に黒鍵も含めて文字を出す", () => {
    const labeled = hints(chord).filter((h) => !h.endsWith(":"));
    expect(labeled).toEqual([
      "C4:A", "C#4:W", "D4:S", "D#4:E", "E4:D", "F4:F",
      "F#4:T", "G4:G", "G#4:Y", "A4:H", "A#4:U", "B4:J",
    ]);
  });
});
