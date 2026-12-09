"""Score previously unseen Telegram images locally on the Actions runner."""
import subprocess
import sys
from functools import lru_cache

LABELS = {
    "a candid real life portrait or street style photograph of a young woman": "В объективе",
    "a photograph of nature, flowers, trees, a park or a natural landscape": "На прогулке",
    "a travel photograph of a street, architecture or city skyline": "По городу",
    "a screenshot of a chat, a social media profile, a livestream or a mobile interface": None,
    "a digital illustration, NFT collectible, cartoon, video game or meme": None,
    "a closeup product photo of shopping, packages, food, drinks or merchandise": None,
    "an advertisement, collage, screen, poster or document with text": None,
}


@lru_cache(maxsize=1)
def model():
    # The reviewed archive can run with Telethon alone.
    subprocess.run([sys.executable, "-m", "pip", "install", "--index-url", "https://download.pytorch.org/whl/cpu", "torch>=2.6,<3"], check=True)
    subprocess.run([sys.executable, "-m", "pip", "install", "transformers>=4.49,<5", "pillow"], check=True)
    from transformers import CLIPModel, CLIPProcessor
    name = "openai/clip-vit-base-patch32"
    return CLIPModel.from_pretrained(name).eval(), CLIPProcessor.from_pretrained(name, use_fast=False)


def photo_topic(path):
    network, processor = model()
    import torch
    from PIL import Image
    with Image.open(path) as image, torch.inference_mode():
        inputs = processor(text=list(LABELS), images=image.convert("RGB"), return_tensors="pt", padding=True)
        scores = network(**inputs).logits_per_image.softmax(dim=-1)[0]
    best = int(scores.argmax())
    return list(LABELS.values())[best] if float(scores[best]) >= 0.70 else None
