from langgraph.graph import StateGraph, START
from langgraph.prebuilt import ToolNode, tools_condition
from langgraph.checkpoint.memory import InMemorySaver

from .state import TravelPlannerState
from .nodes import chat_node
from .llm import tools


builder = StateGraph(TravelPlannerState)

builder.add_node("chat", chat_node)
builder.add_node("tools", ToolNode(tools))

builder.add_edge(START, "chat")
builder.add_conditional_edges("chat", tools_condition)
builder.add_edge("tools", "chat")

checkpointer = InMemorySaver()

graph = builder.compile(checkpointer=checkpointer)