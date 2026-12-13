import { describe, expect, it } from "vitest";
import { getKeyboardNotesForClef } from "./noteCollection";
import { CLEF_OPTIONS } from "./clef";

const uniqueJaNames = (clef: Parameters<typeof getKeyboardNotesForClef>[0]) =>
  new Set(getKeyboardNotesForClef(clef).map((n) => n.jaName));

describe("getKeyboardNotesForClef", () => {
  it("ト音記号の鍵盤は F3〜C6 の白鍵 19 本", () => {
    const notes = getKeyboardNotesForClef("gClef-keyboard");
    expect(notes).toHaveLength(19);
    expect(notes[0].name).toBe("F3");
    expect(notes.at(-1)?.name).toBe("C6");
    expect(notes.some((n) => n.isBlack)).toBe(false);
  });

  it("ヘ音記号の鍵盤は C2〜G4 の白鍵 19 本", () => {
    const notes = getKeyboardNotesForClef("fClef-chord");
    expect(notes).toHaveLength(19);
    expect(notes[0].name).toBe("C2");
    expect(notes.at(-1)?.name).toBe("G4");
    expect(notes.some((n) => n.isBlack)).toBe(false);
  });

  it("コードの鍵盤は C4〜C6 の 25 本で、黒鍵は 10 本", () => {
    const notes = getKeyboardNotesForClef("chord-name");
    expect(notes).toHaveLength(25);
    expect(notes.filter((n) => n.isBlack)).toHaveLength(10);
  });

  it("音符のモードの鍵盤には、ドからシまでの 7 音がそろっている", () => {
    for (const clef of CLEF_OPTIONS.filter((c) => c !== "chord-name")) {
      expect(uniqueJaNames(clef)).toEqual(new Set(["ド", "レ", "ミ", "ファ", "ソ", "ラ", "シ"]));
    }
  });

  it("コードの鍵盤には、黒鍵を含めて 12 音がそろっている", () => {
    expect(uniqueJaNames("chord-name")).toEqual(
      new Set(["ド", "ド#", "レ", "レ#", "ミ", "ファ", "ファ#", "ソ", "ソ#", "ラ", "シ♭", "シ"]),
    );
  });
});
