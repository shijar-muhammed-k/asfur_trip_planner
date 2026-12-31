import os
from langchain_openai import ChatOpenAI

from agent.tools import (
    search_packages,
    search_departures,
    get_itinerary,
    semantic_search,
    get_package
)

llm = ChatOpenAI(
    model=os.getenv("OPENAI_MODEL"),
    timeout=30,
    max_retries=2
)

tools = [
    search_packages,
    search_departures,
    get_itinerary,
    semantic_search,
    get_package
]

llm_with_tools = llm.bind_tools(tools)