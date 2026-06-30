import { useState, useCallback, useEffect } from "react";
import { useSubtitles } from "./hooks/useSubtitles";
import { useLocation } from "react-router-dom";

import FontSettingsPanel from "./components/FontSettings/FontSettingsPanel";
import SubtitleEditorPanel from "./components/SubtitleEditor/SubtitleEditorPanel";


export default function SubtitleEditor() {
  // -----------------------------
  // ① 字幕スタイル（複数パターン）
  // -----------------------------
  const location = useLocation();
  const { subtitles, clipPath } = location.state || {};

  const [styles, setStyles] = useState({
    pattern1: {
      font: "Noto Sans JP",
      size: 48,
      color: "#ffffff",
      outline: 4,
      shadow: 2,
    },
    pattern2: {
      font: "Noto Sans JP",
      size: 48,
      color: "#ffff00",
      outline: 4,
      shadow: 2,
    },
    pattern3: {
      font: "Noto Sans JP",
      size: 48,
      color: "#ff0000",
      outline: 4,
      shadow: 2,
    },
  });

  // -----------------------------
  // ② 字幕データ（useSubtitles）
  // -----------------------------
  const { subs, update, remove, add, replaceAll } = useSubtitles([]);

useEffect(() => {
  if (!subtitles) return;

  // 初回だけ subs をセットする
  replaceAll(subtitles.map(s => ({ ...s })));
}, []);   // ← subtitles を依存配列から外す


  // -----------------------------
  // ④ 字幕 JSON の保存（C3）
  // -----------------------------
  const saveSubtitles = useCallback(async () => {
    // ① 空行チェック
    const emptyRows = subs.filter(
      (row) =>
        row.start === "" ||
        row.end === "" ||
        row.text.trim() === ""
    );

    if (emptyRows.length > 0) {
      const ok = window.confirm(
        `⚠ 空の字幕行が ${emptyRows.length} 件あります。\n` +
        `このまま保存すると ASS 生成で無視されます。\n\n` +
        `それでも保存しますか？`
      );
      if (!ok) return;
    }

    // ② 時間重複チェック
    const overlaps = [];
    for (let i = 0; i < subs.length; i++) {
      for (let j = i + 1; j < subs.length; j++) {
        const a = subs[i];
        const b = subs[j];

        if (
          a.start !== "" &&
          a.end !== "" &&
          b.start !== "" &&
          b.end !== "" &&
          !(a.end <= b.start || b.end <= a.start)
        ) {
          overlaps.push([i, j]);
        }
      }
    }

    if (overlaps.length > 0) {
      const ok = window.confirm(
        `⚠ 字幕の時間が重複している行が ${overlaps.length} 件あります。\n` +
        `重複した行は同時に表示される可能性があります。\n\n` +
        `それでも保存しますか？`
      );
      if (!ok) return;
    }

  // ③ 保存処理
  try {
    await fetch("/subtitles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        subtitles: subs,
      }),
    });
    console.log("字幕保存完了");
  } catch (err) {
    console.error("字幕保存に失敗:", err);
  }
}, [subs]);


  // -----------------------------
  // ④-2 フォントスタイル の保存（C3）
  // -----------------------------
  const saveStyles = useCallback(async () => {
    try {
      await fetch("/styles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(styles),
      });
      console.log("スタイル保存完了");
    } catch (err) {
      console.error("スタイル保存に失敗:", err);
    }
  }, [styles]);


  // -----------------------------
  // 動画合体版保存処理
  // -----------------------------
const saveFinal = async () => {
//  setLoadingMessage("合体版を保存中…");

  const res = await fetch("http://localhost:3000/save-final", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      clipPath,
      subtitles: subs,   // ← 必須
      styles: styles     // ← 必須
    })
  });

  const data = await res.json();
//  setLoadingMessage("");

  console.log("合体版保存完了:", data.output);
};




  // -----------------------------
  // ⑥ UI 組み込み（C1）
  // -----------------------------
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "300px 1fr",
        height: "100vh",
      }}
    >
      {/* 左：フォント設定 */}
      <div
        style={{
          borderRight: "1px solid #ccc",
          padding: 16,
          overflowY: "auto",
          textAlign: "left",
        }}
      >
        <h2>フォント設定</h2>

        <FontSettingsPanel
          styles={styles}
          onChange={(newStyles) => setStyles(newStyles)}
        />

        <hr style={{ margin: "20px 0" }} />

        <button onClick={saveStyles} style={{ width: "100%", marginBottom: 8 }}>
          スタイルを保存
        </button>

        <button onClick={saveSubtitles} style={{ width: "100%", marginBottom: 8 }}>
          字幕を保存
        </button>

        <button onClick={saveFinal}>合体版を保存</button>

      </div>

      {/* 右：字幕編集 */}
      <div
        style={{
          padding: 16,
          overflowY: "auto",
        }}
      >
        <h2>字幕編集</h2>

        <div style={{ padding: 8, background: "#eee", marginBottom: 16 }}>
          <div>クリップ: {clipPath}</div>
        </div>

        <SubtitleEditorPanel
          subtitles={subs}
          onUpdate={update}
          onDelete={remove}
          onAdd={add}
          styles={styles} // ← 字幕行で style 選択に使う
        />
      </div>
    </div>
  );
}
