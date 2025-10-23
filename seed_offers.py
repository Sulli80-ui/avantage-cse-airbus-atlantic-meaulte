#!/usr/bin/env python3
"""
Script pour peupler la base de données avec des offres de test géolocalisées.
"""

from pymongo import MongoClient
from dotenv import load_dotenv
import os
from datetime import datetime

# Charger les variables d'environnement
load_dotenv('backend/.env')

# Connexion MongoDB
client = MongoClient(os.getenv('MONGO_URL'))
db = client['cse_db']
offers_collection = db.offers

# Données de test avec coordonnées GPS réelles dans la région de la Somme
test_offers = [
    {
        "name": "Restaurant Le Vintage",
        "address": "12 Rue Gambetta, 80000 Amiens",
        "phone": "03 22 91 88 10",
        "category": "Restauration",
        "promotion": "-10% sur l'addition",
        "latitude": 49.8941,
        "longitude": 2.2958,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Garage Auto Plus",
        "address": "45 Route Nationale, 80300 Albert",
        "phone": "03 22 75 16 20",
        "category": "Automobile",
        "promotion": "-15% sur l'entretien",
        "latitude": 50.0032,
        "longitude": 2.6518,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "La Pelouse de l'Ancre",
        "address": "27 Rue Félix Faure, 80300 Albert",
        "phone": "03 22 75 00 00",
        "category": "Restauration",
        "promotion": "-20% sur la carte",
        "latitude": 50.0043,
        "longitude": 2.6561,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Sport 2000",
        "address": "Centre Commercial Auchan, 80480 Dury",
        "phone": "03 22 50 66 77",
        "category": "Loisirs & Sport",
        "promotion": "-10% sur tout le magasin",
        "latitude": 49.8516,
        "longitude": 2.2678,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Coiffure Elegance",
        "address": "8 Rue Victor Hugo, 80000 Amiens",
        "phone": "03 22 91 25 30",
        "category": "Bien-être & Soins",
        "promotion": "-15% sur toutes prestations",
        "latitude": 49.8923,
        "longitude": 2.3021,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Cinéma Gaumont",
        "address": "Place Vogel, 80000 Amiens",
        "phone": "08 92 69 66 96",
        "category": "Billetterie",
        "promotion": "Tarif réduit à 7€",
        "latitude": 49.8935,
        "longitude": 2.2984,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Boulangerie Paul",
        "address": "25 Rue des Trois Cailloux, 80000 Amiens",
        "phone": "03 22 92 32 15",
        "category": "Commerce",
        "promotion": "-5% sur tous les produits",
        "latitude": 49.8951,
        "longitude": 2.2974,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Voyages Leclerc",
        "address": "Rue Robert Schuman, 80090 Amiens",
        "phone": "03 22 54 22 00",
        "category": "Voyages",
        "promotion": "Réduction jusqu'à 100€",
        "latitude": 49.9102,
        "longitude": 2.3145,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Bricomarché",
        "address": "Zone Industrielle, 80300 Albert",
        "phone": "03 22 75 43 21",
        "category": "Services & Maison",
        "promotion": "-10% sur l'outillage",
        "latitude": 50.0015,
        "longitude": 2.6445,
        "createdAt": datetime.utcnow().isoformat(),
    },
    {
        "name": "Restaurant Le Bistrot",
        "address": "5 Place du Marché, 80300 Albert",
        "phone": "03 22 75 10 25",
        "category": "Restauration",
        "promotion": "Menu du jour à 12€",
        "latitude": 50.0025,
        "longitude": 2.6505,
        "createdAt": datetime.utcnow().isoformat(),
    },
]

def seed_database():
    """Peupler la base de données avec des offres de test."""
    
    # Vérifier si des offres existent déjà
    existing_count = offers_collection.count_documents({})
    
    if existing_count > 0:
        print(f"⚠️  La base de données contient déjà {existing_count} offres.")
        response = input("Voulez-vous supprimer les offres existantes et réimporter? (o/N): ")
        if response.lower() == 'o':
            result = offers_collection.delete_many({})
            print(f"✅ {result.deleted_count} offres supprimées.")
        else:
            print("❌ Import annulé.")
            return
    
    # Insérer les offres de test
    result = offers_collection.insert_many(test_offers)
    
    print(f"\n✅ {len(result.inserted_ids)} offres importées avec succès!")
    print(f"\n📊 Statistiques:")
    print(f"   - Total d'offres: {offers_collection.count_documents({})}")
    print(f"   - Offres géolocalisées: {offers_collection.count_documents({'latitude': {'$exists': True}})}")
    
    print(f"\n🗺️  Centres géographiques:")
    amiens_offers = offers_collection.count_documents({"address": {"$regex": "Amiens"}})
    albert_offers = offers_collection.count_documents({"address": {"$regex": "Albert"}})
    print(f"   - Amiens: {amiens_offers} offres")
    print(f"   - Albert: {albert_offers} offres")

if __name__ == "__main__":
    print("🌱 Import des offres de test...\n")
    seed_database()
    print("\n✨ Terminé!")
