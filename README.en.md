# DESIGN_PRESS

[한국어](README.md) · **English**

**Describe a screen and pick three of five images. Your assistant turns what you like about them into three interactive designs.**

DESIGN_PRESS is an open-source **UI design tool** for Codex and Claude Code. Before changing your product code, use your browser to compare menu placement, information layout, and what happens when you click a button.

The sample screens and skill instructions are in Korean. This guide translates the buttons you’ll use in the demo.

**[Install the skills](#installation)** · [Try the AI chat demo](#try-the-demo) · [Copy a prompt](#use-it-in-your-project)

## Why compare designs?

Ask for a “clean budgeting app” and you might get a prominent balance or a table that makes it easy to compare spending by day.

Trying the designs side by side makes it easier to describe what you want.

> Keep the large balance from design 1. Let me tap a date to see that day's expenses, like in design 3.

## How it works

1. **Describe the screen and its purpose.** Your coding assistant uses its image generator to create five distinct full-screen concepts. If your assistant cannot generate images, you can supply five of your own.
2. **Pick three images.** Open the comparison file, enlarge each image, and note what to keep or change. This first round is a visual comparison.
3. **Attach the selection file to your chat.** Your assistant examines the three original images and your notes, then checks official components and examples for the behaviors each design needs.
4. **Try three interactive designs.** DESIGN_PRESS calculates combinations from the three images you chose. Your assistant uses your feedback and the evaluation results to build three versions you can test in your browser.
5. **Lock what you like.** Keep those parts across the next comparison and change the rest. Your product code changes only when you request implementation.

## Try the demo

### Choose your three AI chat images

Open this repository with your coding assistant and send the prompt below. The [sample folder](examples/image-chat) includes five generated images so you can try the first round without an image generator.

> Open a comparison of the five images in examples/image-chat.

![Five travel chat concepts with photos, a conversation list, an itinerary editor, a first prompt and a map, next to a notes panel](docs/images/readme-image-first.png)

Click an image to enlarge it. Click **Select** (선택) on three images, add individual or general notes, and click **Save selection file** (선택 파일 저장). Attach `design-selection-r1.json` to your chat.

> Use the parts I liked in these three images to build the next comparison.

If you choose **None of these** (모두 별로예요), answer the preference questions and attach `design-feedback-r1.json`. You can ask for five new images without picking three.

### Compare working designs

Open the comparison file, try A, B, and C, and choose a starting design. You can then **compare three versions of each part side by side**. For example, try the same message in all three input boxes and choose the one you like. Leave a note for each part and lock what you want to keep.

Click **Preview combination** (조합 미리보기) to try your choices together. Click **Save selection file** (선택 파일 저장) and attach `design-selection-r2.json` to the same chat for the next round.

The [earlier ten-design chat demo](사용법.md) and its selection files are still supported.

## Installation

Open the folder containing `README.md`, `scripts`, and `skills` for this version of the repository. Follow the guide for your assistant.

**[Install for Codex](docs/install.en.md#codex)** · **[Install for Claude Code](docs/install.en.md#claude-code)**

After installation, start a chat in **your own project folder**. Keep all five original images and the configuration files. The selection file identifies the images and contains your notes, but it does not include the images themselves.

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

A skill gives your coding assistant instructions for a task. Use `design-studio` to generate images, research components after your selection, and compare the resulting designs.

| Task | Codex | Claude Code |
|---|---|---|
| Research designs and check how the originals behave | [`$design-reference`](skills/design-reference/SKILL.md) | `/design-reference` |
| Create designs and revise them based on your choices | [`$design-studio`](skills/design-studio/SKILL.md) | `/design-studio` |
| Implement and verify the design you chose | [`$design-implement`](skills/design-implement/SKILL.md) | `/design-implement` |

## How designs are evaluated

The five initial images are unscored. **After you choose three**, your assistant checks the [built-in design references](skills/design-reference/references/design-references.md) and any links you provide. It maps the features you want to keep to specific examples or guidelines, then decides which parts to compare for this product.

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
| Reject the whole set | Choose **None of these** (모두 별로예요) in the image gallery or **Reject all** (다 마음에 안듬) in a later round. Click **Save preferences and download** (취향 저장 및 파일 받기) and attach the file. |

### Use past choices for recommendations in the earlier chat demo

In the chat demo's first **Review and save** (선택 확인 및 저장) dialog, choose **Compare individual parts** (직접 항목별 비교). Check **Remember this choice** (취향에 반영) for each part you want to include. Click **View results** (결과 보기), check **Use for personal recommendations** (개인 취향 추천에 반영), then click **Confirm choices** (선택 확정).

Repeated choices and explicit rejections affect the order and labels within that project. Exchanging selection files or leaving comments alone does not change preference scores.

## Further reading

These guides are in Korean.

[Step-by-step walkthrough](사용법.md) · [Backups and Google Drive sync](docs/sync.md) · [Private GitHub backups](docs/private-backup.md) · [Contributor guide](docs/development.md)

## License

DESIGN_PRESS is available under the [MIT License](LICENSE). See [third-party notices (Korean)](THIRD_PARTY_NOTICES.md) for the licenses and credits covering external code and photos.
