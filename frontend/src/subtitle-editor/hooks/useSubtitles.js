import { useState } from "react";

export function useSubtitles(initialSubtitles = []) {
  const [subs, setSubs] = useState(initialSubtitles);

  // 行の更新（start, end, text, style など）
  const update = (index, patch) => {
    setSubs((prev) =>
      prev.map((s, i) => (i === index ? { ...s, ...patch } : s))
    );
  };

  // 行の削除
  const remove = (index) => {
    setSubs((prev) => prev.filter((_, i) => i !== index));
  };

  // 行の追加（index の下に追加）
  const add = (index) => {
    const newRow = {
      id: Date.now(), // 一意のID
      start: "",
      end: "",
      text: "",
      style: "pattern1",
    };

    setSubs((prev) => [
      ...prev.slice(0, index + 1),
      newRow,
      ...prev.slice(index + 1),
    ]);
  };

  // 字幕全体の置き換え（JSON 読み込み時など）
  const replaceAll = (newSubs) => {
    setSubs([...newSubs]);
  };

  return {
    subs,
    update,
    remove,
    add,
    replaceAll,
  };
}
