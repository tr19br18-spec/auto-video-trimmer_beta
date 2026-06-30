// src/video-trimmer/VideoTrimmer.jsx
import { useRef, useEffect, useState, useMemo } from "react";
import "./videoTrimmer.css";
import { useNavigate } from "react-router-dom";

export default function VideoTrimmer() {



// キャプチャ読み込み

const [file, setFile] = useState(null)
const [duration, setDuration] = useState(0)

// ★ ref
const videoInputRef = useRef(null);
const videoRef = useRef(null)
const navigate = useNavigate();


// ★ state
const [startSec, setStartSec] = useState(0);
const [endSec, setEndSec] = useState(0);
const [loadingMessage, setLoadingMessage] = useState("");


// 表示UIロジック周り
const [thumbnails, setThumbnails] = useState([]);
const [activeThumbTime, setActiveThumbTime] = useState(null);


// ------------------------------
// ハンドルUpload（なんの作業だろう）
// ------------------------------
const handleUpload = async (e) => {
  setLoadingMessage("動画読み込み中…");  // ★開始

  const file = e.target.files[0];
  if (!file) return;

  const form = new FormData();
  form.append("video", file);

  const uploadRes = await fetch("http://localhost:3000/api/upload", {
    method: "POST",
    body: form
  });

  const uploadData = await uploadRes.json();
  window.currentUploadedVideoPath = uploadData.path;

  const url = URL.createObjectURL(file);
  videoRef.current.src = url;

  setLoadingMessage("");  // ★終了

};


// ------------------------------
// ファイル読み込みボタン
// ------------------------------
// ① ファイル選択　はハンドルUploadに吸収されたっぽいので削除

// ② file が変わったら video.src をセット
useEffect(() => {
  if (!file) return
  const url = URL.createObjectURL(file)
  videoRef.current.src = url
}, [file])

// ③ 動画読み込み完了イベント
useEffect(() => {
  const video = videoRef.current
  if (!video) return

}, [])



// ------------------------------
// React 版サムネ生成ロジック
// ------------------------------


async function captureFrame(video, time) {
  return new Promise((resolve) => {
    video.currentTime = time

    video.onseeked = () => {
      const canvas = document.createElement("canvas")
      canvas.width = 120
      canvas.height = 68
      const ctx = canvas.getContext("2d")
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      resolve(canvas.toDataURL("image/jpeg", 0.6))
    }
  })
}

async function generateThumbnails(video) {
  setLoadingMessage("サムネイル生成中…");  // ★開始

  const duration = video.duration
  const interval = 100   // 100秒ごと
  const times = []

  for (let t = 0; t <= duration; t += interval) {
    times.push(t)
  }

  const result = []

  for (const t of times) {
    const url = await captureFrame(video, t)
    result.push({ time: t, url })
  }

  setThumbnails(result)

  setLoadingMessage("");  // ★終了

}



// ------------------------------
// React 版サムネ表示ロジック
// ------------------------------

useEffect(() => {
  const video = videoRef.current
  if (!video) return

  video.onloadedmetadata = () => {
    setDuration(Math.floor(video.duration))
    generateThumbnails(video)
  }
}, [])


// ------------------------------
// React 版スライダー塗りつぶし表示ロジック
// ------------------------------
const fillStyle = useMemo(() => {
  if (duration === 0) return {};

  const min = 0;
  const max = duration;

  const startPercent = ((startSec - min) / (max - min)) * 100;
  const endPercent = ((endSec - min) / (max - min)) * 100;

  return {
    left: `${startPercent}%`,
    right: `${100 - endPercent}%`
  };
}, [startSec, endSec, duration]);

// ------------------------------
// React 版サムネハイライト表示ロジック
// ------------------------------

useEffect(() => {
  if (thumbnails.length === 0) return;

  let nearest = null;
  let minDiff = Infinity;

  for (const item of thumbnails) {
    const diff = Math.abs(item.time - startSec);
    if (diff < minDiff) {
      minDiff = diff;
      nearest = item;
    }
  }

  if (nearest) {
    setActiveThumbTime(nearest.time);
  }
}, [startSec, thumbnails]);

// ------------------------------
// React 版スライダースタートエンド制御ロジック
// ------------------------------
useEffect(() => {
  if (startSec > endSec) {
    setEndSec(startSec);
  }
}, [startSec]);

useEffect(() => {
  if (endSec < startSec) {
    setStartSec(endSec);
  }
}, [endSec]);

// ------------------------------
// React 版時刻フォーマット表示ロジック
// ------------------------------
function formatTime(sec) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = sec % 60;

  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}


