# DESIGN_PRESS

[한국어](README.md) · **English**

**Try ten designs for your app or website, pick three, and combine the parts you like.**

DESIGN_PRESS is an open-source **UI design tool** for Codex and Claude Code. Before changing your product code, use your browser to compare menu placement, information layout, and what happens when you click a button.

The sample screens and skill instructions are in Korean. This guide translates the buttons you’ll use in the demo.

**[Install the skills](#installation)** · [Try the AI chat demo](#try-the-demo) · [Copy a prompt](#use-it-in-your-project)

## Why compare designs?

Ask for a “clean budgeting app” and you might get a prominent balance or a table that makes it easy to compare spending by day.

Trying the designs side by side makes it easier to describe what you want.

> Keep the large balance from design 1. Let me tap a date to see that day's expenses, like in design 3.

## How it works

1. **Describe the screen and its purpose.** Your coding assistant reviews relevant references and decides what to compare and how to evaluate it for your project.
2. **Try ten designs.** Open the HTML file in your browser. Enlarge each design to try it out.
3. **Pick three.** Note what to keep or change in each design and save your selection.
4. **Attach the selection file to your chat.** DESIGN_PRESS now evaluates ways to combine parts of your three picks. Your assistant uses the results and your notes to create three distinct new designs.
5. **Lock what you like.** Keep those parts in all three designs while you explore changes to the rest.
6. **Choose what to implement.** Your product code stays untouched during comparison. When you ask, your assistant updates the screens you specify and verifies that they work.

## Try the demo

### Round 1 · Pick three of ten AI chat designs

[Download the AI chat demo](https://github.com/hwain-ai/DESIGN_PRESS/raw/refs/heads/main/skills/design-studio/assets/Chat-App-Studio.html) and double-click the HTML file. Click a design to enlarge it, try typing a message, and compare how each layout displays conversations and replies.

![Ten AI chat designs including standard chat layouts, a document editor, and photo cards](docs/images/readme-all-ten.png)

Click **Add** (+ 담기) on three designs, then click **Review and save** (선택 확인 및 저장). Add any notes and click **Save selection file** (선택 파일 저장) to download `design-selection-r1.json`. You only need a browser for this step.

### Round 2 · Compare three new designs based on your picks

[Download the full project](https://github.com/hwain-ai/DESIGN_PRESS/archive/refs/heads/main.zip), unzip it, and open the extracted folder in Codex or Claude Code. Attach `design-selection-r1.json` to your chat and send this request.

> Use my picks and notes to make a new HTML page where I can compare chat designs and save my next choice.

Open the **new HTML file** your assistant returns. In the example below, A keeps the conversation list visible, B gives photos more space, and C lets you edit an itinerary alongside the chat.

![Three AI chat options with a conversation list, a photo layout, and a side-by-side itinerary editor](docs/images/readme-second-round.png)

Click **Choose A** (A안 선택) to start comparing individual parts. Click **Message box** (입력창) to see the three designs side by side. Select C’s message box, then click **Preview combination** (조합 미리보기) to try it with A’s menu.

![Three message boxes side by side with C’s attachment and web search controls selected for layout A](docs/images/readme-compare-inputs.png)

Click **Next** (다음 항목) to go through the parts in order, or jump to any part at the top. Leave a comment and use **Lock this part** (이 항목 고정) to keep a choice in the next round. Click **Save selection file** (선택 파일 저장) and attach `design-selection-r2.json` to the same chat for another round.

## Installation

To use DESIGN_PRESS in your own projects, [download and unzip the project](https://github.com/hwain-ai/DESIGN_PRESS/archive/refs/heads/main.zip) if you haven't already. Follow the guide for your assistant.

**[Install for Codex](docs/install.en.md#codex)** · **[Install for Claude Code](docs/install.en.md#claude-code)**

After installation, start a chat in **your own project folder**. Keep the designs and settings your assistant creates so you can continue comparing them in later rounds.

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

A skill gives your coding assistant instructions for a task. Start with `design-studio` to go from research to an interactive comparison in one request.

| Task | Codex | Claude Code |
|---|---|---|
| Research designs and check how the originals behave | [`$design-reference`](skills/design-reference/SKILL.md) | `/design-reference` |
| Create designs and revise them based on your choices | [`$design-studio`](skills/design-studio/SKILL.md) | `/design-studio` |
| Implement and verify the design you chose | [`$design-implement`](skills/design-implement/SKILL.md) | `/design-implement` |

## How designs are evaluated

Your assistant starts with the [built-in design references](skills/design-reference/references/design-references.md) and any links you provide. It checks the source code and behavior of official examples, then decides **which parts to compare and how many** based on what people need to do in your product. Here are some examples of how those checks vary.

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
| Reject the whole set | Click [**None of these work for me** (다 마음에 안듬)](docs/images/feedback.png). Describe what you want or choose **I'm not sure yet** (아직 잘 모르겠어요). Click **Save preferences and download** (취향 저장 및 파일 받기) and attach the file. You can start over without picking three. |

### Use past choices for recommendations

In the chat demo's first **Review and save** (선택 확인 및 저장) dialog, choose **Compare individual parts** (직접 항목별 비교). Check **Remember this choice** (취향에 반영) for each part you want to include. Click **View results** (결과 보기), check **Use for personal recommendations** (개인 취향 추천에 반영), then click **Confirm choices** (선택 확정).

Repeated choices and explicit rejections affect the order and labels within that project. Exchanging selection files or leaving comments alone does not change preference scores.

## Further reading

These guides are in Korean.

[Step-by-step walkthrough](사용법.md) · [Backups and Google Drive sync](docs/sync.md) · [Private GitHub backups](docs/private-backup.md) · [Contributor guide](docs/development.md)

## License

DESIGN_PRESS is available under the [MIT License](LICENSE). See [third-party notices (Korean)](THIRD_PARTY_NOTICES.md) for the licenses and credits covering external code and photos.
