from fastapi import FastAPI, HTTPException, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime
import pandas as pd
import math

app = FastAPI()

# --- 1. MIDDLEWARE (Allows React to talk to Python) ---
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- 2. DATABASE CONNECTION (MongoDB) ---
MONGO_DETAILS = "mongodb://localhost:27017" 
client = AsyncIOMotorClient(MONGO_DETAILS)
db = client["scholarship_db"]

# Your 5 Main Collections:
user_collection = db["users"]
scheme_collection = db["schemes"]
application_collection = db["applications"]
admin_collection = db["admin"]
account_collection = db["accounts"] # <-- Correctly placed AFTER db is created

class SaveSchemeRequest(BaseModel):
    email: str
    scheme_name: str

# --- 3. DATA MODELS ---

# 1. Users Collection
class UserProfile(BaseModel):
    user_id: Optional[str] = None
    name: str
    age: str
    income: str
    gender: str
    community: str
    educationLevel: str
    district: str

# 2. Schemes Collection
class Scholarship(BaseModel):
    scheme_id: Optional[str] = None
    name: str
    description: str
    amount: str
    link: str
    eligibility: Optional[dict] = None
    benefits: Optional[str] = None
    deadline: Optional[str] = None
    required_documents: Optional[List[str]] = None
    match_score: Optional[float] = None

# 3. Accounts Collection (For Login/Register)
class UserAccount(BaseModel):
    email: str
    password: str

# --- 4. ROUTES ---

