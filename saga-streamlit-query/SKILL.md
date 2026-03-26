---
name: saga-streamlit-query
description: Use when the user wants to query the internal Saga 数据查询 Streamlit app at 172.26.147.192:8501, especially for natural-language data questions that should be sent through the web UI after login.
---

# Saga Streamlit Query

Use this skill for the internal `Saga 数据查询` Streamlit page.

## When to use

- The user wants you to ask the internal data-query agent a question
- The query should be submitted through the Streamlit web UI
- You need to log in, set a date range, send a natural-language prompt, and read back the result

## Workflow

1. Run `scripts/query_saga_streamlit.js` with a prompt.
2. Pass `--date-range` when the query needs a specific time window.
3. Read the stdout summary first.
4. If a result table is returned, report the key value(s) to the user.
5. If the page keeps showing `正在查询数据...`, rerun once with a longer timeout before concluding it is still running.

## Command

```powershell
node scripts/query_saga_streamlit.js --prompt "台服2.26-3.26，恶龙本910022的dps，需要取每个玩家最大的dps，查看整体75分位值，持续时长大于120s" --date-range "2026/02/26 – 2026/03/26"
```

## Defaults

- URL: `http://172.26.147.192:8501`
- Username: `muffin`
- Password: `saga2026`

Override with env vars when needed:

- `SAGA_QUERY_URL`
- `SAGA_QUERY_USERNAME`
- `SAGA_QUERY_PASSWORD`

## Output handling

- Prefer the result table over the body text when both are present
- Report scientific notation in a human-friendly form when useful
- If no table appears, summarize the agent's visible response text
