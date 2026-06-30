import express from "express";
import fs from "fs";
import cors from "cors";
import path from "path";
import { fileURLToPath } from "url";
import { exec } from "child_process";
import multer from "multer";

console.log("=== server.js LOADED ===");

// ESM 用の __dirname 定義
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
app.use(cors());
app.use(express.json());

// ★【修正1】生成されたクリップ動画をブラウザからアクセス可能にする設定
app.use("/clips", express.static(path.join(__dirname, "clips")));

// 各ファイルのパス
const stylesPath = path.join(__dirname, "styles.json");
const subtitlesPath = path.join(__dirname, "subtitles.json");










// ===============================
// ① 字幕スタイル API
// ===============================
app.get("/styles", (req, res) => {
  try {
    const json = JSON.parse(fs.readFileSync(stylesPath, "utf-8"));
    res.json(json);
  } catch (err) {
    res.status(500).json({ error: "Failed to read styles.json" });
  }
});

app.post("/styles", (req, res) => {
  try {
    fs.writeFileSync(stylesPath, JSON.stringify(req.body, null, 2));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to write styles.json" });
  }
});


// ===============================
// ② 字幕データ API
// ===============================
app.get("/subtitles", (req, res) => {
  try {
    const json = JSON.parse(fs.readFileSync(subtitlesPath, "utf-8"));
    res.json(json);
  } catch (err) {
    res.json({ subtitles: [] });
  }
});

app.post("/subtitles", (req, res) => {
  try {
    fs.writeFileSync(subtitlesPath, JSON.stringify(req.body, null, 2));
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: "Failed to write subtitles.json" });
  }
});



// ===============================
// ③ ASS 生成 API（エンドポイント名を変更）
// ===============================
// ❌ 修正前: app.post("/generate-ass", (req, res) => {
// 💡 修正後:
app.post("/save-final", (req, res) => {
  const scriptPath = path.join(__dirname, "generate_ass.py");
  const { clipPath, subtitles, styles } = req.body;

  // 一時ファイルに JSON を保存
  const tmpSub = path.join(__dirname, "tmp_subtitles.json");
  const tmpStyle = path.join(__dirname, "tmp_styles.json");

  fs.writeFileSync(tmpSub, JSON.stringify(subtitles));
  fs.writeFileSync(tmpStyle, JSON.stringify(styles));

  // ASS 生成
  const cmd = `python "${scriptPath}" "${tmpSub}" "${tmpStyle}"`;

  exec(cmd, async (error, stdout, stderr) => {
    if (error) {
      console.error("ASS生成エラー:", error);
      return res.status(500).json({ error: "Failed to generate ASS" });
    }

    const assPath = path.join(__dirname, stdout.trim());
    console.log("ASS生成完了:", assPath);

    // ★★★ ここが消えていた：字幕焼き込み ffmpeg ★★★
    const absoluteClipPath = path.join(__dirname, clipPath.replace("/clips/", "clips/"));
    const finalPath = path.join(__dirname, "clips", `final_${Date.now()}.mp4`);

    // ASSファイルの絶対パスの \ を / に置換し、さらにコロン : をエスケープする
    const safeAssPath = assPath.replace(/\\/g, "/");

    // コマンドを組み立てる（-vf ass= の中身には safeAssPath を使う）
    const ffmpegCmd = `ffmpeg -y -i "${absoluteClipPath}" -vf ass=auto.ass "${finalPath}"`;

//    const ffmpegCmd = `ffmpeg -y -i "${absoluteClipPath}" -vf ass="${assPath}" "${finalPath}"`;

    console.log("字幕焼き込み FFmpeg:", ffmpegCmd);

    exec(ffmpegCmd, (err) => {
      if (err) {
        console.error("合体版保存エラー:", err);
        return res.status(500).json({ error: "Failed to save final video" });
      }

      console.log("合体版保存完了:", finalPath);
      res.json({ ok: true, output: `/clips/${path.basename(finalPath)}` });
    });
  });
});


// ===============================
// ③ ASS 生成 API（字幕データを直接受け取る方式）
// ===============================
// app.post("/generate-ass", (req, res) => {
//   const scriptPath = path.join(__dirname, "generate_ass.py");
// 
//   // フロントから送られてきた字幕とスタイル
//   const subtitlesJson = JSON.stringify(req.body.subtitles);
//   const stylesJson = JSON.stringify(req.body.styles);
// 
//   // Python に JSON を引数として渡す
//   const cmd = `python "${scriptPath}" '${subtitlesJson}' '${stylesJson}'`;
// 
//   exec(cmd, (error, stdout, stderr) => {
//    console.log("Whisper 出力:", stdout);  // ← ここ
//    if (error) {
//       console.error("ASS生成エラー:", error);
//       console.error(stderr);
//       return res.status(500).json({ error: "Failed to generate ASS" });
//     }
// 
//     const assPath = stdout.trim();
//     console.log("ASS生成完了:", assPath);
// 
//     res.json({ ok: true, output: assPath });
//   });
// });





// ===============================
// ③ ASS 生成 API
// ===============================
// app.post("/generate-ass", (req, res) => {
//   const scriptPath = path.join(__dirname, "generate_ass.py");
// 
//   exec(`python "${scriptPath}"`, (error, stdout, stderr) => {
//     if (error) {
//       console.error("ASS生成エラー:", error);
//       return res.status(500).json({ error: "Failed to generate ASS" });
//     }
// 
//     const assPath = stdout.trim(); 
// 
//     console.log("ASS生成完了:", assPath);
//     res.json({ ok: true, output: assPath });  // ← stdout ではなく assPath を返す
//   });
// });


