import { useRef, useEffect } from "react";
import { Renderer, Stave, StaveNote, Voice, Formatter, Stem } from "vexflow";
import type { NoteData } from "../../domain/note";
import type { BaseClefType } from "../../domain/clef";
import { toVexFlowClef } from "../../domain/clef";
import { useMediaQuery, WIDE_SCREEN_QUERY } from "../useMediaQuery";

interface StaffProps {
  notes: NoteData[];
  clef: BaseClefType;
}

// NoteData.name ("C4") → VexFlow key ("c/4")
function toVexKey(name: string): string {
  const letter = name.slice(0, -1).toLowerCase();
  const octave = name.slice(-1);
  return `${letter}/${octave}`;
}

export default function Staff({ notes, clef }: StaffProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // PC の幅では一回り大きく描く
  const isWide = useMediaQuery(WIDE_SCREEN_QUERY);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    // 前回の描画をクリア
    el.innerHTML = "";

    // VexFlow は resize() で描画先の要素の幅を書き換える（5.3 からは "240px" のように単位付きで効く）。
    // 外側の要素（幅 100%・中央寄せ）を縮めないように、描画用の要素を中に作って渡す
    const target = document.createElement("div");
    el.appendChild(target);

    const vexClef = toVexFlowClef(clef);
    const scale = isWide ? 2.2 : 1.5;
    const staveWidth = 160;
    const width = staveWidth * scale;
    // スマホの幅（scale 1.5）で高さ 200px になる比率を保つ
    const height = Math.round((200 / 1.5) * scale);

    const renderer = new Renderer(target, Renderer.Backends.SVG);
    renderer.resize(width, height);
    const context = renderer.getContext();
    context.scale(scale, scale);

    // 五線を描画（上に加線がある場合のスペース確保）
    const stave = new Stave(0, 10, staveWidth);
    stave.addClef(vexClef);
    stave.setContext(context);
    stave.draw();

    // 音符を作成（和音は keys 配列に複数指定）
    const keys = notes.map((n) => toVexKey(n.name));
    // B4（第3線）以上なら棒を下向きに
    const highestPosition = Math.max(...notes.map((n) => n.position));
    const stemDirection = highestPosition >= 4 ? Stem.DOWN : Stem.UP;
    const staveNote = new StaveNote({
      keys,
      duration: "q",
      clef: vexClef,
      stemDirection,
    });

    // Voice に追加して描画
    const voice = new Voice({ numBeats: 1, beatValue: 4 });
    voice.setStrict(false);
    voice.addTickables([staveNote]);

    // 五線の中央付近に音符を配置
    new Formatter().joinVoices([voice]).format([voice], 1);
    const noteAreaWidth = staveWidth - stave.getNoteStartX();
    staveNote.setXShift(noteAreaWidth / 2 - 15);

    voice.setStave(stave);
    voice.draw(context);
  }, [notes, clef, isWide]);

  return (
    <div
      ref={containerRef}
      style={{ width: "100%", display: "flex", justifyContent: "center" }}
    />
  );
}
