from fastapi import FastAPI, HTTPException, Depends, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
from dotenv import load_dotenv
from bson import ObjectId
import os
import logging
import smtplib
import csv
import io
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import jwt
from passlib.context import CryptContext

load_dotenv()

# Logging setup
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="CSE Airbus Atlantic API")

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# MongoDB connection
MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client.cse_airbus_db

# Collections
offers_collection = db.offers
flyers_collection = db.flyers
favorites_collection = db.favorites
activity_logs_collection = db.activity_logs
users_collection = db.users

# Security
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
SECRET_KEY = os.getenv("JWT_SECRET_KEY", "your-secret-key-change-in-production")
ADMIN_EMAIL = "sullivan.gautier@airbus.com"

# Models
class OfferCategory:
    SHOPPING = "Commerce"
    RESTAURATION = "Restauration"
    SERVICES = "Services & Maison"
    LOISIRS = "Loisirs & Sport"
    BILLETTERIE = "Billetterie"
    AUTOMOBILE = "Automobile"
    VOYAGES = "Voyages"
    BIEN_ETRE = "Bien-être & Soins"
    AUTRES = "Autres"

class Offer(BaseModel):
    id: Optional[str] = None
    name: str
    address: str
    phone: Optional[str] = None
    promotion: str
    howTo: str
    category: str
    logoUrl: Optional[str] = None
    backgroundImage: Optional[str] = None
    createdAt: Optional[str] = None
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class Flyer(BaseModel):
    id: Optional[str] = None
    imageUrl: str
    altText: str

class LoginRequest(BaseModel):
    username: str
    password: str

class FavoriteToggle(BaseModel):
    offerId: str
    userId: str = "default"  # For simplicity, using default user

class RequestOfferData(BaseModel):
    firstName: str
    lastName: str
    email: str
    phone: Optional[str] = None
    businessName: str
    category: str
    address: str
    description: str
    latitude: Optional[float] = None
    longitude: Optional[float] = None

class ActivityLog(BaseModel):
    action: str
    user: str
    details: dict
    timestamp: str

class BulkOffersImport(BaseModel):
    offers: List[Offer]

# Admin credentials
ADMIN_USERNAME = "admin"
ADMIN_PASSWORD = "cgt-admin-2024!"

# Startup event to initialize data
@app.on_event("startup")
async def startup_db_client():
    # Check if we need to initialize data
    offers_count = await offers_collection.count_documents({})
    if offers_count == 0:
        logger.info("Initializing database with default data...")
        await initialize_default_data()
    logger.info("Database connected and ready")

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

# Health check
@app.get("/api/health")
async def health_check():
    return {"status": "healthy", "timestamp": datetime.now().isoformat()}

# Auth endpoints
@app.post("/api/auth/login")
async def login(credentials: LoginRequest):
    if credentials.username == ADMIN_USERNAME and credentials.password == ADMIN_PASSWORD:
        return {"success": True, "message": "Login successful"}
    raise HTTPException(status_code=401, detail="Invalid credentials")

# Offers endpoints
@app.get("/api/offers")
async def get_offers():
    offers = await offers_collection.find().to_list(None)
    for offer in offers:
        offer["id"] = str(offer["_id"])
        del offer["_id"]
    return offers

@app.post("/api/offers")
async def create_offer(offer: Offer):
    offer_dict = offer.dict(exclude={"id"})
    offer_dict["createdAt"] = datetime.now().isoformat()
    result = await offers_collection.insert_one(offer_dict)
    offer_dict["id"] = str(result.inserted_id)
    offer_dict["_id"] = str(result.inserted_id)
    return offer_dict

@app.put("/api/offers/{offer_id}")
async def update_offer(offer_id: str, offer: Offer):
    offer_dict = offer.dict(exclude={"id"})
    
    # Handle both ObjectId and string IDs
    try:
        # Try to convert to ObjectId
        query_id = ObjectId(offer_id)
    except:
        # If it fails, use the string ID as-is
        query_id = offer_id
    
    result = await offers_collection.update_one(
        {"_id": query_id},
        {"$set": offer_dict}
    )
    if result.modified_count == 0:
        raise HTTPException(status_code=404, detail="Offer not found")
    return {"success": True, "message": "Offer updated"}

@app.delete("/api/offers/{offer_id}")
async def delete_offer(offer_id: str):
    try:
        # Convert string ID to ObjectId for MongoDB query
        object_id = ObjectId(offer_id)
    except:
        raise HTTPException(status_code=400, detail="Invalid offer ID format")
    
    result = await offers_collection.delete_one({"_id": object_id})
    if result.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Offer not found")
    return {"success": True, "message": "Offer deleted"}

