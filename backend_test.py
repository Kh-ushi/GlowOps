#!/usr/bin/env python3

import requests
import sys
import json
from pathlib import Path

class GlowOpsAPITester:
    def __init__(self, base_url="https://inventory-nexus-13.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.api_v1_url = f"{base_url}/api/v1"
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def test_health_check(self):
        """Test GET /api/ health check"""
        try:
            response = requests.get(f"{self.api_url}/", timeout=10)
            success = response.status_code == 200 and "GlowOps API" in response.json().get("message", "")
            details = f"Status: {response.status_code}, Response: {response.json()}" if success else f"Status: {response.status_code}"
            self.log_test("Health Check (/api/)", success, details)
            return success
        except Exception as e:
            self.log_test("Health Check (/api/)", False, str(e))
            return False

    def test_health_endpoint(self):
        """Test GET /api/health returns health status with uptime"""
        try:
            response = requests.get(f"{self.api_url}/health", timeout=10)
            success = response.status_code == 200 and response.json().get("status") == "healthy"
            if success:
                data = response.json()
                has_uptime = "uptime" in data
                success = has_uptime
                details = f"Status: {response.status_code}, Uptime: {data.get('uptime', 'N/A')}"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Health Endpoint (/api/health)", success, details)
            return success
        except Exception as e:
            self.log_test("Health Endpoint (/api/health)", False, str(e))
            return False

    def test_upload_valid_csv(self):
        """Test POST /api/v1/upload with valid CSV file"""
        try:
            csv_path = Path("/tmp/test_cosmetics.csv")
            if not csv_path.exists():
                self.log_test("Upload Valid CSV", False, "Test CSV file not found")
                return False
            
            with open(csv_path, 'rb') as f:
                files = {'file': ('test_cosmetics.csv', f, 'text/csv')}
                response = requests.post(f"{self.api_v1_url}/upload", files=files, timeout=15)
            
            success = response.status_code == 200 and response.json().get("success") == True
            if success:
                data = response.json()
                details = f"Status: {response.status_code}, Count: {data.get('count', 'N/A')}, Message: {data.get('message', '')}"
            else:
                details = f"Status: {response.status_code}, Response: {response.text[:200]}"
            self.log_test("Upload Valid CSV", success, details)
            return success
        except Exception as e:
            self.log_test("Upload Valid CSV", False, str(e))
            return False

    def test_upload_invalid_file(self):
        """Test POST /api/v1/upload with invalid file (not CSV)"""
        try:
            # Create a temporary text file
            with open("/tmp/test.txt", "w") as f:
                f.write("This is not a CSV file")
            
            with open("/tmp/test.txt", 'rb') as f:
                files = {'file': ('test.txt', f, 'text/plain')}
                response = requests.post(f"{self.api_v1_url}/upload", files=files, timeout=10)
            
            success = response.status_code == 400 and response.json().get("success") == False
            details = f"Status: {response.status_code}, Response: {response.json()}" if response.status_code in [400, 200] else f"Status: {response.status_code}"
            self.log_test("Upload Invalid File", success, details)
            return success
        except Exception as e:
            self.log_test("Upload Invalid File", False, str(e))
            return False

    def test_upload_empty_csv(self):
        """Test POST /api/v1/upload with empty CSV"""
        try:
            # Create empty CSV
            with open("/tmp/empty.csv", "w") as f:
                f.write("")
            
            with open("/tmp/empty.csv", 'rb') as f:
                files = {'file': ('empty.csv', f, 'text/csv')}
                response = requests.post(f"{self.api_v1_url}/upload", files=files, timeout=10)
            
            success = response.status_code == 400 and response.json().get("success") == False
            details = f"Status: {response.status_code}, Response: {response.json()}" if response.status_code in [400, 200] else f"Status: {response.status_code}"
            self.log_test("Upload Empty CSV", success, details)
            return success
        except Exception as e:
            self.log_test("Upload Empty CSV", False, str(e))
            return False

    def test_upload_no_file(self):
        """Test POST /api/v1/upload with no file"""
        try:
            response = requests.post(f"{self.api_v1_url}/upload", timeout=10)
            success = response.status_code == 400 and response.json().get("success") == False
            details = f"Status: {response.status_code}, Response: {response.json()}" if response.status_code in [400, 200] else f"Status: {response.status_code}"
            self.log_test("Upload No File", success, details)
            return success
        except Exception as e:
            self.log_test("Upload No File", False, str(e))
            return False

    def test_get_products_basic(self):
        """Test GET /api/v1/data returns products"""
        try:
            response = requests.get(f"{self.api_v1_url}/data", timeout=10)
            success = response.status_code == 200 and "products" in response.json()
            if success:
                data = response.json()
                details = f"Status: {response.status_code}, Products: {len(data.get('products', []))}, Categories: {len(data.get('categories', []))}, Total: {data.get('total', 0)}"
            else:
                details = f"Status: {response.status_code}"
            self.log_test("Get Products Basic", success, details)
            return success, response.json() if success else {}
        except Exception as e:
            self.log_test("Get Products Basic", False, str(e))
            return False, {}

    def test_get_products_sorted(self):
        """Test GET /api/v1/data?sort_by=sales&sort_order=desc"""
        try:
            response = requests.get(f"{self.api_v1_url}/data?sort_by=sales&sort_order=desc", timeout=10)
            success = response.status_code == 200 and "products" in response.json()
            
            if success:
                products = response.json().get("products", [])
                # Check if sorted by sales descending
                if len(products) > 1:
                    sorted_correctly = all(products[i]["sales"] >= products[i+1]["sales"] for i in range(len(products)-1))
                    success = sorted_correctly
                    details = f"Status: {response.status_code}, Sorted correctly: {sorted_correctly}, First sales: {products[0]['sales'] if products else 'N/A'}"
                else:
                    details = f"Status: {response.status_code}, Products count: {len(products)}"
            else:
                details = f"Status: {response.status_code}"
            
            self.log_test("Get Products Sorted", success, details)
            return success
        except Exception as e:
            self.log_test("Get Products Sorted", False, str(e))
            return False

    def test_get_products_search(self):
        """Test GET /api/v1/data?search=Lip"""
        try:
            response = requests.get(f"{self.api_v1_url}/data?search=Lip", timeout=10)
            success = response.status_code == 200 and "products" in response.json()
            
            if success:
                products = response.json().get("products", [])
                # Check if all products contain "Lip" in name
                if products:
                    search_works = all("lip" in product["productName"].lower() for product in products)
                    success = search_works
                    details = f"Status: {response.status_code}, Search works: {search_works}, Found: {len(products)}"
                else:
                    details = f"Status: {response.status_code}, No products found"
            else:
                details = f"Status: {response.status_code}"
            
            self.log_test("Get Products Search", success, details)
            return success
        except Exception as e:
            self.log_test("Get Products Search", False, str(e))
            return False

    def test_get_products_category_filter(self):
        """Test GET /api/v1/data?category=Eyes"""
        try:
            response = requests.get(f"{self.api_v1_url}/data?category=Eyes", timeout=10)
            success = response.status_code == 200 and "products" in response.json()
            
            if success:
                products = response.json().get("products", [])
                # Check if all products are in Eyes category
                if products:
                    category_filter_works = all(product["category"] == "Eyes" for product in products)
                    success = category_filter_works
                    details = f"Status: {response.status_code}, Category filter works: {category_filter_works}, Found: {len(products)}"
                else:
                    details = f"Status: {response.status_code}, No Eyes products found"
            else:
                details = f"Status: {response.status_code}"
            
            self.log_test("Get Products Category Filter", success, details)
            return success
        except Exception as e:
            self.log_test("Get Products Category Filter", False, str(e))
            return False

    def test_get_analysis(self):
        """Test POST /api/v1/analyze returns analysis results"""
        try:
            response = requests.post(f"{self.api_v1_url}/analyze", timeout=10)
            success = response.status_code == 200
            
            if success:
                data = response.json()
                if data.get("success") == False:
                    success = False
                    details = f"Status: {response.status_code}, No data for analysis"
                else:
                    # Check required fields
                    required_fields = ["totalRevenue", "bestCategory", "inventoryRisk", "topProducts", "lowStockItems", "categorySales"]
                    has_all_fields = all(field in data for field in required_fields)
                    success = has_all_fields
                    details = f"Status: {response.status_code}, Has all fields: {has_all_fields}, Revenue: {data.get('totalRevenue', 'N/A')}"
            else:
                details = f"Status: {response.status_code}"
            
            self.log_test("Get Analysis", success, details)
            return success
        except Exception as e:
            self.log_test("Get Analysis", False, str(e))
            return False

    def test_analysis_no_data(self):
        """Test POST /api/v1/analyze with no data returns error"""
        try:
            # First clear data
            requests.delete(f"{self.api_v1_url}/data", timeout=10)
            
            # Then try analysis
            response = requests.post(f"{self.api_v1_url}/analyze", timeout=10)
            success = response.status_code == 400 and response.json().get("success") == False
            details = f"Status: {response.status_code}, Response: {response.json()}" if response.status_code in [400, 200] else f"Status: {response.status_code}"
            self.log_test("Analysis No Data", success, details)
            return success
        except Exception as e:
            self.log_test("Analysis No Data", False, str(e))
            return False

    def test_delete_products(self):
        """Test DELETE /api/v1/data clears all data"""
        try:
            response = requests.delete(f"{self.api_v1_url}/data", timeout=10)
            success = response.status_code == 200 and response.json().get("success") == True
            details = f"Status: {response.status_code}, Response: {response.json()}" if response.status_code == 200 else f"Status: {response.status_code}"
            self.log_test("Delete Products", success, details)
            return success
        except Exception as e:
            self.log_test("Delete Products", False, str(e))
            return False

    def test_404_route(self):
        """Test 404 route returns structured error"""
        try:
            response = requests.get(f"{self.api_v1_url}/nonexistent", timeout=10)
            success = response.status_code == 404 and response.json().get("success") == False
            details = f"Status: {response.status_code}, Response: {response.json()}" if response.status_code == 404 else f"Status: {response.status_code}"
            self.log_test("404 Route", success, details)
            return success
        except Exception as e:
            self.log_test("404 Route", False, str(e))
            return False

    def run_all_tests(self):
        """Run all backend API tests"""
        print("🧪 Starting GlowOps Backend API Tests (Node.js Express)")
        print("=" * 60)
        
        # Test health checks first
        if not self.test_health_check():
            print("\n❌ Basic health check failed - stopping tests")
            return False
        
        self.test_health_endpoint()
        
        # Test upload scenarios
        upload_success = self.test_upload_valid_csv()
        self.test_upload_invalid_file()
        self.test_upload_empty_csv()
        self.test_upload_no_file()
        
        # Only test data-dependent endpoints if upload succeeded
        if upload_success:
            self.test_get_products_basic()
            self.test_get_products_sorted()
            self.test_get_products_search()
            self.test_get_products_category_filter()
            self.test_get_analysis()
        else:
            print("\n⚠️  Skipping data-dependent tests due to upload failure")
        
        # Test analysis with no data
        self.test_analysis_no_data()
        
        # Test 404 handling
        self.test_404_route()
        
        # Test delete (cleanup)
        self.test_delete_products()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Tests Summary: {self.tests_passed}/{self.tests_run} passed")
        
        if self.tests_passed == self.tests_run:
            print("🎉 All tests passed!")
            return True
        else:
            print("❌ Some tests failed")
            return False

def main():
    tester = GlowOpsAPITester()
    success = tester.run_all_tests()
    
    # Save detailed results
    with open("/tmp/backend_test_results.json", "w") as f:
        json.dump({
            "summary": {
                "total_tests": tester.tests_run,
                "passed_tests": tester.tests_passed,
                "success_rate": f"{(tester.tests_passed/tester.tests_run*100):.1f}%" if tester.tests_run > 0 else "0%"
            },
            "test_results": tester.test_results
        }, f, indent=2)
    
    return 0 if success else 1

if __name__ == "__main__":
    sys.exit(main())