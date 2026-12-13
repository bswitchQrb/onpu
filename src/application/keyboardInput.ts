import type { NoteData } from "../domain/note";

// パソコンのキーボードで鍵盤を弾く割り当て（作曲ソフトでよくある並び）。
// 下の段 A S D F G H J が白鍵、上の段 W E T Y U が黒鍵。
// 正誤は音名（jaName）で決まり、オクターブは関係ないので、音名ごとに 1 つのキーを割り当てる。
// 配列の位置ではなく event.code（キーの物理的な位置）で見るので、日本語入力中でも効く。
const KEY_CODE_BY_JA_NAME: Record<string, string> = {
  "ド": "KeyA",
  "ド#": "KeyW",
  "レ": "KeyS",
  "レ#": "KeyE",
  "ミ": "KeyD",
  "ファ": "KeyF",
  "ファ#": "KeyT",
  "ソ": "KeyG",
  "ソ#": "KeyY",
  "ラ": "KeyH",
  "シ♭": "KeyU",
  "シ": "KeyJ",
};

const JA_NAME_BY_KEY_CODE: Record<string, string> = Object.fromEntries(
  Object.entries(KEY_CODE_BY_JA_NAME).map(([jaName, code]) => [code, jaName]),
);

export interface ShortcutKeyEvent {
  code: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  repeat: boolean;
  isComposing: boolean;
}

export type ShortcutAction =
  | { type: "note"; note: NoteData }
  | { type: "reveal" }
  | { type: "next" };

/** 押されたキーを、クイズの操作に読み替える。何もしないキーなら null */
export function resolveShortcut(
  event: ShortcutKeyEvent,
  state: "waiting" | "finished",
  keyboardNotes: NoteData[],
): ShortcutAction | null {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || event.isComposing) {
    return null;
  }

  if (state === "finished") {
    return event.code === "Enter" || event.code === "NumpadEnter" ? { type: "next" } : null;
  }

  if (event.code === "Space") return { type: "reveal" };

  const jaName = JA_NAME_BY_KEY_CODE[event.code];
  if (!jaName) return null;
  // 同じ音名の鍵が複数あるときは、いちばん低いもの（コードの鍵盤なら 4 オクターブ目）
  const note = keyboardNotes.find((n) => n.jaName === jaName);
  return note ? { type: "note", note } : null;
}

/** 鍵の上に出す、対応するキーの文字（"A" など） */
export function getKeyHint(note: NoteData): string | undefined {
  return KEY_CODE_BY_JA_NAME[note.jaName]?.replace("Key", "");
}
