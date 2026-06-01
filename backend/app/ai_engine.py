from app.models import Scholarship, UserProfile

def calculate_eligibility_score(user: UserProfile, scheme: Scholarship):
    score = 0
    
    # Hard Filters
    if user.annual_income > scheme.max_income: return 0
    if user.community not in scheme.community_eligible and "General" not in scheme.community_eligible: return 0
    if scheme.gender != "All" and user.gender != scheme.gender: return 0

    # Soft Filters (AI Scoring)
    mark_diff = user.marks_percentage - scheme.min_marks
    if mark_diff >= 0:
        score += 60 + (mark_diff * 0.4)
    
    income_ratio = 1 - (user.annual_income / scheme.max_income)
    score += (income_ratio * 40)

    return min(round(score, 2), 99.9)

async def get_ranked_recommendations(user: UserProfile, all_schemes: list):
    ranked_results = []
    for scheme_data in all_schemes:
        scheme = Scholarship(**scheme_data)
        score = calculate_eligibility_score(user, scheme)
        
        if score > 0:
            scheme_dict = scheme.model_dump() if hasattr(scheme, 'model_dump') else scheme.dict()
            scheme_dict["match_score"] = score
            ranked_results.append(scheme_dict)
    
    return sorted(ranked_results, key=lambda x: x["match_score"], reverse=True)