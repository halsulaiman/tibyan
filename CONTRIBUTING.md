# Contributing to Tibyan

Changes should help someone understand a concept, study a source or edit a visual. Use a small invented lesson to reproduce behavior. Keep real course files, file paths, quiz responses, personal details and access keys out of issues and pull requests.

## Local checks

Use Node.js 24 and Python 3 for the separate contrast check. The renderer has no package installation step.

```sh
node scripts/manifest.mjs
node scripts/self-test.mjs
node scripts/test-release.mjs
python3 -B scripts/contrast-check.py
```

The manifest checks exact bytes, including the local integrations. After an intentional change to installed files, inspect the diff, run `node scripts/manifest.mjs --write`, then rerun the checks. Review every added path before committing. The manifest detects accidental changes. It is not a signature.

## Review changes

- Keep `SKILL.md` as the single entry point for both hosts. Test a path containing spaces. Do not hardcode an account or a user directory.
- Run `node scripts/render.mjs --demo visuals/demo` with a fresh destination. Inspect English labels, Cairo Arabic, native PowerPoint shapes and the saved HTML. Verify repeated saves and opening edited source JSON.
- For a new upstream dependency, record its license, exact source paths, commit and Git blob IDs in the inventories. Store original skill instructions as `UPSTREAM.md`. Keep executable adapters in `scripts`. Document which parts run.
- Keep both usage guides in sync. Refresh the screenshot when the demo changes. The Word document provides the example text and the renderer reads the prepared `examples/mean.json`.
- Report security-sensitive issues privately to the maintainer when that channel is available.

## المساهمة بالعربي

استخدم مثالًا من إنشائك، واحتفظ بملفاتك الدراسية ونتائجك خارج المستودع. نفّذ الاختبارات أعلاه، وراجع اتجاه العربية وخط كايرو وقابلية تعديل الشرائح. عند تغيير خيار للمستخدم، حدّث الدليلين العربي والإنجليزي معًا. راجع قائمة الملفات قبل كل إصدار.
