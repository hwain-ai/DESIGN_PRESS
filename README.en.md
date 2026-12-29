# DESIGN_PRESS

[한국어](README.md) · **English**

**Compare ten designs for your app or website, pick the parts you like, and ask your coding assistant to put them together.**

DESIGN_PRESS includes three skills for Codex and Claude Code, plus a browser tool for comparing interactive designs. Each skill gives your assistant a specific job, from researching examples to implementing your final choice.

The sample screens and skill instructions are in Korean. This guide translates the buttons you’ll use in the demo.

**[Install the skills](#installation)** · [Try the demo](#try-the-demo) · [Copy a prompt](#use-it-in-your-project)

## Why compare designs?

Ask for a “clean budgeting app” and you might get a table of recent purchases or one large number showing how much you can spend today.

Side by side, the choice gets more specific. **“Keep the large balance from A and the compact transaction list from B.”** DESIGN_PRESS saves those choices and the reasons behind them in a file you can share with your assistant.

## How it works

1. **Describe the screen.** Tell your assistant what people need to do. It reviews relevant design references and official examples, then shows ten complete designs side by side.
2. **Pick three.** Leave a note on each design and add any requests that apply to all three. Save your selection.
3. **Attach the file to your chat.** Your assistant uses the three designs and your notes to create three new options in a fresh HTML file. Lock the parts you want to keep and repeat as needed.
4. **Apply your choice.** When you're ready, tell your assistant which screen to change. It updates your project and checks that the result works.

## Try the demo

[Download the chat app demo](https://github.com/hwain-ai/DESIGN_PRESS/raw/refs/heads/main/skills/design-studio/assets/Chat-App-Studio.html) and double-click the HTML file. You can explore the designs and save your choices in a browser without installing the skills.

1. Click a design to enlarge it. Try typing a message, then return to the grid.
2. Click **Add** (+ 담기) on three designs. At **3/3**, click **Review and save** (선택 확인 및 저장).
3. Add optional notes under each design. The last field is for requests that apply to all three. Click **Save selection file** (선택 파일 저장) to download `design-selection-r1.json`.

[![Ten complete chat app designs in a single grid, with a shortlist below](docs/images/all-ten.png)](docs/images/all-ten.png)

To get a [second round of three designs](docs/images/second-round.png), [download the full project](https://github.com/hwain-ai/DESIGN_PRESS/archive/refs/heads/main.zip), unzip it, and open the extracted folder in Codex or Claude Code. Attach `design-selection-r1.json` and send this request.

> Use the three chat designs I picked and my notes to create three new combinations. Give me one HTML file where I can compare them and save my next selection.

Open the **new HTML file** your assistant returns. Pick a starting design with **Choose A** (A안 선택), B, or C. Expand **Customize, comment, and lock** (항목별로 바꾸기 · 의견과 고정) to mix individual parts. Click **Preview combination** (조합 미리보기), then save and attach `design-selection-r2.json` if you want another round.

## Installation

To use DESIGN_PRESS in your own projects, [download and unzip the project](https://github.com/hwain-ai/DESIGN_PRESS/archive/refs/heads/main.zip) if you haven't already. Follow the guide for your assistant.

**[Install for Codex](docs/install.en.md#codex)** · **[Install for Claude Code](docs/install.en.md#claude-code)**

After installation, start a chat in **your own project folder**. Your assistant will create designs and choose what to compare for that product. Keep the project files so your assistant can use them with your selections in later rounds.

## Use it in your project

Replace the budgeting app and its goals with your own. The prompts below use Codex syntax. In Claude Code, replace the initial `$` with `/`.

**Request the first round**

```text
$design-studio
Design the home screen for a mobile budgeting app.
People should be able to see this month's remaining budget and recent purchases at a glance.
Review relevant design references and official examples, then show ten complete designs in one view.
Let me choose three, add notes, and save my selection to a file.
```

**Attach your selection and ask for revisions**

```text
$design-studio
Use my three picks and the notes in the attached file to create three new designs.
Keep the remaining budget prominent and try different ways to show recent purchases.
```

**Apply the design you chose**

```text
$design-implement
Apply option B from the last round to the budgeting app's home screen.
Keep the existing flow for adding expenses and check that amounts are easy to read on small screens.
```

## The three skills

| Task | Codex | Claude Code |
|---|---|---|
| Research designs and check how the originals behave | `$design-reference` | `/design-reference` |
| Create designs and revise them based on your choices | `$design-studio` | `/design-studio` |
| Implement and verify the design you chose | `$design-implement` | `/design-implement` |

## How your feedback shapes the next round

- **Keep a detail.** Write something specific, such as “Keep B's large numbers and remove the chart below.” Check **Lock** (고정) to keep an item in later rounds.
- **Reject the whole set.** Click [**None of these work for me** (다 마음에 안듬)](docs/images/feedback.png). Pick a preference or describe what felt off. If you're unsure, click **I'm not sure yet** (아직 잘 모르겠어요). Click **Save preferences and download** (취향 저장 및 파일 받기) and attach the resulting file to your chat. You can request ten fresh designs without picking three first. In later rounds, ask for three new options that preserve locked items.
- **See recurring preferences in the chat demo.** From the first review dialog, choose **Compare individual parts** (직접 항목별 비교). Select the parts you like with **Use for recommendations** (취향에 반영) checked. Click **View results** (결과 보기), then **Confirm choices** (선택 확정). Repeated choices and rejections affect the order and labels in this demo. Exchanging selection files leaves these scores unchanged.

**Your choices and comments stay on your device until you share them.** The comparison page doesn't send them to an AI service automatically.

## Further reading

These guides are in Korean.

[Step-by-step walkthrough](사용법.md) · [Backups and Google Drive sync](docs/sync.md) · [Private GitHub backups](docs/private-backup.md) · [Contributor guide](docs/development.md)

## License

DESIGN_PRESS is available under the [MIT License](LICENSE). See [third-party notices (Korean)](THIRD_PARTY_NOTICES.md) for the licenses and credits covering external code and photos.
