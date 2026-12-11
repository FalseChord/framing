#!/usr/bin/env python3
"""Stop hook: block a reply that is mostly not Chinese and ask for a rewrite.

The user has had to ask "中文？" repeatedly after replies drifted into English
following long tool-heavy stretches. This checks the last assistant message's
prose (code blocks, inline code and URLs removed) and, if English letters
clearly outweigh CJK characters, blocks the stop with a rewrite request.
"""
import json
import re
import sys

payload = json.load(sys.stdin)
# Already blocked once this turn — let it stop rather than loop.
if payload.get("stop_hook_active"):
    sys.exit(0)

text = payload.get("last_assistant_message") or ""
if not text:
    path = payload.get("transcript_path")
    try:
        with open(path, encoding="utf-8") as f:
            lines = f.readlines()
    except (OSError, TypeError):
        sys.exit(0)
    for line in reversed(lines):
        try:
            entry = json.loads(line)
        except json.JSONDecodeError:
            continue
        if entry.get("type") != "assistant":
            continue
        content = entry.get("message", {}).get("content", [])
        parts = [c.get("text", "") for c in content if isinstance(c, dict) and c.get("type") == "text"]
        if parts:
            text = "\n".join(parts)
            break

prose = re.sub(r"```.*?```", " ", text, flags=re.S)
prose = re.sub(r"`[^`]*`", " ", prose)
prose = re.sub(r"https?://\S+", " ", prose)
cjk = len(re.findall(r"[一-鿿]", prose))
latin = len(re.findall(r"[A-Za-z]", prose))

# Short replies and replies that are mostly code are left alone.
if latin >= 120 and cjk < latin * 0.3:
    print(json.dumps({
        "decision": "block",
        "reason": "上一則回覆主要是英文。請用繁體中文（台灣用語）完整重寫同一則回覆給使用者；程式碼、指令、識別名稱可維持原文。",
    }, ensure_ascii=False))
sys.exit(0)
