# Install DESIGN_PRESS for your projects

[한국어](install.md) · **English** · [Back to DESIGN_PRESS](../README.en.md)

Install the three skills once to use them across projects on this computer. You can also [try the browser demo](../README.en.md#try-the-demo) without installing anything.

The interface and skill instructions are in Korean. This guide translates the installer messages you'll need.

## Before you start

1. Use your local copy of this version, or select the corresponding branch on GitHub, choose **Code → Download ZIP** and extract it.
2. Open the folder that contains `README.md`, `scripts`, and `skills` side by side. On Windows, type `powershell` in the File Explorer address bar and press Enter. On macOS or Linux, open a terminal in that folder.
3. Check your Node.js version. The installer uses Node.js to copy the skills.

   ```sh
   node --version
   ```

   We recommend `v22.13.0` or later. If the command isn't available or your version is older, [install Node.js](https://nodejs.org/en/download), reopen the terminal in the same folder, and check again.

Choose [Codex](#codex) or [Claude Code](#claude-code). For either tool, run the commands one at a time. The first previews the destination folders. The second copies the skills.

## Codex

Once you've [checked Node.js](#before-you-start), run these commands in the DESIGN_PRESS folder.

```sh
node scripts/install-skills.mjs --target "$HOME/.agents/skills"
node scripts/install-skills.mjs --target "$HOME/.agents/skills" --apply
```

[Check the installer output](#check-the-installer-output), then open **your own project** in Codex. Type `$` in the chat box and look for `design-studio`. If the list hasn't refreshed, restart Codex. [Codex skills documentation](https://developers.openai.com/codex/skills/)

## Claude Code

Once you've [checked Node.js](#before-you-start), run these commands in the DESIGN_PRESS folder.

```sh
node scripts/install-skills.mjs --target "$HOME/.claude/skills"
node scripts/install-skills.mjs --target "$HOME/.claude/skills" --apply
```

[Check the installer output](#check-the-installer-output), then start Claude Code in **your own project**. Type `/design-studio` to check that the skill appears. [Claude Code skills documentation](https://code.claude.com/docs/en/skills)

## Check the installer output

Look for `design-reference`, `design-studio`, and `design-implement`. After running the command with `--apply`, each should show **Installed** or **Identical, kept**.

| Message | Meaning |
|---|---|
| 미리보기 · 새 설치 | Preview only. The installer will add this skill when you run it with `--apply`. |
| 설치 완료 | Installed. |
| 동일 · 유지 | Identical, kept. The same version was already installed. |
| 설치 중단 · 기존 폴더와 내용이 달라 덮어쓰지 않습니다. | Installation stopped. The existing folder differs, so the installer left it untouched. |

Try the [first prompt](../README.en.md#use-it-in-your-project) in your project. Replace the budgeting app with your product and describe what people should be able to do on the first screen.

## Troubleshooting and updates

- **The terminal can't find `install-skills.mjs`.** Check whether extraction created a second folder inside the first. Run the commands from the folder where you can see `scripts/install-skills.mjs`.
- **Installation stopped because the files differ.** Back up the existing skill folder and compare any local edits. If you want to replace it, move the old copy outside the folders your assistant scans for skills. Preview the installation again before running `--apply`.
- **A skill appears twice.** Check for copies in both your user and project folders. Decide which copy to maintain and move the other outside the skill search path.

The installer copies the three skills to the destination you specify. Your project code stays untouched. Updates to the downloaded project won't update the installed copies automatically. The design-studio skill includes the tool for follow-up rounds. Keep the project files your assistant creates with your designs. For the chat demo, the extracted folder contains those files.

## Make the skills part of your workflow

If you want your assistant to follow this workflow by default, add the following text to your project's instructions. For Codex, use the project's `AGENTS.md`. The installer leaves that file alone.

> Use design-studio for new screens. Start with five images in Codex. In Claude Code, always start with ten interactive designs built in code without generating images. Combine my three picks with the DESIGN_PRESS references and my links. Use design-implement when I ask to apply my choice.

For research alone, call `$design-reference` in Codex or `/design-reference` in Claude Code.

[Back to DESIGN_PRESS](../README.en.md)
