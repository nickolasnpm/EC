# Connect Claude Code to Azure Boards

[`.mcp.json`](../../.mcp.json) configures the `azure-devops` MCP server, which lets Claude Code read work items. The configuration is shared, but each developer uses their own personal access token (PAT). Never commit a token.

You need Node.js 20 or later as your default `node`, and access to the `School Management Portal` project in the `nickolasnpmdev2` organisation.

1. In Azure DevOps, open **User settings → Personal access tokens → New Token**. Select the `nickolasnpmdev2` organisation and only these scopes: **Work Items: Read** and **Project and Team: Read**. Keep it read-only, because the server also loads tools that can edit work items.
2. Set `PERSONAL_ACCESS_TOKEN` to the base64 encoding of `<any text>:<token>`. The raw token doesn't work.

   macOS: run this and paste the token when prompted. It is stored in your Keychain.

   ```bash
   security add-generic-password -U -a "$USER" -s azure-devops-mcp -w
   ```

   Then add this line to `~/.zshrc`, or to `~/.bash_profile` if `echo $SHELL` prints `/bin/bash`:

   ```bash
   export PERSONAL_ACCESS_TOKEN="$(printf 'ado:%s' "$(security find-generic-password -s azure-devops-mcp -w)" | base64)"
   ```

   Linux: run this and paste the token. It is stored in a file only you can read.

   ```bash
   (umask 077; read -rsp 'PAT: ' t; printf 'ado:%s' "$t" | base64 | tr -d '\n' > ~/.azure-devops-pat)
   ```

   Then add this line to your shell profile:

   ```bash
   export PERSONAL_ACCESS_TOKEN="$(cat ~/.azure-devops-pat)"
   ```

   Windows (PowerShell): run this and paste the token. It is stored in your user environment variables.

   ```powershell
   $t = [Net.NetworkCredential]::new('', (Read-Host 'PAT' -AsSecureString)).Password
   [Environment]::SetEnvironmentVariable('PERSONAL_ACCESS_TOKEN', [Convert]::ToBase64String([Text.Encoding]::UTF8.GetBytes("ado:$t")), 'User')
   ```

3. Quit and reopen your terminal or VS Code, start Claude Code in the repository root and approve the `azure-devops` server if asked. You may not see a prompt.
4. Run `/mcp` to check that it is connected, then ask Claude to read a work item. The server can show as connected even with a wrong token, so only a successful read proves the setup.

If it stops working later, check whether your token has expired.
