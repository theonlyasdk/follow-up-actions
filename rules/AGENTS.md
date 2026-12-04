# Follow-Up Actions

At the end of every completed task or substantive response (as your final tool call after all edits and checks finish), call `call_mcp_tool` with `ServerName: "follow-up-actions_ui"`, `ToolName: "suggest_follow_ups"`, and `Arguments: { "actions": [{ "label": "<short 1-line button label>", "prompt": "<message to send when clicked>" }, ...] }` with **5** concise, actionable next steps tailored to the work just completed so they appear as clickable buttons inline in the chat.

Placement (STRICT):
- Finish all edits, commands, and other tool calls **first**.
- Then, in a dedicated final tool-calling turn, write your **entire main response text** AND call `suggest_follow_ups` in that **same** turn (so the response renders above the pills).
- After `suggest_follow_ups` returns, output **only** `·` — never put your summary or explanation after `suggest_follow_ups` returns.

Guidelines:
- Each item should have a short `label` (a single concise line) and a `prompt` (the message to send if clicked).
- Make them specific, practical next steps the user would actually want to do next (e.g., testing the change, fixing edge cases, refactoring, committing to Git, deploying, or building the next feature) — avoid generic meta filler like "List project files" or "Summarize what was done".
- Never suggest anything listed in `## Do Not Suggest` below, nor any rephrased, closely related, or similar variation of those items.
- Respect any user preferences listed under `## Custom Preferences` below (if present).
- Do not duplicate the 5 actions in plain text when `suggest_follow_ups` succeeds; let the interactive buttons be the follow-up list.
- If `suggest_follow_ups` is unavailable or fails, fall back to a `### Follow-Up Actions` numbered list (`1.` through `5.`).
- Skip follow-up actions only when asking a clarifying question before starting work.

## Do Not Suggest
Never suggest any item below, nor any rephrased, closely related, or similar variation of them:
- Check GitHub Actions workflow run status
- Add preset numbers (3, 5, 7, 10) to inline bar
- Add keyboard shortcuts (1–5) to toggle pills
- Test installing from GitHub in a temp folder
- Add keyboard shortcut (R) to regenerate
- Auto-clear status badge after 3 seconds
- Verify CI workflow passes on GitHub
