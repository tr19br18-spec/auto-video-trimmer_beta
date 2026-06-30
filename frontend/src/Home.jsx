import { useNavigate } from "react-router-dom";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div style={{ padding: 40 }}>
      <h1>作業メニュー</h1>

      <button
        style={{ display: "block", marginBottom: 20 }}
        onClick={() => navigate("/video-trimmer")}
      >
        動画編集を始める
      </button>

      <button
        style={{ display: "block" }}
        onClick={() => navigate("/subtitle-editor")}
      >
        字幕編集を再開する
      </button>
    </div>
  );
}
