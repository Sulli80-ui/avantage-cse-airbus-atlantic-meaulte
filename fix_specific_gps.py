#!/usr/bin/env python3
"""
Script pour corriger les coordonnées GPS d'offres spécifiques
"""
import requests
import time

API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'CSE-Airbus-Atlantic-App/1.0'}

# Offres à corriger avec leurs IDs
OFFERS_TO_FIX = [
    {'id': '60', 'name': 'Poppy Jean'},
    {'id': '63', 'name': 'Steph Déco'},
]

def geocode_address(address):
    """Géocode une adresse"""
    try:
        params = {
            'q': address,
            'format': 'json',
            'limit': 1,
            'countrycodes': 'fr'
        }
        
        response = requests.get(NOMINATIM_URL, params=params, headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data and len(data) > 0:
                return float(data[0]['lat']), float(data[0]['lon']), data[0].get('display_name', '')
        
        return None, None, None
    except Exception as e:
        return None, None, str(e)

def update_offer_gps(offer_id, latitude, longitude, offer_data):
    """Met à jour les coordonnées GPS d'une offre"""
    try:
        update_data = {k:v for k,v in offer_data.items() if k not in ['id', '_id']}
        update_data['latitude'] = latitude
        update_data['longitude'] = longitude
        
        response = requests.put(
            f"{API_BASE_URL}/offers/{offer_id}",
            json=update_data,
            timeout=10
        )
        
        return response.status_code == 200
    except Exception as e:
        print(f"    ❌ Erreur: {e}")
        return False

def main():
    print("="*90)
    print("🔧 CORRECTION DES COORDONNÉES GPS SPÉCIFIQUES")
    print("="*90)
    print()
    
    # Récupérer toutes les offres
    response = requests.get(f"{API_BASE_URL}/offers")
    all_offers = response.json()
    
    # Créer un dictionnaire pour accès rapide
    offers_dict = {o['id']: o for o in all_offers}
    
    success_count = 0
    fail_count = 0
    
    for item in OFFERS_TO_FIX:
        offer_id = item['id']
        expected_name = item['name']
        
        if offer_id not in offers_dict:
            print(f"❌ Offre ID {offer_id} ({expected_name}) non trouvée")
            fail_count += 1
            continue
        
        offer = offers_dict[offer_id]
        name = offer['name']
        address = offer['address']
        old_lat = offer.get('latitude')
        old_lon = offer.get('longitude')
        
        print(f"📍 {name}")
        print(f"   ID: {offer_id}")
        print(f"   📬 Adresse: {address}")
        print(f"   🗺️  Anciennes coordonnées: {old_lat:.6f}, {old_lon:.6f}")
        
        # Géocoder
        new_lat, new_lon, location = geocode_address(address)
        
        if new_lat and new_lon:
            print(f"   🔍 Géocodage: {location[:80]}")
            print(f"   ✅ Nouvelles coordonnées: {new_lat:.6f}, {new_lon:.6f}")
            
            # Calculer la distance approximative
            dist_lat = abs(new_lat - old_lat) * 111
            dist_lon = abs(new_lon - old_lon) * 85
            dist = (dist_lat**2 + dist_lon**2)**0.5
            
            if dist > 0.5:
                print(f"   📏 Correction de {dist:.1f} km")
            
            # Mettre à jour
            if update_offer_gps(offer_id, new_lat, new_lon, offer):
                print(f"   ✅ GPS mis à jour avec succès!")
                success_count += 1
            else:
                print(f"   ❌ Échec de la mise à jour")
                fail_count += 1
        else:
            print(f"   ❌ Impossible de géocoder cette adresse")
            fail_count += 1
        
        print()
        time.sleep(1.2)  # Respect des limites Nominatim
    
    print("="*90)
    print("📊 RÉSUMÉ")
    print("="*90)
    print(f"✅ Succès: {success_count}")
    print(f"❌ Échecs: {fail_count}")
    print("="*90)

if __name__ == "__main__":
    main()
