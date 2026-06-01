from pydantic import BaseModel
from typing import List

class Scholarship(BaseModel):
    name: str
    description: str
    amount: str  # Changed to str to match the React UI (e.g., "₹1,000")
    community_eligible: List[str]
    min_marks: float
    max_income: int
    gender: str
    link: str

class UserProfile(BaseModel):
    name: str
    community: str
    marks_percentage: float
    annual_income: int
    gender: str