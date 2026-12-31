# DESIGN_PRESS

[한국어](README.md) · **English**

**Describe a screen and pick three designs. Try three new versions that combine the parts you liked.**

DESIGN_PRESS is an open-source **UI design tool** for Codex and Claude Code. Before changing your product code, use your browser to compare menu placement, information layout, and what happens when you click a button.

The sample screens and skill instructions are in Korean. This guide translates the buttons you’ll use in the demo.

**[Install the skills](#installation)** · [Try the AI chat demo](#try-the-demo) · [Copy a prompt](#use-it-in-your-project)

## Why compare designs?

Ask for a “clean budgeting app” and you might get a prominent balance or a table that makes it easy to compare spending by day.

Trying the designs side by side makes it easier to describe what you want.

> Keep the large balance from design 1. Let me tap a date to see that day's expenses, like in design 3.

## How it works

**Describe what you want to do on the screen.** For example, “I want to see my remaining budget and recent expenses at a glance on my phone.”

Your assistant first researches the [references in the skill](skills/design-reference/references/design-references.md) and any links you share. It checks official examples and source code for layouts and interactions that fit your project. The installer sets up the format and number of designs for each assistant.

| Assistant | First round | What you can try |
|---|---|---|
| Codex | Five full-screen images | Enlarge each image to compare layout and style. You can supply five images if generation is unavailable. |
| Claude Code | Ten interactive screens built in code | Open menus and try controls from the start. No image generator is required. |

1. **Pick three designs.** Leave a note about what to keep or change in each one.
2. **Attach the saved selection file to the chat.** DESIGN_PRESS now calculates combinations from your three picks. Your assistant uses your comments to build three interactive designs.
3. **Try them and pick a starting point.** Compare three versions of each part, such as a menu or input field, side by side.
4. **Lock what you like.** Keep those parts across the next comparison and change the rest. Your product code changes only when you request implementation.

## Try the demo

### Choose three AI chat images in Codex

[Download the project](https://github.com/hwain-ai/DESIGN_PRESS/archive/refs/heads/main.zip), extract it, and open the folder in Codex. The [travel chat example](examples/image-chat) includes research notes and five images. Use this prompt to try the first round without generating any new images.

> Open a comparison of the five images in examples/image-chat.

![Five travel chat concepts with photos, a conversation list, an itinerary editor, a first prompt and a map, next to a notes panel](docs/images/readme-image-first.png)

Click an image to enlarge it. Click **Select** (선택) on three images, add individual or general notes, and click **Save selection file** (선택 파일 저장). Attach `design-selection-r1.json` to your chat.

> Use the parts I liked in these three images to build the next comparison.

If you choose **None of these** (모두 별로예요), answer the preference questions and attach `design-feedback-r1.json`. You can ask for five new images without picking three.

### Compare working designs

The next three designs combine the **first prompt, conversation history, and itinerary editor** from the five Lumi images above. Open the new comparison file, try A, B, and C, and pick a starting design.

![Lumi designs for asking the first question, continuing a conversation, and editing an itinerary alongside a chat](docs/images/readme-lumi-round-2.png)

Choose **B** (B안 선택), then open **Message box** (입력창). Compare three message boxes while keeping the rest of B intact. Try typing or switching between **One line** (한 줄) and **Multiple lines** (여러 줄). Here, C’s message box is locked and A is marked **Show less** (덜 보기).

![Lumi’s three message boxes. B is the base, C is locked with a positive vote, and A is marked Show less](docs/images/readme-lumi-inputs.png)

Click **Preview combination** (조합 미리보기) to try your choices together. Click **Save selection file** (선택 파일 저장) and attach `design-selection-r2.json` to the same chat for the next round.

To start with ten interactive designs, download the [chat comparison file](https://github.com/hwain-ai/DESIGN_PRESS/raw/refs/heads/main/skills/design-studio/assets/Chat-App-Studio.html) and open it in your browser.

## Installation

Open the folder containing `README.md`, `scripts`, `skills`, and `clients`. Follow the guide for your assistant. If you use both assistants, install once for each.

**[Install for Codex](docs/install.en.md#codex)** · **[Install for Claude Code](docs/install.en.md#claude-code)**

After installation, start a chat in **your own project folder**. Keep the files your assistant creates for later rounds. The selection file contains your choices and notes, without the original images or code.

## Use it in your project

Start with the screen you want and what people should be able to do on it. The examples use Codex syntax. In Claude Code, replace the initial `$` with `/`.

**Request the first round**

```text
$design-studio
Design the home screen for a mobile budgeting app.
I want to see this month's remaining budget and recent expenses at a glance.
```

**Attach your selection and ask for revisions**

```text
$design-studio
Keep the remaining budget prominent and group recent expenses by date.
```

**Apply the design you chose**

```text
$design-implement
Apply option B to the budgeting app's home screen.
Keep the existing steps for adding expenses. Make amounts easy to read on small screens.
```

## The three skills

A skill gives your coding assistant instructions for a task. The installer puts the appropriate version of `design-studio` in each assistant’s skills folder.

| Task | Codex | Claude Code |
|---|---|---|
| Research designs and check how the originals behave | [`$design-reference`](skills/design-reference/SKILL.md) | `/design-reference` |
| Create designs and revise them based on your choices | [`$design-studio`](skills/design-studio/SKILL.md) | [`/design-studio`](clients/claude-code/design-studio/SKILL.md) |
| Implement and verify the design you chose | [`$design-implement`](skills/design-implement/SKILL.md) | `/design-implement` |

## How designs are evaluated

Your assistant uses its research and your product goals to decide which parts to compare and how to evaluate them. Codex leaves the five initial images unscored. After you pick three, it opens the originals, maps the details you want to keep to real components, and evaluates the combinations. Claude Code defines criteria before building the first ten screens because they are interactive from the start.

| Project | What to compare | What to check on screen |
|---|---|---|
| Budgeting app | Daily expenses | Can you still see the daily total when transactions are collapsed? |
| Online store | Prices and purchase buttons | Can you tell which item you're adding and what it costs? |
| AI chat app | Chat and document layout | Can you open a document alongside a reply without cutting off the text? |
| Admin dashboard | List and detail views | Do your filters stay in place when you return to the list? |

DESIGN_PRESS scores combinations against those criteria and looks for meaningful differences between candidates. Your assistant uses your feedback to create new designs and checks how they work on desktop and small screens.

## How your feedback shapes the next round

**Your choices and comments take priority over design scores.** They stay on your device until you attach the saved file to your chat.

| What you want | What to do |
|---|---|
| Start from a design | Choose A, B, or C. You can still pick individual parts from the other two. |
| Keep a part | Check **Lock** (고정) to keep it in all three designs in later rounds. |
| Request a new interaction | Leave a note such as “On phones, collapse the menu so replies have more room.” |
| Reject the whole set | Choose **None of these** (모두 별로예요) in the image gallery or **Reject all** (다 마음에 안듬) when comparing interactive screens. Answer the preference questions, click **Save preferences and download** (취향 저장 및 파일 받기), and attach the file. |

### Carry preferences into future projects

1. **Turn on Remember my preferences (내 취향에 반영) when comparing the three interactive designs.** Each part you keep or replace earns +1. Mark a part **Show less** (덜 보기) to give it −1. Turn off **Include this part** (이 항목 반영) for one-off choices.
2. **Save the selection and attach it to your chat.** Preferences update when your assistant processes the file. Sending the same round twice counts once. A newer export of the same round replaces the previous votes.
3. **Describe your next screen as usual.** For instance, a preference for generous spacing in a chat app can guide the first concepts for another product. Matching features also affect the order of future combinations. Your current choices and locks take priority.

The initial shortlist and unselected designs earn no votes. If you reject the entire set, you can opt in to remembering specific mood, layout, and color answers.

Preferences live in `~/.design-press/preferences.json` under the account running your assistant. This file stores identifiers and votes. It excludes screenshots, free-form comments, and project paths. You can ask your assistant to **show remembered preferences**, **ignore preferences this time**, or **clear all saved preferences**.

### Compare parts directly in the earlier chat demo

In the chat demo's first **Review and save** (선택 확인 및 저장) dialog, choose **Compare individual parts** (직접 항목별 비교). Check **Remember this choice** (취향에 반영) for each part you want to include. Click **View results** (결과 보기), check **Use for personal recommendations** (개인 취향 추천에 반영), then click **Confirm choices** (선택 확정).

The direct comparison demo keeps its browser history separate from the cross-project preferences described above.

## Further reading

These guides are in Korean.

[Step-by-step walkthrough](사용법.md) · [Backups and Google Drive sync](docs/sync.md) · [Private GitHub backups](docs/private-backup.md) · [Contributor guide](docs/development.md)

## License

DESIGN_PRESS is available under the [MIT License](LICENSE). See [third-party notices (Korean)](THIRD_PARTY_NOTICES.md) for the licenses and credits covering external code and photos.
