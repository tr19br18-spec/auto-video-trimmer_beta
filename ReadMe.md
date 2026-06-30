# 自動動画切り抜き & 字幕編集アプリ（React + Vite + Node + FFmpeg + Whisper）

このアプリは、動画の切り抜き・字幕生成・字幕編集・字幕焼き込みを一連の流れで行える
デスクトップ向け動画編集ツールです。

- 動画のアップロード
- 指定範囲の切り抜き（高速・音ズレ防止）
- Whisper による字幕生成（Python）
- 字幕編集 UI（React）
- ASS 生成（Python）
- FFmpeg による字幕焼き込み（合体版動画の生成）

開発環境は **frontend（React + Vite）** と **backend（Node + Python）** の 2 つで構成されています。

---

## 📁 フォルダ構成
project-root/
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── generate_ass.py
│   ├── generate_subtitles.py
│   ├── styles.json
│   ├── clips/        # 切り抜き動画・合体版動画の保存先（空フォルダ）
│   │   └── .gitkeep
│   ├── tmp/          # アップロード動画の保存先（空フォルダ）
│   │   └── .gitkeep
│
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── public/       # favicon などの静的ファイル
│   └── src/
│       ├── App.jsx
│       ├── Home.jsx
│       ├── main.jsx
│       ├── index.css
│       ├── video-trimmer/
│       └── subtitle-editor/
│
└── README.md（このファイル）

---

## 🚀 セットアップ手順

### 1. FFmpeg をインストール
動画処理に必要です。  
公式サイトからダウンロードしてください：

https://ffmpeg.org/download.html

※ PATH が通っている必要があります。

### 2. Python の依存関係をインストール
```
cd backend
pip install -r requirements.txt
```

※ Whisper を使うため、Python 3.9+ 推奨。

※ requirements.txt には whisper / torch が含まれています。

### 3. backend のセットアップ
```
cd backend
npm install
npm start
```

サーバーが `localhost:3000` で起動します。

### 4. frontend のセットアップ
```
cd frontend
npm install
npm run dev
```


ブラウザで `localhost:5173` にアクセスします。

---

## 🎬 アプリの使い方

### 1. ホーム画面
- 動画編集を始める  
- 字幕編集を再開する  

### 2. 動画切り抜き（VideoTrimmer）
- 動画をアップロード  
- サムネイルが自動生成  
- スライダーで範囲を指定  
- 「切り抜き実行」で clips に保存  
- Whisper による字幕生成が自動で実行  
- 字幕編集画面へ遷移

### 3. 字幕編集（SubtitleEditor）
- 字幕の編集（開始・終了・テキスト）  
- フォントスタイルの編集  
- 「合体版を保存」で字幕焼き込み動画を生成  
- clips に `final_*.mp4` が保存されます

※画面間の移動はブラウザの戻る／進むボタンか、URL直接編集で行ってください。

---

## 🗑️ 注意：clips / tmp のクリーンアップ

アプリには **自動クリーンアップ機能がありません**。  
不要になった動画ファイルは手動で削除してください。

- `backend/clips/`  
- `backend/tmp/`

---

## 🧩 技術スタック

- **React + Vite**
- **Node.js（Express）**
- **Python（Whisper / ASS 生成）**
- **FFmpeg**
- **React Router**
- **ESLint / Oxlint は未使用**

---

## 📄 ライセンス

MIT License

