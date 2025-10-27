import requests
import json

# Configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")

# Coordonnées correctes pour 27 Rue Félix Faure, 80300 Albert
# Albert centre : 50.0032, 2.6518
# Rue Félix Faure est dans le centre d'Albert
CORRECT_LAT = 50.0024
CORRECT_LON = 2.6527

def fix_pelouse_ancre():
    """Corrige les coordonnées GPS de La Pelouse de l'Ancre"""
    
    # Récupérer toutes les offres
    response = requests.get(f"{API_BASE_URL}/offers")
    offers = response.json()
    
    # Trouver La Pelouse de l'Ancre
    pelouse = None
    for offer in offers:
        if 'Pelouse' in offer['name'] or 'Ancre' in offer['name']:
            pelouse = offer
            break
    
    if not pelouse:
        print("❌ Offre La Pelouse de l'Ancre non trouvée")
        return
    
    print(f"🔍 Offre trouvée: {pelouse['name']}")
    print(f"  Adresse: {pelouse['address']}")
    print(f"  ❌ GPS actuel (ERRONÉ): {pelouse.get('latitude')}, {pelouse.get('longitude')}")
    print(f"     → Pointe vers Nantes (ouest France)")
    print(f"  ✅ GPS correct (Albert): {CORRECT_LAT}, {CORRECT_LON}")
    
    # Mettre à jour les coordonnées
    pelouse['latitude'] = CORRECT_LAT
    pelouse['longitude'] = CORRECT_LON
    
    # Envoyer la mise à jour
    response = requests.put(f"{API_BASE_URL}/offers/{pelouse['id']}", json=pelouse)
    
    if response.status_code == 200:
        print(f"\n✅ Coordonnées GPS corrigées avec succès!")
        print(f"   La Pelouse de l'Ancre apparaîtra maintenant correctement à Albert sur la carte")
    else:
        print(f"\n❌ Erreur lors de la mise à jour: {response.status_code}")

if __name__ == "__main__":
    print("🔧 Correction des coordonnées GPS de La Pelouse de l'Ancre")
    print("=" * 60)
    fix_pelouse_ancre()
    print("=" * 60)
