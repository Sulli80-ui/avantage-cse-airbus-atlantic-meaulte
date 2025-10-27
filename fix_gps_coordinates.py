#!/usr/bin/env python3
"""
Script pour corriger les coordonnées GPS de toutes les offres
Supprime les anciennes coordonnées et regéocode toutes les adresses
"""
import requests
import time
import json
from typing import Optional, Tuple

# Configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")
NOMINATIM_URL = "https://nominatim.openstreetmap.org/search"
HEADERS = {
    'User-Agent': 'CSE-Airbus-Atlantic-App/1.0 (contact@cse-airbus.fr)'
}

def geocode_address(address: str) -> Tuple[Optional[float], Optional[float]]:
    """
    Géocoder une adresse via Nominatim (OpenStreetMap)
    Retourne (latitude, longitude) ou (None, None) si échec
    """
    try:
        params = {
            'q': address,
            'format': 'json',
            'limit': 1,
            'countrycodes': 'fr,be'  # France et Belgique
        }
        
        print(f"      🔍 Recherche: {address}")
        response = requests.get(NOMINATIM_URL, params=params, headers=HEADERS, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            if data and len(data) > 0:
                lat = float(data[0]['lat'])
                lon = float(data[0]['lon'])
                display_name = data[0].get('display_name', '')
                print(f"      ✓ Trouvé: {display_name[:80]}...")
                return lat, lon
            else:
                print(f"      ✗ Aucun résultat trouvé")
        else:
            print(f"      ✗ Erreur HTTP {response.status_code}")
        
        return None, None
    except Exception as e:
        print(f"      ✗ Erreur: {e}")
        return None, None

def update_offer_coordinates(offer_id: str, latitude: float, longitude: float, offer_data: dict) -> bool:
    """Met à jour les coordonnées GPS d'une offre"""
    try:
        # Créer une copie des données pour éviter la modification de l'original
        update_data = offer_data.copy()
        
        # Mettre à jour les coordonnées
        update_data['latitude'] = latitude
        update_data['longitude'] = longitude
        
        # Retirer les champs qui ne doivent pas être envoyés
        if 'id' in update_data:
            del update_data['id']
        if '_id' in update_data:
            del update_data['_id']
        
        # Envoyer la mise à jour
        response = requests.put(
            f"{API_BASE_URL}/offers/{offer_id}",
            json=update_data,
            timeout=10
        )
        
        if response.status_code == 200:
            return True
        else:
            print(f"      ✗ Erreur HTTP {response.status_code}: {response.text[:200]}")
            return False
            
    except Exception as e:
        print(f"      ✗ Erreur API: {e}")
        return False

def main():
    print("="*80)
    print("🔧 CORRECTION DES COORDONNÉES GPS DE TOUTES LES OFFRES")
    print("="*80)
    print("\nCe script va:")
    print("  1. Récupérer toutes les offres")
    print("  2. Supprimer les anciennes coordonnées GPS")
    print("  3. Regéocoder chaque adresse avec Nominatim")
    print("  4. Mettre à jour les coordonnées dans la base de données")
    print("\n" + "="*80 + "\n")
    
    # Récupérer toutes les offres
    try:
        print("📥 Récupération des offres...")
        response = requests.get(f"{API_BASE_URL}/offers", timeout=10)
        offers = response.json()
        print(f"✓ {len(offers)} offres récupérées\n")
    except Exception as e:
        print(f"❌ Erreur de récupération des offres: {e}")
        return
    
    # Compteurs
    success_count = 0
    fail_count = 0
    skip_count = 0
    
    # Traiter chaque offre
    for i, offer in enumerate(offers, 1):
        offer_id = offer['id']
        name = offer['name']
        address = offer['address']
        old_lat = offer.get('latitude')
        old_lon = offer.get('longitude')
        
        print(f"\n[{i}/{len(offers)}] 📍 {name}")
        print(f"    📬 Adresse: {address}")
        
        if old_lat and old_lon:
            print(f"    🗑️  Anciennes coordonnées: {old_lat:.4f}, {old_lon:.4f}")
        else:
            print(f"    ℹ️  Pas de coordonnées existantes")
        
        # Géocoder l'adresse
        lat, lon = geocode_address(address)
        
        if lat and lon:
            # Mettre à jour l'offre avec les nouvelles coordonnées
            if update_offer_coordinates(offer_id, lat, lon, offer):
                print(f"    ✅ Nouvelles coordonnées: {lat:.6f}, {lon:.6f}")
                if old_lat and old_lon:
                    # Calculer la distance approximative
                    dist_lat = abs(lat - old_lat) * 111  # ~111 km par degré
                    dist_lon = abs(lon - old_lon) * 85   # ~85 km par degré en France
                    dist = (dist_lat**2 + dist_lon**2)**0.5
                    if dist > 5:
                        print(f"    ⚠️  ATTENTION: Déplacement de {dist:.1f} km!")
                success_count += 1
            else:
                print(f"    ❌ Échec de la mise à jour")
                fail_count += 1
        else:
            print(f"    ⚠️  Impossible de géocoder cette adresse")
            fail_count += 1
        
        # Respecter les limites de taux de Nominatim (1 requête/seconde)
        if i < len(offers):  # Pas de délai après la dernière offre
            time.sleep(1.2)
    
    # Résumé final
    print("\n" + "="*80)
    print("📊 RÉSUMÉ FINAL")
    print("="*80)
    print(f"✅ Succès:    {success_count:3d} offres géocodées correctement")
    print(f"❌ Échecs:    {fail_count:3d} offres non géocodées")
    print(f"📍 TOTAL:     {len(offers):3d} offres traitées")
    print(f"✓ Taux:      {success_count*100//len(offers) if len(offers) > 0 else 0}% de succès")
    print("="*80)
    
    # Recommandations
    if fail_count > 0:
        print("\n💡 RECOMMANDATIONS:")
        print("   - Vérifiez les adresses des offres en échec")
        print("   - Corrigez les adresses imprécises ou incomplètes")
        print("   - Réexécutez le script après correction")
        print("="*80)

if __name__ == "__main__":
    main()
