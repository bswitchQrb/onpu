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
  const note = getHomeOctave(keyboardNotes).find((n) => n.jaName === jaName);
  return note ? { type: "note", note } : null;
}

/**
 * キーを割り当てる 1 オクターブ：鍵盤でいちばん左の「ド」から、次の「ド」の手前まで。
 * 鍵盤全体に文字を出すと「J の右に A」のように並びが崩れるので、この範囲にだけ割り当てる。
 * 正誤は音名で決まるので、どのオクターブで答えても結果は同じ。
 */
function getHomeOctave(keyboardNotes: NoteData[]): NoteData[] {
  const start = keyboardNotes.findIndex((n) => n.jaName === "ド");
  if (start === -1) return [];
  const next = keyboardNotes.findIndex((n, i) => i > start && n.jaName === "ド");
  return keyboardNotes.slice(start, next === -1 ? undefined : next);
}

/** 鍵の上に出す、対応するキーの文字（"A" など）。割り当てのない鍵は undefined */
export function getKeyHint(note: NoteData, keyboardNotes: NoteData[]): string | undefined {
  if (!getHomeOctave(keyboardNotes).includes(note)) return undefined;
  return KEY_CODE_BY_JA_NAME[note.jaName]?.replace("Key", "");
}