// ===============================
// ④ 動画クリップ生成 API
// ===============================
app.post("/api/clip", (req, res) => {
  const { sourcePath, startSec, endSec } = req.body;

  const outputDir = path.join(__dirname, "clips");
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const clipId = `clip-${Date.now()}`;
  const outputPath = path.join(outputDir, `${clipId}.mp4`);

  const duration = endSec - startSec;
  
  // ★【修正3】音ズレ防止と高速化のため、-ss を -i の前に配置
  const cmd = `ffmpeg -y -ss ${startSec} -i "${sourcePath}" -t ${duration} -c copy "${outputPath}"`;

  console.log("FFmpeg 実行:", cmd);

  exec(cmd, (error, stdout, stderr) => {
    if (error) {
      console.error("FFmpeg エラー:", error);
      return res.status(500).json({ error: "FFmpeg failed" });
    }

    console.log("FFmpeg 完了:", outputPath);
    const publicPath = `/clips/${clipId}.mp4`;

    res.json({
      clipId,
      clipPath: publicPath
    });
  });
});


// ===============================
// ⑤ 動画アップロード API
// ===============================

// ★【修正2】アップロードされた動画が拡張子を保持して保存されるように変更
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = path.join(__dirname, "tmp");
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${Math.random().toString(36).substring(2, 7)}${ext}`);
  }
});
const upload = multer({ storage: storage });

app.post("/api/upload", upload.single("video"), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "ファイルがありません" });
  }

  const savedPath = req.file.path; // backend/tmp/xxxxxx.mp4 のようになる
  console.log("アップロード完了:", savedPath);

  res.json({ path: savedPath });
});


// ===============================
// ⑥ 動画トリム（切り抜き）API
// ===============================
app.post("/api/trim", async (req, res) => {

  console.log("=== /api/trim 受信 ===");
  console.log("req.body:", req.body);

  const { path: inputPath, start, end } = req.body;

  if (!inputPath) {
    return res.status(400).json({ error: "inputPath がありません" });
  }

  const ext = path.extname(inputPath);
  const base = path.basename(inputPath, ext);
  const outputDir = path.join(__dirname, "clips");

  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, `${base}_clip_${start}_${end}${ext}`);

  const cmd = `ffmpeg -y -i "${inputPath}" -ss ${start} -to ${end} -c copy "${outputPath}"`;

  console.log("FFmpeg 実行:", cmd);

  exec(cmd, (err) => {
    if (err) {
      console.error("FFmpeg エラー:", err);
      return res.status(500).json({ error: "trim failed" });
    }

    console.log("FFmpeg 完了:", outputPath);

    res.json({
      outputPath: `/clips/${path.basename(outputPath)}`
    });
  });
});


// ===============================
// ⑦ 字幕生成 API（SRT 抽出）
// ===============================
app.post("/api/generate-subtitles", (req, res) => {
  const { clipPath } = req.body;

  if (!clipPath) {
    return res.status(400).json({ error: "clipPath がありません" });
  }

  const absoluteClipPath = path.join(__dirname, clipPath.replace("/clips/", "clips/"));
  const scriptPath = path.join(__dirname, "generate_subtitles.py");

  const cmd = `python "${scriptPath}" "${absoluteClipPath}"`;

  console.log("Whisper 字幕生成:", cmd);

  exec(cmd, (err, stdout, stderr) => {
    if (err) {
      console.error("Whisper 字幕生成エラー:", err);
      console.error("stderr:", stderr);
      return res.status(500).json({ error: "字幕生成に失敗しました" });
    }

    try {
      const json = JSON.parse(stdout);
      res.json(json); // { subtitles: [...] }
    } catch (e) {
      console.error("字幕JSONのパースに失敗:", e);
      return res.status(500).json({ error: "字幕JSONのパースに失敗しました" });
    }
  });
});


// ===============================
// ⑧ 合体版保存（動画＋字幕焼き込み）
// ===============================
app.post("/save-final", async (req, res) => {
  const { clipPath } = req.body;

  if (!clipPath) {
    return res.status(400).json({ error: "clipPath がありません" });
  }

  try {
    // ① ASS生成（既存の generate-ass を呼ぶ）
    const assRes = await fetch("http://localhost:3000/generate-ass", {
      method: "POST"
    });
    const assData = await assRes.json();
    const assPath = assData.output.trim();  // ← ASSファイルの絶対パス

    // ② ffmpeg で字幕焼き込み
    const absoluteClipPath = path.join(__dirname, clipPath.replace("/clips/", "clips/"));
    const outputPath = path.join(__dirname, "clips", `final_${Date.now()}.mp4`);

    const cmd = `ffmpeg -y -i "${absoluteClipPath}" -vf ass="${assPath}" "${outputPath}"`;
    console.log("字幕焼き込み FFmpeg:", cmd);

    await new Promise((resolve, reject) => {
      exec(cmd, (err) => {
        if (err) reject(err);
        else resolve();
      });
    });

    // ③ 完了
    res.json({
      ok: true,
      output: `/clips/${path.basename(outputPath)}`
    });

  } catch (err) {
    console.error("合体版保存エラー:", err);
    res.status(500).json({ error: "合体版保存に失敗しました" });
  }
});



// サーバー起動
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
