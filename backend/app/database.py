from motor.motor_asyncio import AsyncIOMotorClient

MONGO_URL = "mongodb://localhost:27017" 
client = AsyncIOMotorClient(MONGO_URL)
database = client.scholarship_db

scholarship_collection = database.get_collection("schemes")
user_collection = database.get_collection("users")