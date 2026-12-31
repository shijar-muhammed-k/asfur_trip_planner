import os

from langchain_openai import OpenAIEmbeddings


embeddings = OpenAIEmbeddings(
    model=os.getenv("OPENAI_EMBEDDING_MODEL"),
    dimensions=1536
)