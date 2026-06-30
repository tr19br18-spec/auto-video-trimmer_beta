import FontPreview from "./FontPreview";

export default function StyleEditor({ title, config, onChange }) {
  const update = (key, value) => {
    onChange({ [key]: value });
  };

  const rowStyle = {
    display: "grid",
    gridTemplateColumns: "70px auto",
    alignItems: "center",
    gap: "8px",
  };

  return (
    <div
      style={{
        border: "1px solid #444",
        padding: 12,
        borderRadius: 6,
        display: "flex",
        flexDirection: "column",
        gap: 12,
      }}
    >

      {/* スタイル名（固定） */}
      <div>
        <label>スタイル名：</label>
        <input
          type="text"
          value={title}
          readOnly
          style={{
            width: "100%",
            background: "#eee",
            cursor: "not-allowed",
            color: "#666"
          }}
        />
      </div>

{/* フォント名（候補＋自由入力） */}
<div>
  <label>フォント名：</label>

  {/* 候補セレクト */}
  <select
    value={config.font}
    onChange={(e) => update("font", e.target.value)}
    style={{ width: "100%", marginBottom: "6px" }}
  >
    <option value="Noto Sans JP">Noto Sans JP</option>
    <option value="Noto Serif JP">Noto Serif JP</option>
    <option value="Yu Gothic">游ゴシック</option>
    <option value="Yu Mincho">游明朝</option>
    <option value="Hiragino Sans">ヒラギノ角ゴ</option>
    <option value="Hiragino Mincho">ヒラギノ明朝</option>
    <option value="Meiryo">メイリオ</option>
    <option value="Source Han Sans">源ノ角ゴシック</option>
    <option value="Source Han Serif">源ノ明朝</option>
  </select>

  {/* 自由入力 */}
  <input
    type="text"
    value={config.font}
    onChange={(e) => update("font", e.target.value)}
    placeholder="自由入力"
    style={{ width: "100%" }}
  />
</div>

      {/* サイズ */}
      <div style={rowStyle}>
        <label>サイズ：</label>
        <input
          type="number"
          value={config.size}
          onChange={(e) => update("size", Number(e.target.value))}
          style={{ width: "80px" }}
        />
      </div>

      {/* 色 */}
      <div style={rowStyle}>
        <label>色：</label>
        <input
          type="color"
          value={config.color}
          onChange={(e) => update("color", e.target.value)}
          style={{ width: "80px" }}
        />
      </div>

      {/* 縁取り */}
      <div style={rowStyle}>
        <label>縁取り：</label>
        <input
          type="number"
          value={config.outline}
          onChange={(e) => update("outline", Number(e.target.value))}
          style={{ width: "80px" }}
        />
      </div>

      {/* 影 */}
      <div style={rowStyle}>
        <label>影：</label>
        <input
          type="number"
          value={config.shadow}
          onChange={(e) => update("shadow", Number(e.target.value))}
          style={{ width: "80px" }}
        />
      </div>

      {/* プレビュー */}
      <FontPreview config={config} previewText="あ阿Ａ１A1" />
    </div>
  );
}