# Flyers endpoints
@app.get("/api/flyers")
async def get_flyers():
    flyers = await flyers_collection.find().to_list(None)
    for flyer in flyers:
        flyer["id"] = str(flyer["_id"])
        del flyer["_id"]
    return flyers

@app.post("/api/flyers")
async def create_flyer(flyer: Flyer):
    flyer_dict = flyer.dict(exclude={"id"})
    result = await flyers_collection.insert_one(flyer_dict)
    flyer_dict["id"] = str(result.inserted_id)
    # Remove the MongoDB _id field if it exists to avoid serialization issues
    if "_id" in flyer_dict:
        del flyer_dict["_id"]
    return flyer_dict

@app.delete("/api/flyers")
async def delete_flyers(flyer_ids: List[str]):
    # Handle both ObjectId and string IDs
    ids_to_delete = []
    for flyer_id in flyer_ids:
        try:
            # Try to convert to ObjectId
            ids_to_delete.append(ObjectId(flyer_id))
        except:
            # If it fails, use the string ID as-is
            ids_to_delete.append(flyer_id)
    
    result = await flyers_collection.delete_many({"_id": {"$in": ids_to_delete}})
    return {"success": True, "deleted_count": result.deleted_count}

# Favorites endpoints
@app.get("/api/favorites/{user_id}")
async def get_favorites(user_id: str = "default"):
    user_favs = await favorites_collection.find_one({"userId": user_id})
    if not user_favs:
        return {"favorites": []}
    return {"favorites": user_favs.get("favorites", [])}

@app.post("/api/favorites/toggle")
async def toggle_favorite(data: FavoriteToggle):
    user_favs = await favorites_collection.find_one({"userId": data.userId})
    
    if not user_favs:
        # Create new favorites document
        await favorites_collection.insert_one({
            "userId": data.userId,
            "favorites": [data.offerId]
        })
        return {"favorites": [data.offerId]}
    
    favorites = user_favs.get("favorites", [])
    if data.offerId in favorites:
        favorites.remove(data.offerId)
    else:
        favorites.append(data.offerId)
    
    await favorites_collection.update_one(
        {"userId": data.userId},
        {"$set": {"favorites": favorites}}
    )
    
    return {"favorites": favorites}

# Initialize default data
async def initialize_default_data():
    # Check if flyers already exist
    flyers_count = await flyers_collection.count_documents({})
    if flyers_count == 0:
        initial_flyers = [
            {
                "_id": "flyer-1",
                "imageUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD...",
                "altText": "Flyer promotionnel pour un voyage organisé par le CSE."
            },
            {
                "_id": "flyer-2",
                "imageUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD...",
                "altText": "Flyer pour l'arbre de Noël du CSE avec des informations sur l'événement."
            }
        ]
        try:
            await flyers_collection.insert_many(initial_flyers)
        except Exception as e:
            logger.warning(f"Flyers already exist: {e}")
    
    #  Add sample offers if none exist
    offers_count = await offers_collection.count_documents({})
    if offers_count == 0:
        sample_offers = [
            {
                "_id": "1",
                "name": "C & Co Concept Store",
                "address": "19 Rue Lamarck, 80300 Albert",
                "phone": None,
                "promotion": "20% de réduction sur les produits du magasin",
                "howTo": "Sur présentation du badge CSE Airbus Atlantic",
                "category": "Commerce",
                "createdAt": "2024-01-01T00:00:00"
            },
            {
                "_id": "2",
                "name": "Burger King Albert",
                "address": "202 Avenue du Général Faidherbe, 80300 Albert",
                "phone": "03 75 13 03 16",
                "promotion": "10% de réduction sur votre commande",
                "howTo": "Sur présentation du badge CSE",
                "category": "Restauration",
                "logoUrl": "https://logo.clearbit.com/burgerking.fr",
                "createdAt": "2024-01-02T00:00:00"
            },
            {
                "_id": "3",
                "name": "Le Casino à Albert",
                "address": "39 Rue Jeanne d'Harcourt, 80300 Albert",
                "phone": None,
                "promotion": "Actifs: 4,50€ (au lieu de 6,50€)",
                "howTo": "1 billet par personne par semaine",
                "category": "Billetterie",
                "createdAt": "2024-01-03T00:00:00"
            }
        ]
        try:
            await offers_collection.insert_many(sample_offers)
            logger.info(f"Inserted {len(sample_offers)} sample offers")
        except Exception as e:
            logger.warning(f"Offers already exist: {e}")
    
    logger.info("Default data initialized")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)