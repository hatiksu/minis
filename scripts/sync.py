import asyncio
import json
import os
from collections import defaultdict
from pathlib import Path

from telethon import TelegramClient
from telethon.sessions import StringSession

ROOT = Path(__file__).resolve().parents[1]
SELECTION = json.loads((ROOT / "scripts/selection.json").read_text())


async def collect(client, channel, selection):
    chosen = selection["selected"]
    messages = {m.id: m async for m in client.iter_messages(channel, limit=150)}
    missing = [int(key) for key in chosen if int(key) not in messages]
    if missing:
        for msg in await client.get_messages(channel, ids=missing):
            if msg:
                messages[msg.id] = msg

    folder = ROOT / "photos" / channel
    folder.mkdir(parents=True, exist_ok=True)
    posts = defaultdict(list)
    for msg in sorted(messages.values(), key=lambda m: m.id):
        if not msg.photo:
            continue
        title = chosen.get(str(msg.id))
        if not title and msg.id <= selection["reviewedThrough"]:
            continue
        path = folder / f"{msg.id}.jpg"
        await client.download_media(msg, file=str(path))
        if not title:
            from classify import photo_topic
            title = photo_topic(path)
        if title:
            posts[msg.grouped_id or f"single-{msg.id}"].append((msg, title, path))
        else:
            path.unlink(missing_ok=True)

    result = []
    for group, items in posts.items():
        first, title, _ = items[0]
        anchor = min((m.id for m in messages.values() if first.grouped_id and m.grouped_id == group), default=first.id)
        members = [m for m in messages.values() if first.grouped_id and m.grouped_id == group] or [first]
        caption = next((m.raw_text.strip() for m in sorted(members, key=lambda x: x.id)
                        if (m.raw_text or "").strip()), "")
        result.append(dict(caption=caption[:240].rstrip() + ("…" if len(caption) > 240 else ""), channel=channel, title=title, date=first.date.isoformat(),
                           post=f"https://t.me/{channel}/{anchor}",
                           images=[path.relative_to(ROOT).as_posix() for _, _, path in items]))
    return result


async def main():
    client = TelegramClient(StringSession(os.environ["TG_SESSION"]), int(os.environ["TG_API_ID"]), os.environ["TG_API_HASH"])
    await client.connect()
    try:
        if not await client.is_user_authorized():
            raise RuntimeError("Telegram authorization required")
        posts = []
        for channel, selection in SELECTION["channels"].items():
            posts.extend(await collect(client, channel, selection))
        posts.sort(key=lambda post: post["date"], reverse=True)
        if not posts:
            raise RuntimeError("Photo selection is empty")
        (ROOT / "photos.json").write_text(json.dumps(posts, ensure_ascii=False))
    finally:
        await client.disconnect()


if __name__ == "__main__":
    asyncio.run(main())
