export default function SubtitleEditorPanel({
  subtitles,
  onUpdate,
  onDelete,
  onAdd,
  styles,
}) {
  const inputStyle = {
    height: "32px",
    padding: "4px 6px",
    fontSize: "14px",
    boxSizing: "border-box",
    textAlign: "right", // ← 数値右揃え
  };

  const textInputStyle = {
    height: "32px",
    padding: "4px 6px",
    fontSize: "14px",
    boxSizing: "border-box",
    textAlign: "left",
  };

  const formatTime = (num) => Number(num).toFixed(3);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
      {/* ヘッダー行 */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "80px 80px 1fr 100px 120px",
          gap: "8px",
          fontWeight: "bold",
          paddingBottom: "4px",
          borderBottom: "1px solid #ccc",
        }}
      >
        <div>開始</div>
        <div>終了</div>
        <div>テキスト</div>
        <div>スタイル</div>
        <div>操作</div>
      </div>

      {/* 字幕行 */}
      {subtitles.map((row, i) => (
        <div
          key={i}
          style={{
            display: "grid",
            gridTemplateColumns: "80px 80px 1fr 100px 120px",
            gap: "8px",
            alignItems: "center",
          }}
        >
          {/* 開始 */}
          <input
            type="number"
            value={row.start}
            onChange={(e) =>
              onUpdate(i, { ...row, start: Number(e.target.value) })
            }
            style={inputStyle}
          />

          {/* 終了 */}
          <input
            type="number"
            value={row.end}
            onChange={(e) =>
              onUpdate(i, { ...row, end: Number(e.target.value) })
            }
            style={inputStyle}
          />

          {/* テキスト（短文前提なので1行） */}
          <input
            type="text"
            value={row.text}
            onChange={(e) => onUpdate(i, { ...row, text: e.target.value })}
            style={textInputStyle}
          />

          {/* スタイル選択 */}
          <select
            value={row.style || "pattern1"}
            onChange={(e) => onUpdate(i, { ...row, style: e.target.value })}
            style={textInputStyle}
          >
            {Object.keys(styles).map((key) => (
              <option key={key} value={key}>
                {key}
              </option>
            ))}
          </select>

          {/* 削除 + 追加（flexで均等配置） */}
          <div style={{ display: "flex", gap: "6px", width: "100%" }}>
            <button
              onClick={() => onDelete(i)}
              style={{
                flex: 1,
                height: "32px",
                fontSize: "14px",
                whiteSpace: "nowrap",
              }}
            >
              削除
            </button>
            <button
              onClick={() => onAdd(i)}
              style={{
                flex: 1,
                height: "32px",
                fontSize: "14px",
              }}
            >
              ＋
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
