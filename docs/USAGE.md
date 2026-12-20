# Using Tibyan in Codex and Claude Code

[العربية](USAGE-AR.md) · [Home](../README.md)

## 1. Prepare your environment

Install [Node.js 24](https://nodejs.org/) where your agent runs. Set up and sign in to [Codex CLI or the IDE extension](https://developers.openai.com/codex/skills), [Claude Code](https://code.claude.com/docs/en/skills), or both. These instructions cover a local installation. For a remote workspace, install Node.js and Tibyan in that workspace.

Download the repository ZIP, extract it fully, and open a terminal in the folder containing `SKILL.md` and `scripts`. Use the same commands in PowerShell, macOS or Linux. First check the runtime.

```sh
node --version
```

Expect a version starting with `v24.`. No npm install is required. To preview the result without an agent, jump to step 4.

## 2. Install once

Run **one** of these commands in the terminal. Choose the first if you use both agents.

| Target | Command |
| --- | --- |
| Both agents | `node scripts/install.mjs both` |
| Codex only | `node scripts/install.mjs codex` |
| Claude Code only | `node scripts/install.mjs claude` |

The installer checks the packaged files, then copies them to your user directory. It stops if a destination already exists. The symbol `~` represents your home directory.

| Host | All your projects | Single project |
| --- | --- | --- |
| Codex | `~/.agents/skills/tibyan/` | `.agents/skills/tibyan/` |
| Claude Code | `~/.claude/skills/tibyan/` | `.claude/skills/tibyan/` |

For a project installation, replace `../My Course` with an existing project folder. You may replace `both` with one host name.

```sh
node scripts/install.mjs both --project "../My Course"
```

For manual installation, copy the extracted release into the matching location and name its folder `tibyan`. Ensure that `SKILL.md` sits directly inside it. Choose one installation scope per agent to avoid duplicate skill names.

## 3. Use a lecture

Open your study folder in the agent. Place your PDF, Word document or text file inside it. **Type the prompt in the agent chat.** Replace the sample name and page range. Quote any path that contains spaces.

### In Codex

In Codex CLI or the IDE extension, type `$` and select `tibyan`, or use `/skills` to find it. Try the following prompt.

```text
$tibyan Explain pages 5–9 of "Lecture 2.pdf". Keep English terms and explain each visual in Arabic using Cairo. Combine mind maps and infographics when useful. Save HTML, PPTX and JSON under visuals/week2.
```

### In Claude Code

Enter `/tibyan` followed by the file and what you want to study.

```text
/tibyan Explain pages 5–9 of "Lecture 2.pdf". Keep English terms and explain each visual in Arabic using Cairo. Combine mind maps and infographics when useful. Save HTML, PPTX and JSON under visuals/week2.
```

You can also paste a paragraph after the skill name. For a Word example, copy `examples/lecture.docx` into your study folder and run the prompt for your agent.

```text
$tibyan "lecture.docx" Show why the student got the mean wrong in one diagram. Add a new recall question.
```

```text
/tibyan "lecture.docx" Show why the student got the mean wrong in one diagram. Add a new recall question.
```

The agent reads the material and authors the structured lesson. Its output may vary. The prepared demo reproduces the example shown in the repository.

## 4. Run the prepared demo

From a terminal in the original Tibyan folder, generate the example from `examples/mean.json`. This command works without connecting to a model.

```sh
node scripts/render.mjs --demo visuals/demo
```

| File under `visuals/demo` | How to use it |
| --- | --- |
| `lesson.html` | Open the local file in your browser to explore the figure and test yourself. |
| `lesson.pptx` | Edit individual PowerPoint shapes and text. Open the speaker notes for the longer explanation. |
| `lesson.json` | Keep this source for future changes or another export. |

![Plain Word text followed by the rendered slide](mean-example.svg)

## 5. Edit and export

- Select **Auto** to let the lesson choose. Use **Mind map** for relationships, **Infographic** for order or proportions and **Together** for a combined explanation. Options vary by content. **Diagram** retains the original figure.
- Compare designs in **Layouts**, change colors in **Style**, move objects with **Edit elements**, and reorganize a tree in **Branches**.
- Use **Recall** to attempt a question before revealing the answer. Toggle **الشرح العربي** to study in English only.
- Keep changes with **Save editable HTML** and download the updated **Source JSON**. Use **Slide .pptx** for one visual or **PowerPoint · All** for the full presentation.
- For an image, choose **Diagram SVG** or **Diagram PNG**. For PDF, select **Print all / PDF** and choose Save as PDF in the browser.

The terminal renderer accepts structured lesson JSON. Save an edited JSON as `visuals/edited.json` inside your extracted Tibyan folder, then render to a fresh folder.

```sh
node scripts/render.mjs "visuals/edited.json" "visuals/revision-2"
```

## 6. Troubleshoot

| Symptom | What to check |
| --- | --- |
| Skill is missing | Reopen the agent in your project and check the installation path. The folder should be named `tibyan` with `SKILL.md` immediately inside it. |
| File or script missing | Run the installation commands from the extracted repository. Refer to lecture paths relative to the study folder in the agent chat. |
| `Already installed` | Back up the old installation outside the skills directory before reinstalling. If you already installed for one host, select the other host by name. |
| Output folder exists | Choose another folder, such as `visuals/demo-2`. |
| Arabic looks different | Open HTML in a current browser. If a slide viewer ignores embedded fonts, install the two bundled TTF files in `fonts`. |
| Rendering failed | Check Node.js 24, then run `node scripts/self-test.mjs`. A TypeScript experimental warning may appear alongside successful tests. |

To uninstall, keep your study outputs in your own project and remove only the intended `tibyan` folder from the installation table. Keep lecture material and results outside the public repository. The agent’s model and privacy settings apply while reading your notes. The export tools run locally.
