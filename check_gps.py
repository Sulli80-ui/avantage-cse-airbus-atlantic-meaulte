#!/usr/bin/env python3
"""
Script pour vérifier et afficher les coordonnées GPS de toutes les offres
"""
import requests
import json

API_BASE_URL = os.getenv("API_BASE_URL", "http://localhost:8001/api")

def main():
    print("="*80)
    print("📍 VÉRIFICATION DES COORDONNÉES GPS")
    print("="*80)
    
    # Récupérer toutes les offres
    response = requests.get(f"{API_BASE_URL}/offers")
    offers = response.json()
    
    print(f"\n✓ {len(offers)} offres récupérées\n")
    
    # Grouper par présence de coordonnées
    with_gps = []
    without_gps = []
    
    for offer in offers:
        lat = offer.get('latitude')
        lon = offer.get('longitude')
        
        if lat and lon:
            with_gps.append(offer)
        else:
            without_gps.append(offer)
    
    print(f"✅ Offres avec GPS: {len(with_gps)}")
    print(f"❌ Offres sans GPS: {len(without_gps)}")
    print("\n" + "="*80)
    
    # Afficher les offres SANS GPS
    if without_gps:
        print("\n🔴 OFFRES SANS COORDONNÉES GPS:")
        print("-"*80)
        for i, offer in enumerate(without_gps, 1):
            print(f"{i:2d}. {offer['name']}")
            print(f"    📍 {offer['address']}")
            print()
    
    # Afficher toutes les offres avec leurs coordonnées
    print("\n📊 TOUTES LES OFFRES AVEC COORDONNÉES:")
    print("="*80)
    for i, offer in enumerate(with_gps, 1):
        lat = offer.get('latitude', 0)
        lon = offer.get('longitude', 0)
        print(f"{i:3d}. {offer['name']:<40} | {lat:9.5f}, {lon:9.5f}")
        print(f"     📍 {offer['address']}")
        print()
    
    print("="*80)
    print(f"📊 RÉSUMÉ: {len(with_gps)}/{len(offers)} offres géolocalisées ({len(with_gps)*100//len(offers)}%)")
    print("="*80)

if __name__ == "__main__":
    main()
