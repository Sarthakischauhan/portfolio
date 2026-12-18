export const install = `pip install symphony-harness
export ANTHROPIC_API_KEY=...  # or any provider key`;

export const quickStart = `import asyncio
from core_ai import build_default_registry
from core_ai import default_model_id
from core_harness import CoreHarness, HarnessConfig, Tool

def read_text(path: str) -> str:
    """Read a UTF-8 text file."""
    with open(path, encoding="utf-8") as file:
        return file.read()

async def main() -> None:
    registry = build_default_registry()
    harness = CoreHarness(
        registry=registry,
        model_id=default_model_id(registry),
        system_prompt="Use tools when useful.",
        config=HarnessConfig(),
        tools=[Tool(read_text)],
    )
    result = await harness.run("Summarize README.md")
    print(result.output_text)

asyncio.run(main())`;

export const events = `def on_event(kind: str, payload: dict) -> None:
    if kind == "text_delta":
        print(payload["delta"], end="", flush=True)
    elif kind == "tool_execution_started":
        print("\\n→", payload["tool_name"])

stop = harness.sink.subscribe(on_event)
result = await harness.run("Summarize README.md")
stop()`;

export const policy = `from core_harness import Addon

class DocsOnly(Addon):
    async def before_tool(self, **call):
        if call["tool_name"] != "read_text":
            return None
        path = call["arguments"].get("path", "")
        if not path.startswith("docs/"):
            return "Only files under docs/ can be read."
        return None  # allow the call

harness = CoreHarness(
    ...,
    tools=[Tool(read_text)],
    addons=[DocsOnly()],
)`;

export const limits = `from core_harness import (
    HarnessConfig,
    HarnessLimitExceeded,
    SubagentAddon,
    compaction_from_config,
)

config = HarnessConfig(
    max_turns=12,
    max_tool_calls=40,
    max_runtime_seconds=300,
)
harness = CoreHarness(
    ...,
    config=config,
    addons=[
        SubagentAddon(),
        compaction_from_config(config),
    ],
)

try:
    result = await harness.run("Review src/")
except HarnessLimitExceeded as error:
    print("Stopped:", error)`;

export const conversation = `first = await harness.run(
    "Read docs/setup.md",
    session_id="setup",
)
follow_up = await harness.run(
    "Now list the install steps",
    conversation=first.messages,
    session_id="setup",
)`;
