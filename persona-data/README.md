# Persona Data

This folder holds all the source material and curated profiles used to make the
AI personas sound authentic. It is the foundation of the whole project — prompt
engineering, context management, and UI all depend on the quality of what lives here.

## Folder structure

```
persona-data/
├─ README.md              ← you are here
├─ _template/             ← blank templates, copy these for a new persona
│  ├─ profile.md
│  └─ raw/
│     ├─ youtube-transcripts.md
│     ├─ twitter.md
│     └─ website.md
├─ hitesh-choudhary/
│  ├─ profile.md          ← the DISTILLED, curated persona (feeds the prompt)
│  └─ raw/                ← the RAW collected material (your evidence)
│     ├─ youtube-transcripts.md
│     ├─ twitter.md
│     └─ website.md
└─ piyush-garg/
   ├─ profile.md
   └─ raw/
      ├─ youtube-transcripts.md
      ├─ twitter.md
      └─ website.md
```

## The two-layer idea

- **`raw/`** = unfiltered material copied straight from the source. Messy is fine.
  This is your evidence and your safety net. Never delete it.
- **`profile.md`** = the hand-curated distillation. This is the high-value work
  and what actually gets turned into a system prompt. Keep it tight and accurate.

## Workflow (per persona)

1. Collect raw material into the three `raw/` files (see the note at the top of each).
2. Read through it yourself and fill in `profile.md`.
3. When distilling voice/tone, you may use an LLM as an assistant, but verify
   every claim against the raw material. Do not let it invent traits.
4. Keep the two personas **distinct** — constantly ask "what makes this person
   different from the other?"

## What matters most

The single most valuable asset is the **Sample Q&A** section in each `profile.md`.
Real questions answered in the person's real voice do more for authenticity than
any amount of instructions. Aim for 5–8 strong examples per persona.

## For the submission docs

This structure directly supports the required documentation on "how the persona
data was collected and prepared." The `raw/` files are your evidence; the
`profile.md` files show your curation process.
