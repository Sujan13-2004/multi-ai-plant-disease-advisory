from pydantic import BaseModel
from typing import Dict, Any, List


class HealthCheck(BaseModel):
    status: str
    project_id: str
    project_name: str
    version: str
    approved_components: List[str]
    details: Dict[str, Any]
