"""Regenerate TTS reaction clips from src/data/reactions.json.

reactions.json is the single source of truth for reaction ids/texts/audio
paths; this script only (re)synthesizes the mp3 files it references.
Requires: pip install -r scripts/requirements.txt
"""

import asyncio
import json
import os

import edge_tts

REACTIONS_PATH = "src/data/reactions.json"
OUTPUT_DIR = "public/audio/tts"


async def generate_all():
    with open(REACTIONS_PATH, encoding="utf-8") as f:
        reactions = json.load(f)

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    total = sum(len(items) for items in reactions.values())
    print(f"Generating {total} short voice clips with Edge Natural Voice (en-US-GuyNeural)...")
    count = 0
    for category, items in reactions.items():
        for item in items:
            filepath = f"{OUTPUT_DIR}/{item['id']}.mp3"
            comm = edge_tts.Communicate(item["text"], "en-US-GuyNeural", rate="+6%")
            await comm.save(filepath)
            count += 1
            print(f"[{count}/{total}] Generated {item['id']}.mp3: \"{item['text']}\"")

    print("Done! Reaction audio regenerated from reactions.json.")


if __name__ == "__main__":
    asyncio.run(generate_all())