# A. Add Scheme (Manual Entry)
@app.post("/admin/add-scheme")
async def add_scheme(scheme: Scholarship):
    try:
        await scheme_collection.insert_one(scheme.dict())
        return {"message": "Scheme successfully added to database!"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# B. Upload Excel Dataset (UPGRADED for Age, Gender, Education)
@app.post("/admin/upload-dataset")
async def upload_dataset(file: UploadFile = File(...)):
    try:
        df = pd.read_excel(file.file)
        df = df.fillna("")
        schemes_data = df.to_dict(orient="records")
        
        formatted_schemes = []
        for row in schemes_data:
            if not row.get("Name"): continue

            # Handle Income
            raw_income = row.get("Max_Income", "")
            if isinstance(raw_income, (int, float)) and not math.isnan(raw_income):
                max_income = int(raw_income)
            elif str(raw_income).isdigit():
                max_income = int(raw_income)
            else:
                max_income = 9999999

            # Handle Age
            min_age = int(row.get("Min_Age")) if str(row.get("Min_Age", "")).isdigit() else 0
            max_age = int(row.get("Max_Age")) if str(row.get("Max_Age", "")).isdigit() else 99

            scheme = {
                "name": str(row.get("Name", "Unnamed Scheme")),
                "description": str(row.get("Description", "")),
                "amount": str(row.get("Amount", "Variable")),
                "link": str(row.get("Link", "#")),
                "benefits": str(row.get("Benefits", "")),
                "deadline": str(row.get("Deadline", "")),
                "eligibility": {
                    "max_income": max_income,
                    "target_community": str(row.get("Target_Community", "All")),
                    "target_education": str(row.get("Target_Education", "All")),
                    "min_age": min_age,
                    "max_age": max_age,
                    "gender": str(row.get("Gender", "All"))
                },
                "required_documents": [d.strip() for d in str(row.get("Documents", "")).split(",")] if row.get("Documents") else []
            }
            formatted_schemes.append(scheme)

        if formatted_schemes:
            # Delete old schemes so we don't have duplicates
            await scheme_collection.delete_many({}) 
            await scheme_collection.insert_many(formatted_schemes)
            return {"message": f"Successfully uploaded {len(formatted_schemes)} schemes!"}
        return {"message": "No valid data found."}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# C. Save Profile
@app.post("/save-profile/{user_email}")
async def save_profile(user_email: str, profile: UserProfile):
    try:
        profile_data = profile.dict()
        profile_data["user_id"] = user_email
        await user_collection.update_one(
            {"user_id": user_email}, 
            {"$set": profile_data}, 
            upsert=True
        )
        return {"message": "Profile saved successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# D. Get Profile
@app.get("/get-profile/{user_email}")
async def get_profile(user_email: str):
    profile = await user_collection.find_one({"user_id": user_email}, {"_id": 0})
    if profile:
        return profile
    return {}

# E. AI Recommendation Engine (UPGRADED with Strict Filtering)
@app.post("/recommend")
async def recommend_scholarships(profile: UserProfile):
    try:
        all_schemes = await scheme_collection.find().to_list(1000)
        matches = []
        
        # Convert user data to numbers for comparison
        user_income = int(profile.income) if profile.income.isdigit() else 0
        user_age = int(profile.age) if profile.age.isdigit() else 0
        
        for scheme in all_schemes:
            score = 0
            eligibility = scheme.get("eligibility", {})
            
            # --- 1. STRICT AGE FILTER ---
            min_age = eligibility.get("min_age", 0)
            max_age = eligibility.get("max_age", 99)
            if not (min_age <= user_age <= max_age):
                continue 

            # --- 2. STRICT GENDER FILTER ---
            target_gender = eligibility.get("gender", "All")
            if target_gender.lower() != "all" and target_gender.lower() != profile.gender.lower():
                continue 

            # --- 3. STRICT EDUCATION FILTER ---
            target_edu = eligibility.get("target_education", "All")
            if target_edu != "All" and target_edu != profile.educationLevel:
                continue 

            # --- 4. STRICT COMMUNITY FILTER (NEW FIX) ---
            target_community = eligibility.get("target_community", "All")
            if target_community != "All" and target_community != profile.community:
                continue # If community doesn't match, HIDE the card completely!

            # --- 5. STRICT INCOME FILTER & SCORING ---
            max_income = eligibility.get("max_income", 9999999)
            if user_income <= max_income:
                score = 100 # If they survived all 5 strict filters, it's a 100% perfect match!
            else:
                continue # If income is too high, HIDE the card!

            # Add to matches if they passed everything
            matches.append({
                "name": scheme.get("name", "Unknown"),
                "description": scheme.get("description", ""),
                "amount": scheme.get("amount", "Contact for details"),
                "link": scheme.get("link", "#"),
                "match_score": score
            })

        return {"matches": sorted(matches, key=lambda x: x["match_score"], reverse=True)}
    except Exception as e:
        raise HTTPException(status_code=500, detail="Internal Server Error")

# --- SECURITY ROUTES (Login & Register) ---

# G. Register a New User
@app.post("/register")
async def register(account: UserAccount):
    existing_user = await account_collection.find_one({"email": account.email})
    if existing_user:
        raise HTTPException(status_code=400, detail="Email already exists!")
    
    # Save the new user to MongoDB
    await account_collection.insert_one(account.dict())
    return {"message": "Registration successful"}

# H. Login an Existing User
@app.post("/login")
async def login(account: UserAccount):
    # Look for a user that matches BOTH the exact email AND password
    user = await account_collection.find_one({
        "email": account.email, 
        "password": account.password
    })
    
    # --- THIS IS THE MOST IMPORTANT PART ---
    if not user:
        # IF THEY TYPE A WRONG PASSWORD OR FAKE EMAIL, BLOCK THEM:
        raise HTTPException(status_code=401, detail="Invalid email or password")
    # ---------------------------------------
        
    return {"message": "Login successful", "email": account.email}


# F. Health Check
@app.get("/")
def read_root():
    return {"status": "TN Scholar AI Backend is Running"}


# --- SERVER RUN COMMAND (Must be at the very bottom) ---
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

# F. Admin: Delete a Scheme
@app.delete("/admin/delete-scheme/{scheme_name}")
async def delete_scheme(scheme_name: str):
    try:
        # Look for the scheme by name and delete it
        result = await scheme_collection.delete_one({"name": scheme_name})
        
        if result.deleted_count == 1:
            return {"message": f"Successfully deleted '{scheme_name}'"}
        else:
            raise HTTPException(status_code=404, detail="Scheme not found. Check spelling.")
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# G. Toggle Save/Bookmark a Scheme
@app.post("/toggle-save-scheme")
async def toggle_save_scheme(req: SaveSchemeRequest):
    try:
        # FIX: Search by "user_id" instead of "email"
        user = await user_collection.find_one({"user_id": req.email})
        if not user:
            raise HTTPException(status_code=404, detail="User profile not found")
        
        saved = user.get("saved_schemes", [])
        
        if req.scheme_name in saved:
            saved.remove(req.scheme_name)
            msg = "Removed from saved"
        else:
            saved.append(req.scheme_name)
            msg = "Added to saved"
            
        # FIX: Update using "user_id"
        await user_collection.update_one(
            {"user_id": req.email}, 
            {"$set": {"saved_schemes": saved}}
        )
        return {"message": msg, "saved_schemes": saved}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# H. Get all Saved Schemes for a User
@app.get("/saved-schemes/{email}")
async def get_saved_schemes(email: str):
    # FIX: Search by "user_id" instead of "email"
    user = await user_collection.find_one({"user_id": email})
    if not user:
        return {"saved_schemes": [], "schemes_data": []}
    
    saved_names = user.get("saved_schemes", [])
    
    schemes_cursor = scheme_collection.find({"name": {"$in": saved_names}})
    schemes_data = []
    async for scheme in schemes_cursor:
        schemes_data.append({
            "name": scheme.get("name"),
            "description": scheme.get("description", ""),
            "amount": scheme.get("amount", ""),
            "link": scheme.get("link", "#")
        })
        
    return {"saved_schemes": saved_names, "schemes_data": schemes_data}

# --- SERVER RUN COMMAND (Must be at the very bottom) ---
if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)