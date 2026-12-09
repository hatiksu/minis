import asyncio, json, os
from pathlib import Path
from telethon import TelegramClient
from telethon.sessions import StringSession
ROOT=Path(__file__).resolve().parents[1]
CHANNELS=('minissschannel','minissslife')
async def main():
    client=TelegramClient(StringSession(os.environ['TG_SESSION']),int(os.environ['TG_API_ID']),os.environ['TG_API_HASH'])
    await client.connect()
    try:
        if not await client.is_user_authorized():
            raise RuntimeError('Telegram authorization required')
        photos=[]
        for channel in CHANNELS:
            folder=ROOT/'photos'/channel
            folder.mkdir(parents=True,exist_ok=True)
            async for msg in client.iter_messages(channel,limit=150):
                if not msg.photo: continue
                path=folder/f'{msg.id}.jpg'
                if not path.exists():
                    await client.download_media(msg,file=str(path))
                if path.exists():
                    photos.append(dict(channel=channel,url=path.relative_to(ROOT).as_posix(),post=f'https://t.me/{channel}/{msg.id}',date=msg.date.isoformat()))
        photos.sort(key=lambda p:p['date'],reverse=True)
        (ROOT/'photos.json').write_text(json.dumps(photos,ensure_ascii=False,indent=2))
    finally:
        await client.disconnect()
asyncio.run(main())
