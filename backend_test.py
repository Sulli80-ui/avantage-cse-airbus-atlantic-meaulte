#!/usr/bin/env python3
"""
Backend API Testing Script for CSE Airbus Atlantic App
Tests all backend endpoints including geolocation functionality
"""

import requests
import json
import sys
import os
from datetime import datetime

# Get backend URL from environment
BACKEND_URL = os.getenv('EXPO_PUBLIC_BACKEND_URL', 'https://airbus-perks-finder.preview.emergentagent.com')
API_BASE = f"{BACKEND_URL}/api"

class BackendTester:
    def __init__(self):
        self.test_results = []
        self.created_offer_id = None
        self.created_flyer_id = None
        
    def log_result(self, test_name, success, message, response_data=None):
        """Log test result"""
        result = {
            "test": test_name,
            "success": success,
            "message": message,
            "timestamp": datetime.now().isoformat(),
            "response_data": response_data
        }
        self.test_results.append(result)
        status = "✅ PASS" if success else "❌ FAIL"
        print(f"{status} {test_name}: {message}")
        if response_data and not success:
            print(f"   Response: {response_data}")
    
    def test_health_check(self):
        """Test GET /api/health endpoint"""
        try:
            response = requests.get(f"{API_BASE}/health", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if "status" in data and data["status"] == "healthy":
                    self.log_result("Health Check", True, "Health endpoint working correctly", data)
                    return True
                else:
                    self.log_result("Health Check", False, "Health endpoint returned unexpected format", data)
                    return False
            else:
                self.log_result("Health Check", False, f"Health endpoint returned status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Health Check", False, f"Health endpoint failed with error: {str(e)}")
            return False
    
    def test_auth_login(self):
        """Test POST /api/auth/login endpoint"""
        # Test valid credentials
        try:
            login_data = {"username": "admin", "password": "cgt-admin-2024!"}
            response = requests.post(f"{API_BASE}/auth/login", json=login_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") == True:
                    self.log_result("Auth Login (Valid)", True, "Login with valid credentials successful", data)
                    valid_login = True
                else:
                    self.log_result("Auth Login (Valid)", False, "Login response format incorrect", data)
                    valid_login = False
            else:
                self.log_result("Auth Login (Valid)", False, f"Login failed with status {response.status_code}", response.text)
                valid_login = False
        except Exception as e:
            self.log_result("Auth Login (Valid)", False, f"Login failed with error: {str(e)}")
            valid_login = False
        
        # Test invalid credentials
        try:
            invalid_data = {"username": "admin", "password": "wrong-password"}
            response = requests.post(f"{API_BASE}/auth/login", json=invalid_data, timeout=10)
            
            if response.status_code == 401:
                self.log_result("Auth Login (Invalid)", True, "Invalid credentials correctly rejected")
                invalid_login = True
            else:
                self.log_result("Auth Login (Invalid)", False, f"Invalid credentials should return 401, got {response.status_code}")
                invalid_login = False
        except Exception as e:
            self.log_result("Auth Login (Invalid)", False, f"Invalid login test failed with error: {str(e)}")
            invalid_login = False
        
        return valid_login and invalid_login
    
    def test_offers_get(self):
        """Test GET /api/offers endpoint"""
        try:
            response = requests.get(f"{API_BASE}/offers", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Offers", True, f"Retrieved {len(data)} offers successfully", {"count": len(data)})
                    return True
                else:
                    self.log_result("Get Offers", False, "Offers endpoint should return a list", data)
                    return False
            else:
                self.log_result("Get Offers", False, f"Get offers failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Get Offers", False, f"Get offers failed with error: {str(e)}")
            return False
    
    def test_offers_create(self):
        """Test POST /api/offers endpoint"""
        try:
            offer_data = {
                "name": "Test Shop",
                "address": "123 Test St",
                "promotion": "10% off",
                "howTo": "Show badge",
                "category": "Commerce"
            }
            response = requests.post(f"{API_BASE}/offers", json=offer_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["name"] == offer_data["name"]:
                    self.created_offer_id = data["id"]
                    self.log_result("Create Offer", True, f"Offer created successfully with ID: {self.created_offer_id}", {"id": self.created_offer_id})
                    return True
                else:
                    self.log_result("Create Offer", False, "Created offer response missing required fields", data)
                    return False
            else:
                self.log_result("Create Offer", False, f"Create offer failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Create Offer", False, f"Create offer failed with error: {str(e)}")
            return False
    
    def test_offers_geolocation_get(self):
        """Test GET /api/offers - verify latitude/longitude fields are returned"""
        try:
            response = requests.get(f"{API_BASE}/offers", timeout=10)
            
            if response.status_code == 200:
                offers = response.json()
                if isinstance(offers, list):
                    # Check if any offers have geolocation data
                    geo_offers = []
                    for offer in offers:
                        if 'latitude' in offer and 'longitude' in offer:
                            if offer['latitude'] is not None and offer['longitude'] is not None:
                                geo_offers.append({
                                    'name': offer.get('name', 'Unknown'),
                                    'latitude': offer['latitude'],
                                    'longitude': offer['longitude']
                                })
                    
                    if geo_offers:
                        self.log_result("Get Offers Geolocation", True, 
                                      f"Found {len(geo_offers)} offers with GPS coordinates", geo_offers)
                    else:
                        self.log_result("Get Offers Geolocation", True, 
                                      "No offers with GPS coordinates found (this is expected for initial data)")
                    return True
                else:
                    self.log_result("Get Offers Geolocation", False, "Response is not a list", offers)
                    return False
            else:
                self.log_result("Get Offers Geolocation", False, f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("Get Offers Geolocation", False, f"Request failed: {str(e)}")
            return False
    
    def test_offers_create_with_geolocation(self):
        """Test POST /api/offers - verify latitude/longitude fields are accepted and saved"""
        try:
            # Create offer with geolocation data
            test_offer = {
                "name": "Restaurant Géolocalisé Test",
                "address": "123 Rue de la Paix, 75001 Paris",
                "phone": "01 23 45 67 89",
                "promotion": "15% de réduction sur tous les plats",
                "howTo": "Sur présentation du badge CSE",
                "category": "Restauration",
                "latitude": 48.8566,  # Paris coordinates
                "longitude": 2.3522
            }
            
            response = requests.post(f"{API_BASE}/offers", json=test_offer, timeout=10)
            
            if response.status_code == 200:
                created_offer = response.json()
                offer_id = created_offer.get('id')
                
                # Verify geolocation fields are preserved
                if (created_offer.get('latitude') == test_offer['latitude'] and 
                    created_offer.get('longitude') == test_offer['longitude']):
                    self.log_result("Create Offer with Geolocation", True, 
                                  f"Offer created with GPS coordinates: {created_offer.get('latitude')}, {created_offer.get('longitude')}")
                    
                    # Clean up the test offer
                    if offer_id:
                        try:
                            requests.delete(f"{API_BASE}/offers/{offer_id}", timeout=10)
                        except:
                            pass  # Ignore cleanup errors
                    
                    return True
                else:
                    self.log_result("Create Offer with Geolocation", False, 
                                  "Geolocation data not preserved in response", created_offer)
                    return False
            else:
                self.log_result("Create Offer with Geolocation", False, 
                              f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("Create Offer with Geolocation", False, f"Request failed: {str(e)}")
            return False
    
    def test_offers_create_without_geolocation(self):
        """Test POST /api/offers - verify offers without geolocation still work"""
        try:
            test_offer = {
                "name": "Shop Sans Géolocalisation Test",
                "address": "456 Avenue des Champs, 75008 Paris",
                "promotion": "10% de réduction",
                "howTo": "Sur présentation du badge CSE",
                "category": "Commerce"
            }
            
            response = requests.post(f"{API_BASE}/offers", json=test_offer, timeout=10)
            
            if response.status_code == 200:
                created_offer = response.json()
                offer_id = created_offer.get('id')
                
                # Verify latitude/longitude are null or not present
                lat = created_offer.get('latitude')
                lng = created_offer.get('longitude')
                
                if lat is None and lng is None:
                    self.log_result("Create Offer without Geolocation", True, 
                                  "Offer created successfully without GPS coordinates")
                    
                    # Clean up the test offer
                    if offer_id:
                        try:
                            requests.delete(f"{API_BASE}/offers/{offer_id}", timeout=10)
                        except:
                            pass  # Ignore cleanup errors
                    
                    return True
                else:
                    self.log_result("Create Offer without Geolocation", False, 
                                  f"Unexpected geolocation data: lat={lat}, lng={lng}")
                    return False
            else:
                self.log_result("Create Offer without Geolocation", False, 
                              f"HTTP {response.status_code}", response.text)
                return False
                
        except Exception as e:
            self.log_result("Create Offer without Geolocation", False, f"Request failed: {str(e)}")
            return False
    
    def test_offers_update(self):
        """Test PUT /api/offers/{id} endpoint"""
        if not self.created_offer_id:
            self.log_result("Update Offer", False, "No offer ID available for update test")
            return False
        
        try:
            updated_data = {
                "name": "Updated Test Shop",
                "address": "456 Updated St",
                "promotion": "15% off",
                "howTo": "Show updated badge",
                "category": "Commerce"
            }
            response = requests.put(f"{API_BASE}/offers/{self.created_offer_id}", json=updated_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") == True:
                    self.log_result("Update Offer", True, f"Offer {self.created_offer_id} updated successfully", data)
                    return True
                else:
                    self.log_result("Update Offer", False, "Update response format incorrect", data)
                    return False
            else:
                self.log_result("Update Offer", False, f"Update offer failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Update Offer", False, f"Update offer failed with error: {str(e)}")
            return False
    
    def test_offers_update_geolocation(self):
        """Test PUT /api/offers/{id} - verify latitude/longitude fields can be updated"""
        try:
            # First create an offer to update
            test_offer = {
                "name": "Restaurant à Mettre à Jour",
                "address": "789 Boulevard Saint-Germain, 75007 Paris",
                "phone": "01 98 76 54 32",
                "promotion": "20% de réduction sur tous les plats",
                "howTo": "Sur présentation du badge CSE",
                "category": "Restauration",
                "latitude": 48.8584,
                "longitude": 2.2945
            }
            
            # Create the offer
            create_response = requests.post(f"{API_BASE}/offers", json=test_offer, timeout=10)
            if create_response.status_code != 200:
                self.log_result("Update Offer Geolocation", False, "Failed to create test offer for update")
                return False
            
            created_offer = create_response.json()
            offer_id = created_offer.get('id')
            
            if not offer_id:
                self.log_result("Update Offer Geolocation", False, "No ID returned from created offer")
                return False
            
            # Update with new geolocation
            updated_offer = {
                "name": "Restaurant Mis à Jour avec Nouvelle Position",
                "address": "321 Rue de Rivoli, 75001 Paris",
                "phone": "01 11 22 33 44",
                "promotion": "25% de réduction sur tous les plats",
                "howTo": "Sur présentation du badge CSE",
                "category": "Restauration",
                "latitude": 48.8606,  # Different Paris coordinates
                "longitude": 2.3376
            }
            
            update_response = requests.put(f"{API_BASE}/offers/{offer_id}", 
                                         json=updated_offer, timeout=10)
            
            if update_response.status_code == 200:
                result = update_response.json()
                if result.get('success') == True:
                    # Verify the update by fetching all offers
                    get_response = requests.get(f"{API_BASE}/offers", timeout=10)
                    if get_response.status_code == 200:
                        offers = get_response.json()
                        updated_found = False
                        for offer in offers:
                            if offer.get('id') == offer_id:
                                if (offer.get('latitude') == updated_offer['latitude'] and 
                                    offer.get('longitude') == updated_offer['longitude']):
                                    self.log_result("Update Offer Geolocation", True, 
                                                  f"Geolocation updated successfully: {offer.get('latitude')}, {offer.get('longitude')}")
                                    updated_found = True
                                    break
                        
                        if not updated_found:
                            self.log_result("Update Offer Geolocation", False, 
                                          "Updated offer not found or geolocation not updated")
                        
                        # Clean up the test offer
                        try:
                            requests.delete(f"{API_BASE}/offers/{offer_id}", timeout=10)
                        except:
                            pass  # Ignore cleanup errors
                        
                        return updated_found
                    else:
                        self.log_result("Update Offer Geolocation", False, 
                                      "Could not verify update - GET request failed")
                        return False
                else:
                    self.log_result("Update Offer Geolocation", False, 
                                  "Update response indicates failure", result)
                    return False
            else:
                self.log_result("Update Offer Geolocation", False, 
                              f"HTTP {update_response.status_code}", update_response.text)
                return False
                
        except Exception as e:
            self.log_result("Update Offer Geolocation", False, f"Request failed: {str(e)}")
            return False
    
    def test_offers_delete(self):
        """Test DELETE /api/offers/{id} endpoint"""
        if not self.created_offer_id:
            self.log_result("Delete Offer", False, "No offer ID available for delete test")
            return False
        
        try:
            response = requests.delete(f"{API_BASE}/offers/{self.created_offer_id}", timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") == True:
                    self.log_result("Delete Offer", True, f"Offer {self.created_offer_id} deleted successfully", data)
                    return True
                else:
                    self.log_result("Delete Offer", False, "Delete response format incorrect", data)
                    return False
            else:
                self.log_result("Delete Offer", False, f"Delete offer failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Delete Offer", False, f"Delete offer failed with error: {str(e)}")
            return False
    
    def test_flyers_get(self):
        """Test GET /api/flyers endpoint"""
        try:
            response = requests.get(f"{API_BASE}/flyers", timeout=10)
            if response.status_code == 200:
                data = response.json()
                if isinstance(data, list):
                    self.log_result("Get Flyers", True, f"Retrieved {len(data)} flyers successfully", {"count": len(data)})
                    return True
                else:
                    self.log_result("Get Flyers", False, "Flyers endpoint should return a list", data)
                    return False
            else:
                self.log_result("Get Flyers", False, f"Get flyers failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Get Flyers", False, f"Get flyers failed with error: {str(e)}")
            return False
    
    def test_flyers_create(self):
        """Test POST /api/flyers endpoint"""
        try:
            flyer_data = {
                "imageUrl": "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD...",
                "altText": "Test flyer for backend testing"
            }
            response = requests.post(f"{API_BASE}/flyers", json=flyer_data, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if "id" in data and data["altText"] == flyer_data["altText"]:
                    self.created_flyer_id = data["id"]
                    self.log_result("Create Flyer", True, f"Flyer created successfully with ID: {self.created_flyer_id}", {"id": self.created_flyer_id})
                    return True
                else:
                    self.log_result("Create Flyer", False, "Created flyer response missing required fields", data)
                    return False
            else:
                self.log_result("Create Flyer", False, f"Create flyer failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Create Flyer", False, f"Create flyer failed with error: {str(e)}")
            return False
    
    def test_flyers_delete(self):
        """Test DELETE /api/flyers endpoint"""
        if not self.created_flyer_id:
            self.log_result("Delete Flyers", False, "No flyer ID available for delete test")
            return False
        
        try:
            flyer_ids = [self.created_flyer_id]
            response = requests.delete(f"{API_BASE}/flyers", json=flyer_ids, timeout=10)
            
            if response.status_code == 200:
                data = response.json()
                if data.get("success") == True and "deleted_count" in data:
                    self.log_result("Delete Flyers", True, f"Deleted {data['deleted_count']} flyers successfully", data)
                    return True
                else:
                    self.log_result("Delete Flyers", False, "Delete flyers response format incorrect", data)
                    return False
            else:
                self.log_result("Delete Flyers", False, f"Delete flyers failed with status {response.status_code}", response.text)
                return False
        except Exception as e:
            self.log_result("Delete Flyers", False, f"Delete flyers failed with error: {str(e)}")
            return False
    
    def run_all_tests(self):
        """Run all backend API tests"""
        print(f"🚀 Starting Backend API Tests for {BACKEND_URL}")
        print("=" * 60)
        
        # Test sequence
        tests = [
            ("Health Check", self.test_health_check),
            ("Auth Login", self.test_auth_login),
            ("Get Offers", self.test_offers_get),
            ("Get Offers Geolocation", self.test_offers_geolocation_get),
            ("Create Offer", self.test_offers_create),
            ("Create Offer with Geolocation", self.test_offers_create_with_geolocation),
            ("Create Offer without Geolocation", self.test_offers_create_without_geolocation),
            ("Update Offer", self.test_offers_update),
            ("Update Offer Geolocation", self.test_offers_update_geolocation),
            ("Delete Offer", self.test_offers_delete),
            ("Get Flyers", self.test_flyers_get),
            ("Create Flyer", self.test_flyers_create),
            ("Delete Flyers", self.test_flyers_delete),
        ]
        
        passed = 0
        total = len(tests)
        
        for test_name, test_func in tests:
            try:
                if test_func():
                    passed += 1
            except Exception as e:
                self.log_result(test_name, False, f"Test execution failed: {str(e)}")
        
        print("\n" + "=" * 60)
        print(f"📊 Test Results: {passed}/{total} tests passed")
        
        if passed == total:
            print("🎉 All backend API tests passed!")
            return True
        else:
            print(f"⚠️  {total - passed} tests failed")
            print("\nFailed Tests:")
            for result in self.test_results:
                if not result["success"]:
                    print(f"  - {result['test']}: {result['message']}")
            return False

def main():
    """Main function to run backend tests"""
    tester = BackendTester()
    success = tester.run_all_tests()
    
    # Return appropriate exit code
    sys.exit(0 if success else 1)

if __name__ == "__main__":
    main()