import requests
import time
import json
from urllib.parse import quote

# Configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {
    'User-Agent': 'CSE-Airbus-App/1.0'
}

def geocode_address(address):
    """Géocoder une adresse via Nominatim (OpenStreetMap)"""
    try:
        params = {
            'q': address,
            'format': 'json',
            'limit': 1,
            'countrycodes': 'fr'  # Limiter à la France
        }
        
        response = requests.get(NOMINATIM_URL, params=params, headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data and len(data) > 0:
                return float(data[0]['lat']), float(data[0]['lon'])
        
        return None, None
    except Exception as e:
        print(f"  ❌ Erreur géocodage: {e}")
        return None, None

def main():
    print("🗺️  Démarrage du géocodage de toutes les offres...")
    print("-" * 60)
    
    # Récupérer toutes les offres
    try:
        response = requests.get(f"{API_BASE_URL}/offers")
        offers = response.json()
        print(f"📊 {len(offers)} offres à géocoder\n")
    except Exception as e:
        print(f"❌ Erreur de récupération des offres: {e}")
        return
    
    success_count = 0
    fail_count = 0
    skip_count = 0
    
    for i, offer in enumerate(offers, 1):
        offer_id = offer['id']
        name = offer['name']
        address = offer['address']
        
        # Vérifier si déjà géocodé
        if offer.get('latitude') and offer.get('longitude'):
            print(f"[{i}/{len(offers)}] ⏭️  {name} - Déjà géocodé")
            skip_count += 1
            continue
        
        print(f"[{i}/{len(offers)}] 🔍 {name}")
        print(f"  📍 Adresse: {address}")
        
        # Géocoder
        lat, lon = geocode_address(address)
        
        if lat and lon:
            # Mettre à jour l'offre avec les coordonnées
            try:
                update_data = {
                    **offer,
                    'latitude': lat,
                    'longitude': lon
                }
                
                response = requests.put(
                    f"{API_BASE_URL}/offers/{offer_id}",
                    json=update_data
                )
                
                if response.status_code == 200:
                    print(f"  ✅ Coordonnées: {lat:.4f}, {lon:.4f}")
                    success_count += 1
                else:
                    print(f"  ❌ Erreur mise à jour: {response.status_code}")
                    fail_count += 1
            except Exception as e:
                print(f"  ❌ Erreur API: {e}")
                fail_count += 1
        else:
            print(f"  ⚠️  Impossible de géocoder cette adresse")
            fail_count += 1
        
        # Respecter les limites de taux de Nominatim (1 requête/seconde)
        time.sleep(1.1)
    
    print("\n" + "=" * 60)
    print("📊 RÉSUMÉ DU GÉOCODAGE")
    print("=" * 60)
    print(f"✅ Succès:         {success_count}")
    print(f"⏭️  Déjà géocodées: {skip_count}")
    print(f"❌ Échecs:         {fail_count}")
    print(f"📍 TOTAL:          {len(offers)}")
    print("=" * 60)

if __name__ == "__main__":
    main()
