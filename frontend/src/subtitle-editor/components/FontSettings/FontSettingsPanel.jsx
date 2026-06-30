import StyleEditor from "./StyleEditor";
export default function FontSettingsPanel({ styles, onChange }) {
  const updateStyle = (key, patch) => {
    const updated = { ...styles, [key]: { ...styles[key], ...patch } };
    onChange(updated);
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "24px",
        textAlign: "left",   // ← これが重要！
      }}
    >
      <h2>フォント設定</h2>

      {Object.keys(styles).map((styleKey) => (
        <StyleEditor
          key={styleKey}
          title={styleKey}
          config={styles[styleKey]}
          onChange={(patch) => updateStyle(styleKey, patch)}
        />
      ))}
    </div>
  );
}
