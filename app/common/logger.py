import logging
from logging.handlers import RotatingFileHandler
from pathlib import Path
import json
from langchain_core.messages import BaseMessage, HumanMessage, AIMessage, ToolMessage

# Ensure the logs directory exists
BASE_DIR = Path(__file__).resolve().parent.parent
log_dir = BASE_DIR / "logs"
log_dir.mkdir(parents=True, exist_ok=True)

# Create a dedicated logger for your agent
agent_logger = logging.getLogger("agent_messages")
agent_logger.setLevel(logging.INFO)

# Prevent logs from propagating to the root logger (keeps Uvicorn/FastAPI console clean)
agent_logger.propagate = False

# Rotate logs when they reach 5MB, keeping the last 5 backup files
file_handler = RotatingFileHandler(
    log_dir / "agent.log", maxBytes=5 * 1024 * 1024, backupCount=5, encoding="utf-8"
)

formatter = logging.Formatter(
    "%(asctime)s | %(levelname)s | %(message)s", datefmt="%Y-%m-%d %H:%M:%S"
)
file_handler.setFormatter(formatter)

# Avoid adding duplicate handlers if imported multiple times
if not agent_logger.handlers:
    agent_logger.addHandler(file_handler)



def log_agent_messages(messages: list[BaseMessage], session_id: str = ""):
    prefix = f"[{session_id}] " if session_id else ""

    for msg in messages:
        if isinstance(msg, HumanMessage):
            agent_logger.info(f"{prefix}USER: {msg.content}")

        elif isinstance(msg, AIMessage):
            # 1. Extract only 'text' blocks (skips 'reasoning' & 'encrypted_content')
            if isinstance(msg.content, list):
                text_parts = [
                    block.get("text", "")
                    for block in msg.content
                    if isinstance(block, dict) and block.get("type") == "text"
                ]
                clean_text = "".join(text_parts).strip()
            else:
                clean_text = str(msg.content).strip()

            if clean_text:
                agent_logger.info(f"{prefix}AI: {clean_text}")

            # 2. Log clean tool calls if the AI triggered any
            if msg.tool_calls:
                calls = [
                    {"tool": tc["name"], "args": tc["args"]}
                    for tc in msg.tool_calls
                ]
                agent_logger.info(f"{prefix}TOOL_CALL: {json.dumps(calls)}")

            # 3. Optional: Log token usage summary
            if msg.usage_metadata:
                u = msg.usage_metadata
                agent_logger.info(
                    f"{prefix}TOKENS: in={u.get('input_tokens')} out={u.get('output_tokens')}"
                )

        elif isinstance(msg, ToolMessage):
            # Log tool name and a truncated summary or item count so huge DB results don't bloat logs
            preview = str(msg.content)
            if len(preview) > 300:
                preview = preview[:300] + "... [truncated]"
            agent_logger.info(f"{prefix}TOOL_RESULT ({msg.name}): {preview}")
