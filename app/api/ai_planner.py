from fastapi import APIRouter, HTTPException
from uuid import uuid4

from agent.graph import graph
from schemas.chat import ChatRequest, ChatResponse
from common.logger import log_agent_messages

router = APIRouter()

@router.post('/')
def chat(
    data: ChatRequest,
):
    thread_id = data.thread_id or uuid4()
    config = {
        "configurable": {
            "thread_id": (thread_id)
        },
        "recursion_limit": 15
    }

    try:
        result = graph.invoke(
            {
                "messages": [
                    ("human", data.message)
                ]
            },
            config=config
        )

    except RecursionError:
        raise HTTPException(status_code=500, detail="I'm not sure if I can plan this trip. Please try a different query.")
    except Exception:
        raise HTTPException(status_code=500, detail="Internal error. Please try again later.")
    
    log_agent_messages(result["messages"], thread_id)

    return ChatResponse(
        thread_id=thread_id,
        message=result["messages"][-1].text
    )