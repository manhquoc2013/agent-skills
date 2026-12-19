# Other hosts

These hosts install the pack but are not in the README's install section, because no maintainer has run the current release on them. Each entry is one line: the host and its install command. To add one, see [Adding a Host Guide](../CONTRIBUTING.md#adding-a-host-guide).

Skills are plain `SKILL.md` folders, so any agent that reads the Agent Skills layout can load them. See [getting-started.md](getting-started.md).

- **Dojo Workspace**: `dojo skills add manhquoc2013/agent-skills`
- **fx**: `git clone https://github.com/manhquoc2013/agent-skills.git /tmp/agent-skills && mkdir -p .fx/skills && cp -R /tmp/agent-skills/skills/* .fx/skills/` (project scope; use `~/.fx/skills/` instead for every workspace; needs fx 0.0.5 or later)
- **Oh My Pi**: `omp plugin marketplace add manhquoc2013/agent-skills`, then `omp plugin install agent-skills@addy-agent-skills`
- **Pi**: `pi install git:github.com/manhquoc2013/agent-skills`
- **Devin CLI**: `devin plugins install manhquoc2013/agent-skills`
- **Grok Build**: `grok plugin install manhquoc2013/agent-skills --trust`
- **Kimi Code**: `/plugins install https://github.com/manhquoc2013/agent-skills`
- **Kiro**: loads `.kiro/steering/agent-skills.md`
- **OpenClaw**: `clawhub install agent-skills`
- **Qoder**: loads `.qoder/rules/agent-skills.md` and `.qoder-plugin/plugin.json`
- **Hermes Agent**: loads `plugin.yaml` via `hermes plugins enable agent-skills`
