import json
import os
import sys

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

# -----------------------------
# フロントから渡された JSON を受け取る
# -----------------------------
subtitles_path = sys.argv[1]
styles_path = sys.argv[2]

output_path = os.path.join(BASE_DIR, "auto.ass")


# subtitles_data = json.load(open(subtitles_path, encoding="utf-8"))
# styles_data = json.load(open(styles_path, encoding="utf-8"))


# -----------------------------
# JSON 読み込み
# -----------------------------
def load_json(path):
    with open(path, "r", encoding="utf-8") as f:
        return json.load(f)

# -----------------------------
# 色変換 (#RRGGBB → &H00BBGGRR&)
# -----------------------------
def ass_color(hex_color):
    hex_color = hex_color.lstrip("#")
    r = hex_color[0:2]
    g = hex_color[2:4]
    b = hex_color[4:6]
    # AABBGGRR の形で返す（先頭 00 は不透明）
    return f"&H00{b}{g}{r}&"


# -----------------------------
# 秒 → ASS 時間形式 (0:00:03.73)
# -----------------------------
def to_ass_time(sec):
    sec = float(sec)
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    # 秒は小数第2位まで（問題がなかった頃と同じ）
    return f"{h:d}:{m:02d}:{s:05.2f}"


# -----------------------------
# ASS 生成メイン処理
# -----------------------------
def generate_ass():
    styles = load_json(styles_path)
    subtitles_data = load_json(subtitles_path)
#    subtitles = subtitles_data.get("subtitles", [])　←　古い記述をコメントアウト

    # subtitles_data が list の場合 → そのまま使う
    # dict の場合 → subtitles キーを使う
    if isinstance(subtitles_data, list):
        subtitles = subtitles_data
    else:
        subtitles = subtitles_data.get("subtitles", [])

    lines = []

    # -----------------------------
    # Script Info
    # -----------------------------
    lines.append("[Script Info]")
    lines.append("ScriptType: v4.00+")
    lines.append("PlayResX: 1920")
    lines.append("PlayResY: 1080")
    lines.append("ScaledBorderAndShadow: yes")
    lines.append("")

    # -----------------------------
    # Styles（問題がなかった頃の Format に合わせる）
    # -----------------------------
    lines.append("[V4+ Styles]")
    lines.append(
        "Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, "
        "OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, "
        "ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, "
        "Alignment, MarginL, MarginR, MarginV, Encoding"
    )

    for key, st in styles.items():
        primary = ass_color(st["color"])
        secondary = "&H000000FF"
        outline_col = "&H00000000"
        back_col = "&H64000000"

        style_line = (
            f"Style: {key}, {st['font']}, {st['size']}, {primary}, {secondary}, "
            f"{outline_col}, {back_col}, "
            f"0,0,0,0,100,100,0,0,1,{st['outline']}, {st['shadow']}, "
            f"2,20,20,40,1"
        )
        lines.append(style_line)

    lines.append("")

    # -----------------------------
    # Events（問題がなかった頃の Format / Dialogue に合わせる）
    # -----------------------------
    lines.append("[Events]")
    lines.append(
        "Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"
    )

    for row in subtitles:
        # start/end が空ならスキップ
        if row["start"] == "" or row["end"] == "":
            continue

        start = to_ass_time(row["start"])
        end = to_ass_time(row["end"])
        text = row["text"]
        style = row.get("style", "pattern1")

        event = f"Dialogue: 0,{start},{end},{style},,0,0,0,,{text}"
        lines.append(event)

    # -----------------------------
    # 書き込み
    # -----------------------------
    with open(output_path, "w", encoding="utf-8") as f:
        f.write("\n".join(lines))

    return "auto.ass"


if __name__ == "__main__":
    print(generate_ass())
