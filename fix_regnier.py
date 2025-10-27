import requests
import json

# Configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")

# Coordonnées correctes pour Albert, 80300
# Albert centre : 50.0032, 2.6518
# Chemin Croisé de Bellevue est dans la zone commerciale d'Albert
CORRECT_LAT = 50.0043
CORRECT_LON = 2.6561

def fix_regnier_nature():
    """Corrige les coordonnées GPS de Régnier Nature"""
    
    # Récupérer toutes les offres
    response = requests.get(f"{API_BASE_URL}/offers")
    offers = response.json()
    
    # Trouver Régnier Nature
    regnier = None
    for offer in offers:
        if 'Régnier' in offer['name'] or 'regnier' in offer['name'].lower():
            regnier = offer
            break
    
    if not regnier:
        print("❌ Offre Régnier Nature non trouvée")
        return
    
    print(f"🔍 Offre trouvée: {regnier['name']}")
    print(f"  Adresse: {regnier['address']}")
    print(f"  ❌ GPS actuel (ERRONÉ): {regnier.get('latitude')}, {regnier.get('longitude')}")
    print(f"     → Pointe vers Rouen/Rennes (ouest France)")
    print(f"  ✅ GPS correct (Albert): {CORRECT_LAT}, {CORRECT_LON}")
    
    # Mettre à jour les coordonnées
    regnier['latitude'] = CORRECT_LAT
    regnier['longitude'] = CORRECT_LON
    
    # Envoyer la mise à jour
    response = requests.put(f"{API_BASE_URL}/offers/{regnier['id']}", json=regnier)
    
    if response.status_code == 200:
        print(f"\n✅ Coordonnées GPS corrigées avec succès!")
        print(f"   Régnier Nature apparaîtra maintenant correctement à Albert sur la carte")
    else:
        print(f"\n❌ Erreur lors de la mise à jour: {response.status_code}")

if __name__ == "__main__":
    print("🔧 Correction des coordonnées GPS de Régnier Nature")
    print("=" * 60)
    fix_regnier_nature()
    print("=" * 60)
