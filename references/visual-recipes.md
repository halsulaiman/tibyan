# Tibyan v4.1 | Visual recipes

See `references/studio-guide.md` for slide fields. Use `examples/practice.json` as the working contract for an ordinary lecture. Each view contains its v1 `spec` and optionally `figure` and `check`. Pair `figure` with `mind` whenever the visual supports two complementary readings. The student switches between a visual model and a complementary diagram with verbal notes. Add play controls when the underlying relationship is meaningful. Build the data in JSON, without JavaScript or HTML supplied by the user.

## How to choose

- A quantity should be encoded by position, length or proportion. Choose `shares` for parts, `line` for measured samples in order, `bars` for discrete values. State the units. Check totals and axes. Never invent missing points or average mixed units.
- For inclusion, put one boundary inside another. For evidence of a change, show before and after using one scale. For a rule, show at least one counterexample. For a sequence use icons for actions and keep the text below short. Use `loop` only when a return path exists.
- Every topic gets an English summary `spec` as a backup. For a concept outside the prepared types, use the bundled Excalidraw board and the original six-type renderer. A spatial board can illustrate a custom geometry or application. Do not force unrelated course content into an ANN model.
- Choose an English question that requires the learner to predict the result, check a distinction or reason from the figure. Set `recall` to the question, `check.options` to 2–5 distinct short answers in English, `check.answer` to the zero-based index and `check.why` to a concise Arabic rationale. Include the true answer exactly once. Check it by independent calculation. If reliable grading is impossible, omit `check` and leave `recall`. Omit both for a standalone graphic unless the user asks.
- Use `ar` for an explanation of the original setting and identify invented teaching examples. The visual has live values. Notes, source question and the Arabic explanation are fixed during exploration. Avoid mentioning a specific color when position, shape or name is clearer.

## Visual object

Each `figure` is one of the following objects with an optional one-sentence `tip` and optional short `tag`. The title and source pin come from `spec.title` and `spec.kicker`. Aim for 8–12 words in a title and under 104 characters in a tip. Keep English labels short. The 34 local icon names are the filenames in `references/lucide/icons` without their .svg extension.

```json
{"kind":"shares","parts":[{"name":"Reading","value":40,"detail":"Review notes","icon":"book-open"},{"name":"Practice","value":60,"detail":"Apply concepts","icon":"target"}],"unit":"%","tip":"Practice takes three fifths of the session."}
```

| Kind | Required fields and interpretation |
| --- | --- |
| shares | 2–4 `parts` as above. Nonnegative amounts with a positive total. With unit %, they must total 100. |
| bars | 2–6 `items` with `name` and nonnegative numeric `value`. Optional `unit`. |
| line | 2–50 numeric `points` of the form `[[0,2],[1,3],[2,4]]` with increasing x. Specify `x` and `y` axis labels with units. |
| nested | Exactly three levels in `labels`, each an array of three short strings for abbreviation, full term and gloss. `icons` is a list of three icon names. |
| features | `source`, `icon`, three `rows` of [label, value, icon name], `prediction` and `actual`. Shows three inputs feeding f(x). |
| workflow | `steps` of 3–5 arrays, each [stage, icon name, short detail, optional explanation for that step]. Optional `loop` names the return path. |
| timeline | Use `spec.type` timeline with 2–7 events. Provide `figure.tags` with one cue per event. Milestone positions are ordinal. |
| network | `layers` such as [3,4,2]. Fully connected, 2–6 layers of 1–10 units. Optional `labels` for the layer names. |
| folds | Integer `k` between 2 and 7. The validation fold rotates while the test set stays separate. |

## Prepared interactive examples

These teaching models illustrate specific relationships. Use one only when the lecture matches or the user asks for an additional example. Label illustrative numbers as such in the notes. Never attribute defaults to an unrelated source.

| Kind | Model and input |
| --- | --- |
| neuron, sigmoid, functions | `z` from −4 to 4 in steps of 0.25. The step is 1 at zero. Functions compares sigmoid, tanh, ReLU and softmax([z,0,1]). |
| gates, xor, cases | `pair` is a string 00, 01, 10 or 11. The XOR hidden units compute OR and AND. The output uses step(h₁ − 2h₂ − 0.5). NOT uses the first input. |
| space | Maps the XOR square to three hidden points. |
| update | A two-input perceptron, e.g. `{"kind":"update","x":[2,1],"w":[0.3,0.2],"b":0.1,"y":0}`. Initial rate 0.1, selectable 0 to 0.3. Check the score after one update. |
| truth | Binary signed-error matrix e = y − ŷ. |
| loss | Three illustrative losses [2,4,L₃] with L₃ selectable. |
| boundary | Illustrative decision boundary x₁ + x₂ + b = 0, adjustable b. |
| direction | Fully connected 3–4–3–1 example, one highlighted forward or backward path. |
| chain | Three derivative factors 2, 0.5, x. |
| descent | J(w) = 1.25w² at w = 0.8. Change the learning rate for a single step. |
| convex | Three example curves contrast flat minima, a strict quadratic and a nonconvex landscape. |
| width | Fully connected 3–n–n–2 model. The counts include one bias per non-input unit. |

## Output and QA

The 24 example screens in the delivered demonstration are authored from the user's lecture. This directory stays free of lecture data. To customize an existing gallery, use its Source JSON and re-run the command from SKILL.md. Remove `state` and `selected` after changing the number, order, or grading of views.

Use the complete HTML for study and the diagram for insertion in notes. A student can choose among the built-in styles, reposition a short note on a visual, show or hide Arabic and export SVG or PNG with Arabic. English notes are editable independently. For arbitrary movement of nodes use an Excalidraw scene. The gallery never needs a server. A browser must allow local JavaScript for interactions and downloads. Progress is stored in a saved HTML or JSON copy, with no remote storage.

Use the absolute directory containing the active `SKILL.md` in place of `<skill-dir>`. The first command below exercises a set of practice exercises. The second builds a legacy data set. Change output names if they already exist.

```sh
node "<skill-dir>/scripts/combine.mjs" "<skill-dir>/examples/practice.json" "practice-preview.html"
node "<skill-dir>/scripts/combine.mjs" "<skill-dir>/examples/lesson.json" "baseline-preview.html"
```

