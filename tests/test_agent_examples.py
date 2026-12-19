"""Check documented shell examples against the hook agents encounter."""

import pytest
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SHELL_BLOCK = re.compile(r"^```(?:bash|sh|zsh)\n(.*?)^```", re.M | re.S)


@pytest.mark.integration
def test_agent_shell_examples_pass_env_hook():
    hook = ROOT / ".claude/hooks/block-source-env.sh"
    guides = [ROOT / "AGENTS.md", *ROOT.glob(".claude/skills/*/SKILL.md")]
    blocked = []
    for guide in guides:
        content = guide.read_text()
        for block in SHELL_BLOCK.finditer(content):
            # Only the hook runs. Examples can contain deployment or DB commands.
            result = subprocess.run(
                ["bash", str(hook)],
                input=json.dumps({"tool_input": {"command": block[1]}}),
                capture_output=True,
                text=True,
            )
            if result.returncode:
                line = content.count("\n", 0, block.start()) + 1
                blocked.append(f"{guide.relative_to(ROOT)}:{line} {result.stderr}")
    assert not blocked, "\n".join(blocked)


def test_skill_index_resolves_each_invocable_name_once():
    import yaml

    skills = ROOT / ".claude/skills"
    entries = re.findall(r"\[([\w-]+)\]\(([^)]+/SKILL\.md)\)", (skills / "README.md").read_text())
    assert sorted(path for _, path in entries) == sorted(
        str(file.relative_to(skills)) for file in skills.glob("*/SKILL.md")
    )
    for name, path in entries:
        file = skills / path
        metadata = yaml.safe_load(file.read_text().split("---", 2)[1])
        assert name == metadata["name"] == file.parent.name
        assert metadata["description"].strip()
