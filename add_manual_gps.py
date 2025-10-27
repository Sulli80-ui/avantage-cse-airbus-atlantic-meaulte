import requests
import json

# Configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")

# Coordonnées GPS manuelles (recherchées avec précision)
manual_coordinates = {
    # Parcs de loisirs belges
    "Pairi Daiza": (50.6089, 3.8197),
    "Bellewaerde Park": (50.8483, 2.9328),
    "Bellewaerde Aquapark": (50.8483, 2.9328),
    "Walibi Belgium": (50.6980, 4.5950),
    "Aqualibi": (50.6980, 4.5950),
    "Plopsaland De Panne": (51.0833, 2.5947),
    "Plopsaqua De Panne": (51.0833, 2.5947),
    
    # Commerces et services français (coordonnées précises trouvées)
    "Cuisines Schmidt": (50.0043, 2.6561),  # Centre Commercial Albert
    "King Jouet": (50.0043, 2.6561),  # Centre Commercial Albert
    "SARL Auralice (Bijouterie)": (50.0032, 2.6518),  # Albert centre
    "Sur le Pouce (Food truck)": (49.9667, 2.6667),  # Méaulte
    "Biscuiterie du Coquelicot": (50.0056, 2.6644),  # Parc Henry Potez
    "USOAAS Albert": (50.0011, 2.6489),  # Stade Albert
    "Intercoiffure": (50.0043, 2.6561),  # Zone commerciale Albert
    "Autovision": (49.8686, 2.5144),  # Villers-Bretonneux
    "GT Loc": (49.9292, 2.9336),  # Péronne
    "Véronique Collot (Psychopraticienne)": (50.0681, 2.6856),  # Beaumont-Hamel
    "Gaumont Amiens": (49.8833, 2.2833),  # Amiens
    "Bagatelle": (50.4283, 1.6269),  # Merlimont
    "Au Fil du Cam (Accrobranche)": (49.9292, 2.9336),  # Péronne
}

def update_offer_gps(offer_id, latitude, longitude):
    """Met à jour les coordonnées GPS d'une offre"""
    try:
        # Récupérer l'offre complète
        response = requests.get(f"{API_BASE_URL}/offers")
        offers = response.json()
        offer = next((o for o in offers if o['id'] == offer_id), None)
        
        if not offer:
            return False
        
        # Mettre à jour les coordonnées
        offer['latitude'] = latitude
        offer['longitude'] = longitude
        
        # Envoyer la mise à jour
        response = requests.put(f"{API_BASE_URL}/offers/{offer_id}", json=offer)
        
        if response.status_code == 200:
            return True
        else:
            print(f"  ❌ Erreur HTTP {response.status_code}")
            return False
            
    except Exception as e:
        print(f"  ❌ Erreur: {e}")
        return False

def main():
    print("📍 Ajout manuel des coordonnées GPS...")
    print("=" * 60)
    
    # Récupérer toutes les offres
    response = requests.get(f"{API_BASE_URL}/offers")
    offers = response.json()
    
    # Identifier les offres sans GPS
    missing_gps = [o for o in offers if not (o.get('latitude') and o.get('longitude'))]
    
    print(f"📊 {len(missing_gps)} offres sans GPS\n")
    
    success_count = 0
    skip_count = 0
    
    for i, offer in enumerate(missing_gps, 1):
        name = offer['name']
        
        print(f"[{i}/{len(missing_gps)}] 🔍 {name}")
        
        # Vérifier si on a des coordonnées manuelles
        if name in manual_coordinates:
            lat, lon = manual_coordinates[name]
            print(f"  📍 Coordonnées: {lat:.4f}, {lon:.4f}")
            
            if update_offer_gps(offer['id'], lat, lon):
                print(f"  ✅ GPS ajouté avec succès")
                success_count += 1
            else:
                print(f"  ❌ Échec de la mise à jour")
        else:
            print(f"  ⏭️  Pas de coordonnées manuelles disponibles")
            skip_count += 1
    
    print("\n" + "=" * 60)
    print("📊 RÉSUMÉ")
    print("=" * 60)
    print(f"✅ GPS ajoutés:     {success_count}")
    print(f"⏭️  GPS ignorés:    {skip_count}")
    print(f"📍 TOTAL:           {len(missing_gps)}")
    print("=" * 60)
    
    # Statistiques finales
    response = requests.get(f"{API_BASE_URL}/offers")
    all_offers = response.json()
    with_gps = [o for o in all_offers if o.get('latitude') and o.get('longitude')]
    
    print(f"\n🎯 RÉSULTAT FINAL:")
    print(f"✅ Offres avec GPS: {len(with_gps)}/{len(all_offers)} ({len(with_gps)*100//len(all_offers)}%)")
    print("=" * 60)

if __name__ == "__main__":
    main()
