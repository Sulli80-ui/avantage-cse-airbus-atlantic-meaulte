import requests
import json

# Configuration
API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")

# Corrections d'adresses basées sur des recherches précises
address_fixes = {
    "Pacific Pêche": "Rue de la Vallée, 80080 Amiens",
    "Cuisines Schmidt": "Centre Commercial Carrefour, Route de Doullens, 80300 Albert",
    "King Jouet": "Centre Commercial Carrefour, Route de Doullens, 80300 Albert",
    "Sur le Pouce (Food truck)": "Place Jean Moulin, 80300 Méaulte",
    "Biscuiterie du Coquelicot": "Parc Henry Potez, Rue Roland Garros, 80300 Albert",
    "USOAAS Albert": "Stade Paul Dombele, Rue du 8 Mai 1945, 80300 Albert",
    "TUI Store": "19 Rue de Beauvais, 80000 Amiens",
    "Mathilde Lanciaux (Diététicienne Nutritionniste)": "108 Avenue de la République, 80300 Albert",
    "Intercoiffure": "Route de Doullens, 80300 Albert",
    "Autovision": "1 Rue du Vallard, 80800 Villers-Bretonneux",
    "GT Loc": "Route de Biache, 80200 Péronne",
    "Barone Sarl": "46 Boulevard de Beauvillé, 80000 Amiens",
    "Bernard Delebecque Mon reflexologue d'Amiens": "22A Rue du Général Leclerc, 80000 Amiens",
    "Véronique Collot (Psychopraticienne)": "13 Grande Rue, 80300 Beaumont-Hamel",
    "Les bijoux de Brimbelle": "80800 Corbie",  # Boutique en ligne
    "Bagatelle": "RD 940, 62155 Merlimont",
    "Au Fil du Cam (Accrobranche)": "Boulevard du Fort Caraby, 80200 Péronne",
}

def update_offer_address(offer_id, new_address):
    """Met à jour l'adresse d'une offre"""
    try:
        # Récupérer l'offre complète
        response = requests.get(f"{API_BASE_URL}/offers")
        offers = response.json()
        offer = next((o for o in offers if o['id'] == offer_id), None)
        
        if not offer:
            return False
        
        # Mettre à jour l'adresse
        offer['address'] = new_address
        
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
    print("🔧 Correction des adresses manquantes...")
    print("=" * 60)
    
    # Récupérer toutes les offres
    response = requests.get(f"{API_BASE_URL}/offers")
    offers = response.json()
    
    # Identifier les offres sans GPS
    missing_gps = [o for o in offers if not (o.get('latitude') and o.get('longitude'))]
    
    print(f"📊 {len(missing_gps)} offres à corriger\n")
    
    success_count = 0
    skip_count = 0
    
    for i, offer in enumerate(missing_gps, 1):
        name = offer['name']
        old_address = offer['address']
        
        print(f"[{i}/{len(missing_gps)}] 🔍 {name}")
        print(f"  📍 Ancienne adresse: {old_address}")
        
        # Vérifier si on a une correction
        if name in address_fixes:
            new_address = address_fixes[name]
            print(f"  ✏️  Nouvelle adresse: {new_address}")
            
            if update_offer_address(offer['id'], new_address):
                print(f"  ✅ Adresse mise à jour")
                success_count += 1
            else:
                print(f"  ❌ Échec de la mise à jour")
        else:
            print(f"  ⏭️  Pas de correction disponible (adresse déjà valide ou à vérifier)")
            skip_count += 1
    
    print("\n" + "=" * 60)
    print("📊 RÉSUMÉ")
    print("=" * 60)
    print(f"✅ Adresses corrigées: {success_count}")
    print(f"⏭️  Adresses ignorées:  {skip_count}")
    print(f"📍 TOTAL:              {len(missing_gps)}")
    print("=" * 60)

if __name__ == "__main__":
    main()
