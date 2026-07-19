from __future__ import annotations

import os

os.environ.setdefault("HF_HOME", r"E:\booking-game\hf_cache")
os.environ.setdefault("HF_HUB_CACHE", r"E:\booking-game\hf_cache\hub")

from train import main


if __name__ == "__main__":
    main()
