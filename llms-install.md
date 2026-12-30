# Install MaxStat MCP

Follow these steps when installing MaxStat MCP for an AI agent or Cline.

MaxStat runs as a hosted Streamable HTTP server. Connect to its URL; no local
clone, build, or package is needed. There is no `maxstat-mcp` npm executable.

## Prerequisites

1. Create an API token in <https://maxstat.ru/dashboard/api>.
2. For Cline, store it in the `MAXSTAT_API_TOKEN` environment variable. For hosted agents,
   use the credential settings described below.
3. Keep the token out of logs, chat messages, and repository files.

## Hosted agents

For Yandex AI Studio, Timeweb Cloud and Just AI Agent Platform, follow the
[cloud setup guide](README.md#российские-ии-платформы). Use the hosted platform’s
credential settings for the API token. Do not ask the user to paste a token into chat.
The Cline environment variable syntax below is specific to Cline.

## Automation

For [n8n workflows](README.md#n8n), import the JSON and bind Header Auth in n8n.
Never embed a token in exported JSON. Each manual search uses 3 credits.
[Salebot and Albato](README.md#salebot-и-альбато) use MCP and REST respectively.

## Cline configuration

Add this server to Cline's MCP settings:

```json
{
  "mcpServers": {
    "maxstat": {
      "type": "streamableHttp",
      "url": "https://maxstat.ru/api/mcp",
      "headers": {
        "X-API-Token": "${env:MAXSTAT_API_TOKEN}"
      },
      "disabled": false
    }
  }
}
```

Cline reads `${env:MAXSTAT_API_TOKEN}` from its process environment before
connecting. Keep the placeholder in settings and set the token locally.

For interactive installation with the Cline CLI, run:

```bash
cline mcp install maxstat --transport http https://maxstat.ru/api/mcp
```

Choose **Static headers** and enter `X-API-Token` with the local token value.
Use the JSON configuration above to keep the token in an environment variable.

## Verification

Reconnect, then check:

1. MCP initialization succeeds with a protocol version that both client
   and server support.
2. `tools/list` returns the 16 MaxStat tools in the
   [tool reference](README.md#инструменты-mcp). Compare their names, not just the count.
3. The read-only `get_account_limits` call returns your account limits.
4. `get_categories` returns the current MAX channel categories.

For `401` errors, check the token and the exact header name: `X-API-Token`.
Keep this header when using the supplied configurations.

If `get_channel_metrics` is missing after an update, reconnect and refresh
`tools/list`.

For `Unknown tool` errors from old webhook-subscription calls, refresh the
client's tool list and remove those calls. The six subscription operations
were removed. `get_account_subscription` still returns billing information.

## What the connection provides

Search MAX channels and posts, read channel profiles, track subscribers,
views, reactions, and publishing activity, inspect post metrics and detected
reposts, and check account credit usage.

Use `get_channel_metrics` for channel indicators on a date at 5 credits per
channel. Pass a string `channel_id` and optional `date` in `YYYY-MM-DD` format.
Omit `date` for the latest available date. Compare channels with the same
returned date and `metrics.version`. Keep `null` values with their `reason`
or `*_reason`. Read the calculation windows and available history dates
from the response. `coverage` describes the data used for mentions.
For a custom date range, use the channel history tools.

Set up monitoring and webhooks separately in the
[dashboard](https://maxstat.ru/dashboard/monitoring). They are outside MCP.
Calling `add_channel` queues a channel for collection; it does not create a monitor.
See the [full tool reference](README.md#инструменты-mcp).
