from abc import ABC, abstractmethod
from typing import Any, Dict


class BaseAgent(ABC):
    """
    Abstract base class for all AI agents in PRJ-17.
    Defines lifecycle methods and common context handling.
    """

    def __init__(self, name: str, role: str):
        self.name = name
        self.role = role

    @abstractmethod
    async def process(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Process incoming state context and return updated agent output.
        Must be implemented by concrete agent classes.
        """
        pass

    def __repr__(self) -> str:
        return f"<Agent: {self.name} ({self.role})>"

