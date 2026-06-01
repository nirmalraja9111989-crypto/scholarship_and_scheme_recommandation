import asyncio
from motor.motor_asyncio import AsyncIOMotorClient

# Connect to your database
MONGO_DETAILS = "mongodb://localhost:27017"
client = AsyncIOMotorClient(MONGO_DETAILS)
db = client["scholarship_db"]
scheme_collection = db["schemes"]

# Your sample dataset
sample_schemes = [
    {
        "name": "Post Matric Scholarship for Minorities",
        "description": "Financial assistance to meritorious minority students for higher education.",
        "amount": "₹10,000 per year",
        "link": "https://scholarships.gov.in/",
        "eligibility": {
            "max_income": 200000,
            "target_community": "Minority"
        },
        "benefits": "Tuition fee coverage and maintenance allowance",
        "deadline": "2026-08-30",
        "required_documents": ["Income Certificate", "Community Certificate", "Previous Marksheet", "Aadhar"]
    },
    {
        "name": "First Graduate Fee Concession (Tamil Nadu)",
        "description": "Tuition fee waiver for students who are the first in their family to attend college.",
        "amount": "Full Tuition Fee Waiver",
        "link": "https://tneadte.gov.in/",
        "eligibility": {
            "max_income": 9999999, # No income limit
            "target_community": "All"
        },
        "benefits": "Complete waiver of tuition fees for 4 years",
        "deadline": "2026-07-15",
        "required_documents": ["First Graduate Certificate", "Ration Card", "TNEA Allotment Order"]
    },
    {
        "name": "BC/MBC/DNC Scholarship",
        "description": "State government scholarship for Backward Classes, Most Backward Classes, and Denotified Communities.",
        "amount": "₹5,000 - ₹8,000",
        "link": "https://bcmbcmw.tn.gov.in/",
        "eligibility": {
            "max_income": 250000,
            "target_community": "OBC (BC/MBC)"
        },
        "benefits": "Annual financial grant for college expenses",
        "deadline": "2026-09-30",
        "required_documents": ["Community Certificate", "Income Certificate", "Bank Passbook", "Aadhar"]
    }
]

async def seed_database():
    print("Clearing old test data...")
    await scheme_collection.delete_many({}) # Clears out old data so you don't get duplicates
    
    print("Uploading new dataset...")
    result = await scheme_collection.insert_many(sample_schemes)
    print(f"Successfully uploaded {len(result.inserted_ids)} schemes!")

# Run the script
if __name__ == "__main__":
    asyncio.run(seed_database())