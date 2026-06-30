export default function FontPreview({ config, previewText = "あ阿Ａ１A1" }) {

const style = {
  fontFamily: config.font,
  fontSize: config.size,
  color: config.color,
  textShadow: `0 0 ${config.shadow}px black`,
  WebkitTextStroke: `${config.outline}px black`,
  padding: "12px",
  background: "#eee",   // ← 明るくする
  borderRadius: "6px",
  textAlign: "center",
};

  return (
    <div>
      <label>プレビュー</label>
      <div style={style}>{previewText}</div>
    </div>
  );
}
