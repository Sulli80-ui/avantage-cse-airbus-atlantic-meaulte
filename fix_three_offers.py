#!/usr/bin/env python3
"""
Script pour corriger les coordonnées GPS d'offres spécifiques
"""
import requests
import time

API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'CSE-Airbus-Atlantic-App/1.0'}

# Offres à corriger
OFFERS_TO_FIX = [
    {
        'id': '56',
        'name': "Reflex en S'Home",
        'address': '4 rue Anatole France, 80300 Albert'
    },
    {
        'id': '60',
        'name': 'Poppy Jean',
        'address': '3 Rue Anatole France, 80300 Albert'
    },
    {
        'id': '63',
        'name': 'Steph Déco',
        'address': '13 rue lamarck, 80300 Albert'
    }
]

def geocode_address(address):
    """Géocode une adresse via Nominatim"""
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

def update_offer(offer_id, latitude, longitude, address, all_offers):
    """Met à jour une offre avec nouvelles coordonnées et adresse"""
    try:
        # Trouver l'offre actuelle
        offer = None
        for o in all_offers:
            if str(o['id']) == str(offer_id):
                offer = o
                break
        
        if not offer:
            print(f"    ❌ Offre ID {offer_id} non trouvée")
            return False
        
        # Préparer les données de mise à jour
        update_data = {k:v for k,v in offer.items() if k not in ['id', '_id']}
        update_data['latitude'] = latitude
        update_data['longitude'] = longitude
        update_data['address'] = address  # Mettre à jour l'adresse aussi
        
        response = requests.put(
            f"{API_BASE_URL}/offers/{offer_id}",
            json=update_data,
            timeout=10
        )
        
        if response.status_code == 200:
            return True
        else:
            print(f"    ❌ Erreur HTTP {response.status_code}: {response.text[:100]}")
            return False
            
    except Exception as e:
        print(f"    ❌ Erreur: {e}")
        return False

def main():
    print("="*90)
    print("🔧 CORRECTION DES COORDONNÉES GPS")
    print("="*90)
    print()
    
    # Récupérer toutes les offres
    print("📥 Récupération des offres...")
    response = requests.get(f"{API_BASE_URL}/offers")
    all_offers = response.json()
    print(f"✓ {len(all_offers)} offres récupérées\n")
    
    success_count = 0
    fail_count = 0
    
    for item in OFFERS_TO_FIX:
        offer_id = item['id']
        name = item['name']
        address = item['address']
        
        # Trouver l'offre actuelle pour avoir les anciennes coordonnées
        current_offer = None
        for o in all_offers:
            if str(o['id']) == str(offer_id):
                current_offer = o
                break
        
        if not current_offer:
            print(f"❌ {name} (ID: {offer_id}) - Offre non trouvée")
            fail_count += 1
            continue
        
        old_lat = current_offer.get('latitude')
        old_lon = current_offer.get('longitude')
        old_address = current_offer.get('address')
        
        print(f"📍 {name}")
        print(f"   ID: {offer_id}")
        print(f"   📬 Ancienne adresse: {old_address}")
        if old_address != address:
            print(f"   📬 Nouvelle adresse: {address}")
        print(f"   🗺️  Anciennes coordonnées: {old_lat:.6f}, {old_lon:.6f}")
        
        # Géocoder la nouvelle adresse
        print(f"   🔍 Géocodage en cours...")
        new_lat, new_lon, location = geocode_address(address)
        
        if new_lat and new_lon:
            print(f"   ✅ Trouvé: {location[:70]}...")
            print(f"   ✅ Nouvelles coordonnées: {new_lat:.6f}, {new_lon:.6f}")
            
            # Calculer la distance de correction
            if old_lat and old_lon:
                dist_lat = abs(new_lat - old_lat) * 111
                dist_lon = abs(new_lon - old_lon) * 85
                dist = (dist_lat**2 + dist_lon**2)**0.5
                if dist > 0.5:
                    print(f"   📏 Correction de {dist:.1f} km {'🔴 IMPORTANTE!' if dist > 10 else ''}")
            
            # Mettre à jour
            if update_offer(offer_id, new_lat, new_lon, address, all_offers):
                print(f"   ✅ Mise à jour réussie!")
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
    print(f"✅ Corrections réussies: {success_count}/{len(OFFERS_TO_FIX)}")
    print(f"❌ Échecs: {fail_count}/{len(OFFERS_TO_FIX)}")
    print("="*90)
    
    if success_count > 0:
        print("\n✅ Rechargez la carte interactive pour voir les changements!")

if __name__ == "__main__":
    main()
