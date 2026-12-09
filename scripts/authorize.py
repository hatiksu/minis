import asyncio, getpass
from telethon import TelegramClient
from telethon.sessions import StringSession
async def main():
    api_id=int(input('API ID: '))
    api_hash=getpass.getpass('API hash: ')
    async with TelegramClient(StringSession(),api_id,api_hash) as client:
        print('Save this session ONLY as TG_SESSION in GitHub Secrets:')
        print(client.session.save())
asyncio.run(main())
