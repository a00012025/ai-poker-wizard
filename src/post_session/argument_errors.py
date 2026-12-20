"""Safe MCP recovery hints shared by Telegram and the HTTP transports."""
from pydantic import ValidationError


class ToolHint(ValueError):
    """A public recovery instruction. Never include caller or provider data."""


ACCESS_HINT = "Tool access denied. Verify your Telegram identity and account authorization before retrying."
UNKNOWN_TOOL_HINT = "Unknown tool. Use tools/list to select an available tool."


def tool_hint(name: str, exc: Exception) -> str:
    if isinstance(exc, ValidationError) and exc.title in {f"NodeTools.{name}", f"{name}Arguments"}:
        return argument_error(exc)
    if isinstance(exc, ToolHint):
        return str(exc)
    if isinstance(exc, PermissionError):
        return ACCESS_HINT
    if isinstance(exc, TimeoutError):
        return "The tool timed out. Retry later or narrow the request."
    return "Tool execution failed. Retry later and do not infer a result."


def argument_error(exc: ValidationError) -> str:
    # Only expose declared argument/field names. Extra keys and position-map
    # keys are caller input, as are the values in the default traceback.
    hints = []
    for error in exc.errors(include_input=False, include_context=False, include_url=False)[:3]:
        path = error["loc"]
        if error["type"] in {"unexpected_keyword_argument", "extra_forbidden"}:
            path = path[:-1]
        field = ".".join(map(str, path[:2])) or "arguments"
        reason = error["msg"].removeprefix("Value error, ")
        if error["type"] == "literal_error" and path[:1] == ("tags",):
            reason = "Choose 1–6 tags from the published tool schema."
        if error["type"] == "string_pattern_mismatch" and path[-1:] == ("board",):
            reason = "Use rank and suit pairs such as AsKd2h, or omit board for preflop."
        hints.append(f"{field}: {reason}")
    return "Invalid tool parameters. " + " | ".join(hints)
