# AI Log

## 1. Tool and model

I used OpenCode as my AI coding tool while working on this project. The model I used was MiMo V2.6 (`memo-v2.6/`).

Hugging Face model link:(https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-MOPD)

## 2. The prompt that helped most, and why

The prompt that helped me the most was the one I gave for creating `js/ui.js`. I asked the AI to create the UI file with features like displaying GitHub issues, searching, filtering, and showing loading and error messages.

I also asked it to check my existing files before writing the code and not to modify anything else. This helped me because the instructions were clear, and I could build the project one file at a time without making things confusing.

## 3. When the AI was wrong

While checking my website, I noticed that some unwanted `###` symbols were appearing in the issue description previews. The descriptions were not looking proper, so I asked MiMo to find the reason and fix it without changing the design or other functionality.

After MiMo made the changes, I refreshed the website and checked the issue cards again. The descriptions were displaying properly without those unwanted symbols.

## 4. A decision I made myself

When working on the project, I decided to build it step by step instead of asking the AI to create everything at once. I wanted to keep the code simple and understand what each file was doing.

I also decided to keep the API, UI and main application logic in separate JavaScript files. This made the project more organised and easier for me to understand as a beginner.