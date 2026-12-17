
from hindsight_service import (
    create_memory_bank,
    retain_memory,
    recall_memory,
    reflect_memory
)

print("Connecting to Hindsight...")

create_memory_bank()

print("Memory bank created successfully!")

retain_memory("""
Synthetic Incident: INC-001
Service: Payment API
Severity: P1 Critical
Error: HTTP 503 Service Unavailable

Root Cause:
Database connection pool exhausted
due to unreleased connections.

Resolution:
Fixed the database connection leak,
restarted the service and verified
successful checkout transactions.

Status: Resolved
""")

print("Incident stored successfully!")

memories = recall_memory(
    "Previous payment service failures"
)

print("\nRECALLED MEMORIES:")

for memory in memories:
    print(memory)

print("\nAI REFLECTION:")

answer = reflect_memory(
    "What should engineers investigate first "
    "if a similar payment service failure occurs?"
)

print(answer)
from hindsight_service import client

client.close()