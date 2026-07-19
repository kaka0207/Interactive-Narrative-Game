from __future__ import annotations

import os
from pathlib import Path

import torch
from datasets import load_dataset
from peft import LoraConfig
from transformers import (
    AutoModelForMultimodalLM,
    AutoProcessor,
    BitsAndBytesConfig,
)
from trl import SFTConfig, SFTTrainer


ROOT = Path(r"E:\booking-game")
MODEL_ID = "google/gemma-4-12B-it"
DATA_PATH = ROOT / "example" / "gemma4_lora_samples.jsonl"
OUTPUT_DIR = ROOT / "train_gemma4" / "output" / "gemma4-orlan-lora"
MAX_STEPS = int(os.environ.get("MAX_STEPS", "1"))


def main() -> None:
    if not torch.cuda.is_available():
        raise RuntimeError(
            "CUDA is unavailable. Check torch.cuda.is_available() before training."
        )

    print(f"GPU: {torch.cuda.get_device_name(0)}")
    print(f"Torch: {torch.__version__}")
    print(f"CUDA build: {torch.version.cuda}")
    print(f"Dataset: {DATA_PATH}")
    print(f"Max steps: {MAX_STEPS}")

    dataset = load_dataset(
        "json",
        data_files=str(DATA_PATH),
        split="train",
    )
    print(f"Samples: {len(dataset)}")

    processor = AutoProcessor.from_pretrained(MODEL_ID)

    quant_config = BitsAndBytesConfig(
        load_in_4bit=True,
        bnb_4bit_quant_type="nf4",
        bnb_4bit_use_double_quant=True,
        bnb_4bit_compute_dtype=torch.float16,
    )

    model = AutoModelForMultimodalLM.from_pretrained(
        MODEL_ID,
        quantization_config=quant_config,
        device_map="auto",
        dtype=torch.float16,
    )
    model.config.use_cache = False

    lora_config = LoraConfig(
        r=8,
        lora_alpha=16,
        lora_dropout=0.05,
        bias="none",
        task_type="CAUSAL_LM",
        target_modules="all-linear",
    )

    training_args = SFTConfig(
        output_dir=str(OUTPUT_DIR),
        max_steps=MAX_STEPS,
        num_train_epochs=3,
        per_device_train_batch_size=1,
        gradient_accumulation_steps=8,
        learning_rate=1e-4,
        lr_scheduler_type="cosine",
        warmup_ratio=0.05,
        fp16=True,
        gradient_checkpointing=True,
        gradient_checkpointing_kwargs={"use_reentrant": False},
        optim="paged_adamw_8bit",
        max_length=512,
        logging_steps=1,
        save_strategy="steps",
        save_steps=1 if MAX_STEPS == 1 else 100,
        save_total_limit=2,
        report_to="none",
        packing=False,
        assistant_only_loss=False,
    )

    trainer = SFTTrainer(
        model=model,
        args=training_args,
        train_dataset=dataset,
        processing_class=processor,
        peft_config=lora_config,
    )

    trainer.train()
    trainer.save_model(str(OUTPUT_DIR))
    processor.save_pretrained(str(OUTPUT_DIR))
    print(f"LoRA adapter saved to: {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
