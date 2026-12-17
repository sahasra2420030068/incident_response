
import os
from dotenv import load_dotenv
from hindsight_client import Hindsight

load_dotenv()

BANK_ID = os.getenv("HINDSIGHT_BANK_ID")

client = Hindsight(
    base_url=os.getenv("HINDSIGHT_BASE_URL"),
    api_key=os.getenv("HINDSIGHT_API_KEY"),
    timeout=60.0
)


def create_memory_bank():
    return client.create_bank(
        bank_id=BANK_ID,
        name="Phoenix AI Incident Memory"
    )


def retain_memory(content):
    return client.retain(
        bank_id=BANK_ID,
        content=content
    )


def recall_memory(query):
    response = client.recall(
        bank_id=BANK_ID,
        query=query
    )

    return [item.text for item in response.results]


def reflect_memory(query):
    response = client.reflect(
        bank_id=BANK_ID,
        query=query
    )

    return response.text