// ------------------------------
// 指定範囲のみプレビュー機能
// ------------------------------

const handleRangePreview = () => {
  const video = videoRef.current;
  if (!video) return;

  // 開始位置へ移動
  video.currentTime = startSec;

  // 再生開始
  video.play();
};

useEffect(() => {
  const video = videoRef.current;
  if (!video) return;

  const onTimeUpdate = () => {
    if (video.currentTime >= endSec) {
      video.pause();
    }
  };

  video.addEventListener("timeupdate", onTimeUpdate);

  return () => {
    video.removeEventListener("timeupdate", onTimeUpdate);
  };
}, [endSec]);

  
// ------------------------------
// 指定箇所切り抜きロジック
// ------------------------------
async function handleTrim() {
  setLoadingMessage("切り抜き中…");

console.log("=== trim リクエスト送信 ===");
console.log("path:", window.currentUploadedVideoPath);
console.log("start:", startSec);
console.log("end:", endSec);

  const trimRes = await fetch("http://localhost:3000/api/trim", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      path: window.currentUploadedVideoPath,
      start: startSec,
      end: endSec
    })
  });

  const trimData = await trimRes.json();

  setLoadingMessage("");
  console.log("切り抜き完了:", trimData.outputPath);


// ★ Whisper 字幕生成

setLoadingMessage("字幕生成中…"); 

const subRes = await fetch("http://localhost:3000/api/generate-subtitles", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    clipPath: trimData.outputPath
  })
});

const subData = await subRes.json();

setLoadingMessage("");

console.log("字幕生成完了:", subData);

// 字幕編集 UI に渡す
navigate("/subtitle-editor", {
  state: {
    subtitles: subData.subtitles,
    clipPath: trimData.outputPath
  }
});

}

// ★★★ ここから return（UI） ★★★
return (
  <div id="app" style={{ padding: "20px" }}>

    {/* ------------------------------
        基本 UI
    ------------------------------ */}
    <video id="videoPreview" controls width="480" ref={videoRef} />

    <div id="loadingMessage" style={{ fontSize: "14px", color: "#0052cc", fontWeight: "bold" }}>{loadingMessage}</div>
    {/* -------　メッセージフォントの設定：  color: #0052cc; コバルトブルー  ------- */}



<input
  id="videoInput"
  type="file"
  accept="video/*"
  ref={videoInputRef}
  onChange={handleUpload}
/>


    {/* ------------------------------
        React 版サムネ表示 UI（1 回に統合）
    ------------------------------ */}
    <div id="thumbnails" className="thumbnails">
      {thumbnails.map((item, i) => (
        <img
          key={i}
          src={item.url}
          data-time={item.time}
          width={160}
          className={item.time === activeThumbTime ? "thumbnail-active" : ""}
        />
      ))}
    </div>


    <div className="slider-title">Trim Range</div>


    {/* ------------------------------
        React 版スライダー UI（1 回に統合）
    ------------------------------ */}
    <div className="range-slider">
      <span className="current-start">{formatTime(startSec)}</span>

      <div className="slider-track">
        <div className="slider-range" style={fillStyle}></div>

        <input
          type="range"
          min={0}
          max={duration}
          value={startSec}
          onChange={(e) => setStartSec(Number(e.target.value))}
        />

        <input
          type="range"
          min={0}
          max={duration}
          value={endSec}
          onChange={(e) => setEndSec(Number(e.target.value))}
        />
      </div>

      <span className="current-end">{formatTime(endSec)}</span>
    </div>

    {/* ------------------------------
        時刻入力 UI
    ------------------------------ */}
  <div className="time-inputs">
    <label>
      Start time:
      <input id="startTime" type="number" value={startSec} readOnly />
    </label>

    <label>
      Clip length:
      <input id="clipLength" type="number" value={endSec - startSec} readOnly />
    </label>

    <label>
      End time:
      <input id="endTime" type="number" value={endSec} readOnly />
    </label>

  </div>

    <button id="previewRangeBtn" onClick={handleRangePreview}>選択範囲プレビュー</button>

    <button onClick={handleTrim}>切り抜き実行</button>

    <button
      id="goToSubtitleEditor"
      onClick={() => navigate("/subtitle-editor")}
    >
      字幕編集へ
    </button>


{/* ------------------------------
    モーダルで待ち画面表示
------------------------------ */}
{loadingMessage && (
  <div className="modal-overlay">
    <div className="modal-content">
      {loadingMessage}
    </div>
  </div>
)}



</div>
);

}
