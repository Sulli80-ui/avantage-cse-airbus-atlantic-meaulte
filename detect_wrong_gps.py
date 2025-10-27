#!/usr/bin/env python3
"""
Script pour identifier les offres avec des coordonnées GPS suspectes
Compare la distance entre les coordonnées actuelles et un nouveau géocodage
"""
import requests
import time
import math

API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {'User-Agent': 'CSE-Airbus-Atlantic-App/1.0'}

def calculate_distance(lat1, lon1, lat2, lon2):
    """Calcule la distance en km entre deux points GPS"""
    R = 6371  # Rayon de la Terre en km
    
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    
    a = math.sin(dlat/2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon/2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1-a))
    
    return R * c

def geocode_address(address):
    """Géocode une adresse"""
    try:
        params = {
            'q': address,
            'format': 'json',
            'limit': 1,
            'countrycodes': 'fr,be'
        }
        
        response = requests.get(NOMINATIM_URL, params=params, headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data and len(data) > 0:
                return float(data[0]['lat']), float(data[0]['lon']), data[0].get('display_name', '')
        
        return None, None, None
    except Exception as e:
        return None, None, str(e)

def main():
    print("="*90)
    print("🔍 DÉTECTION DES COORDONNÉES GPS SUSPECTES")
    print("="*90)
    print("\nCe script compare les coordonnées actuelles avec un nouveau géocodage")
    print("pour identifier les offres mal positionnées.\n")
    
    # Récupérer toutes les offres
    response = requests.get(f"{API_BASE_URL}/offers")
    offers = response.json()
    
    print(f"📥 {len(offers)} offres à vérifier\n")
    print("="*90)
    
    suspicious = []
    
    for i, offer in enumerate(offers, 1):
        name = offer['name']
        address = offer['address']
        current_lat = offer.get('latitude')
        current_lon = offer.get('longitude')
        
        if not current_lat or not current_lon:
            continue
        
        # Géocoder l'adresse
        new_lat, new_lon, location = geocode_address(address)
        
        if new_lat and new_lon:
            # Calculer la distance
            distance = calculate_distance(current_lat, current_lon, new_lat, new_lon)
            
            # Si la distance est > 2 km, c'est suspect
            if distance > 2:
                suspicious.append({
                    'id': offer['id'],
                    'name': name,
                    'address': address,
                    'current': (current_lat, current_lon),
                    'correct': (new_lat, new_lon),
                    'distance': distance,
                    'location': location
                })
                print(f"⚠️  [{i}/{len(offers)}] {name}")
                print(f"     📍 Adresse: {address}")
                print(f"     ❌ Position actuelle: {current_lat:.5f}, {current_lon:.5f}")
                print(f"     ✅ Position correcte: {new_lat:.5f}, {new_lon:.5f}")
                print(f"     📏 Écart: {distance:.1f} km")
                print(f"     🗺️  Trouvé: {location[:80]}")
                print()
            else:
                print(f"✓ [{i}/{len(offers)}] {name} - OK ({distance:.2f} km)")
        else:
            print(f"⚠️  [{i}/{len(offers)}] {name} - Impossible de géocoder")
        
        # Respecter les limites de Nominatim
        if i < len(offers):
            time.sleep(1.2)
    
    # Résumé
    print("\n" + "="*90)
    print("📊 RÉSUMÉ")
    print("="*90)
    print(f"🔴 Offres avec coordonnées suspectes (>2km): {len(suspicious)}")
    print("="*90)
    
    if suspicious:
        print("\n🔧 OFFRES À CORRIGER:")
        print("-"*90)
        for item in suspicious:
            print(f"\n• {item['name']}")
            print(f"  ID: {item['id']}")
            print(f"  Adresse: {item['address']}")
            print(f"  Écart: {item['distance']:.1f} km")
            print(f"  Anciennes coordonnées: {item['current'][0]:.5f}, {item['current'][1]:.5f}")
            print(f"  Nouvelles coordonnées: {item['correct'][0]:.5f}, {item['correct'][1]:.5f}")
        
        # Sauvegarder dans un fichier
        import json
        with open('/tmp/suspicious_gps.json', 'w') as f:
            json.dump(suspicious, f, indent=2)
        print(f"\n💾 Liste sauvegardée dans /tmp/suspicious_gps.json")

if __name__ == "__main__":
    main()
