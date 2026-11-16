from typing import Any, Dict
from agents.base_agent import BaseAgent


class OrchestratorAgent(BaseAgent):
    """
    Coordinates multi-agent workflow:
    1. Directs image to DiseaseDiagnosisAgent.
    2. Sends diagnosis output & environmental parameters to WeatherContextAgent.
    3. Triggers AdvisoryAgent to compile comprehensive treatment guidance.
    4. Aggregates results for the client response.
    """

    def __init__(self):
        super().__init__(name="OrchestratorAgent", role="Workflow Coordinator")

    async def process(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Phase 1 coordination pipeline stub.
        Full agentic graph orchestration will be implemented in Phase 2.
        """
        # Workflow stub
        return {
            "status": "coordinated",
            "pipeline": ["DiseaseDiagnosisAgent", "WeatherContextAgent", "AdvisoryAgent"],
            "context_summary": f"Orchestrating diagnosis for plant: {context.get('plant', 'unknown')}"
        }

