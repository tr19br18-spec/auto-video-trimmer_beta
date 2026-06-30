import sys
import json
import whisper

sys.stdout.reconfigure(encoding='utf-8')

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"subtitles": []}, ensure_ascii=False))
        return

    video_path = sys.argv[1]

    model = whisper.load_model("small")  # 必要なら変更
    result = model.transcribe(video_path, language="ja", word_timestamps=True)

    subtitles = []
    for i, seg in enumerate(result["segments"]):
        subtitles.append({
            "id": i + 1,
            "start": seg["start"],   # 秒
            "end": seg["end"],       # 秒
            "text": seg["text"]
        })

    print(json.dumps({"subtitles": subtitles}, ensure_ascii=False))

if __name__ == "__main__":
    main()
