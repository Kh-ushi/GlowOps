#!/usr/bin/env python3

import requests
import sys
import json
from pathlib import Path
from datetime import datetime

class GlowOpsAPITester:
    def __init__(self, base_url="https://inventory-nexus-13.preview.emergentagent.com"):
        self.base_url = base_url
        self.api_url = f"{base_url}/api"
        self.api_v1_url = f"{base_url}/api/v1"
        self.admin_token = None
        self.viewer_token = None
        self.tests_run = 0
        self.tests_passed = 0
        self.test_results = []
        self.failed_tests = []

    def log_test(self, name, success, details=""):
        """Log test result"""
        self.tests_run += 1
        if success:
            self.tests_passed += 1
            print(f"✅ {name}")
        else:
            print(f"❌ {name} - {details}")
            self.failed_tests.append(f"{name}: {details}")
        
        self.test_results.append({
            "test": name,
            "success": success,
            "details": details
        })

    def make_request(self, method, endpoint, data=None, token=None, expected_status=None):
        """Make HTTP request with proper headers"""
        url = f"{self.api_v1_url}/{endpoint}"
        headers = {'Content-Type': 'application/json'}
        
        if token:
            headers['Authorization'] = f'Bearer {token}'

        try:
            if method == 'GET':
                response = requests.get(url, headers=headers, timeout=10)
            elif method == 'POST':
                response = requests.post(url, json=data, headers=headers, timeout=10)
            elif method == 'DELETE':
                response = requests.delete(url, headers=headers, timeout=10)
            
            if expected_status and response.status_code != expected_status:
                return False, f"Expected {expected_status}, got {response.status_code}", None
            
            try:
                return True, response.status_code, response.json()
            except:
                return True, response.status_code, response.text
                
        except Exception as e:
            return False, f"Request failed: {str(e)}", None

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
                uptime = data.get("uptime", "unknown")
                self.log_test("Health Endpoint (/api/health)", True, f"Uptime: {uptime}")
            else:
                self.log_test("Health Endpoint (/api/health)", False, f"Status: {response.status_code}")
            return success
        except Exception as e:
            self.log_test("Health Endpoint (/api/health)", False, str(e))
            return False

    def test_admin_login(self):
        """Test admin login with correct credentials"""
        success, status, data = self.make_request(
            'POST', 'auth/login',
            {'email': 'admin@glowops.com', 'password': 'admin123'},
            expected_status=200
        )
        
        if success and data and 'token' in data:
            self.admin_token = data['token']
            user = data['user']
            if user['role'] == 'admin' and user['email'] == 'admin@glowops.com':
                self.log_test("Admin login with correct credentials", True)
                return True
            else:
                self.log_test("Admin login with correct credentials", False, f"Invalid user data: {user}")
        else:
            self.log_test("Admin login with correct credentials", False, f"Status: {status}, Data: {data}")
        return False

    def test_admin_login_wrong_password(self):
        """Test admin login with wrong password returns 401"""
        success, status, data = self.make_request(
            'POST', 'auth/login',
            {'email': 'admin@glowops.com', 'password': 'wrongpassword'},
            expected_status=401
        )
        self.log_test("Admin login with wrong password returns 401", success)
        return success

    def test_register_viewer(self):
        """Test registering a new viewer account"""
        test_email = f"viewer{datetime.now().strftime('%H%M%S')}@test.com"
        success, status, data = self.make_request(
            'POST', 'auth/register',
            {'email': test_email, 'password': 'viewer123', 'name': 'Test Viewer'},
            expected_status=201
        )
        
        if success and data and 'token' in data:
            self.viewer_token = data['token']
            user = data['user']
            if user['role'] == 'viewer':
                self.log_test("Register creates viewer account", True)
                return True
            else:
                self.log_test("Register creates viewer account", False, f"Wrong role: {user['role']}")
        else:
            self.log_test("Register creates viewer account", False, f"Status: {status}, Data: {data}")
        return False

    def test_register_duplicate_email(self):
        """Test registering with duplicate email returns 409"""
        success, status, data = self.make_request(
            'POST', 'auth/register',
            {'email': 'admin@glowops.com', 'password': 'test123', 'name': 'Test'},
            expected_status=409
        )
        self.log_test("Register with duplicate email returns 409", success)
        return success

    def test_auth_me_with_token(self):
        """Test GET /auth/me with valid token"""
        if not self.admin_token:
            self.log_test("GET /auth/me with valid token", False, "No admin token available")
            return False
            
        success, status, data = self.make_request(
            'GET', 'auth/me', token=self.admin_token, expected_status=200
        )
        
        if success and data and 'user' in data:
            user = data['user']
            if user['email'] == 'admin@glowops.com' and user['role'] == 'admin':
                self.log_test("GET /auth/me with valid token returns user info", True)
                return True
            else:
                self.log_test("GET /auth/me with valid token returns user info", False, f"Invalid user: {user}")
        else:
            self.log_test("GET /auth/me with valid token returns user info", False, f"Status: {status}, Data: {data}")
        return False

    def test_auth_me_without_token(self):
        """Test GET /auth/me without token returns 401"""
        success, status, data = self.make_request(
            'GET', 'auth/me', expected_status=401
        )
        self.log_test("GET /auth/me without token returns 401", success)
        return success

    def test_rbac_viewer_upload_forbidden(self):
        """Test viewer cannot POST /upload (403)"""
        if not self.viewer_token:
            self.log_test("RBAC - viewer cannot POST /upload (403)", False, "No viewer token available")
            return False
            
        success, status, data = self.make_request(
            'POST', 'upload', {}, token=self.viewer_token, expected_status=403
        )
        self.log_test("RBAC - viewer cannot POST /upload (403)", success)
        return success

    def test_rbac_viewer_analyze_forbidden(self):
        """Test viewer cannot POST /analyze (403)"""
        if not self.viewer_token:
            self.log_test("RBAC - viewer cannot POST /analyze (403)", False, "No viewer token available")
            return False
            
        success, status, data = self.make_request(
            'POST', 'analyze', {}, token=self.viewer_token, expected_status=403
        )
        self.log_test("RBAC - viewer cannot POST /analyze (403)", success)
        return success

    def test_rbac_viewer_delete_forbidden(self):
        """Test viewer cannot DELETE /data (403)"""
        if not self.viewer_token:
            self.log_test("RBAC - viewer cannot DELETE /data (403)", False, "No viewer token available")
            return False
            
        success, status, data = self.make_request(
            'DELETE', 'data', token=self.viewer_token, expected_status=403
        )
        self.log_test("RBAC - viewer cannot DELETE /data (403)", success)
        return success

    def test_rbac_viewer_get_data_allowed(self):
        """Test viewer CAN GET /data (200)"""
        if not self.viewer_token:
            self.log_test("RBAC - viewer CAN GET /data (200)", False, "No viewer token available")
            return False
            
        success, status, data = self.make_request(
            'GET', 'data', token=self.viewer_token, expected_status=200
        )
        self.log_test("RBAC - viewer CAN GET /data (200)", success)
        return success

    def test_rbac_viewer_export_allowed(self):
        """Test viewer CAN GET /export (200)"""
        if not self.viewer_token:
            self.log_test("RBAC - viewer CAN GET /export (200)", False, "No viewer token available")
            return False
            
        success, status, data = self.make_request(
            'GET', 'export', token=self.viewer_token, expected_status=200
        )
        self.log_test("RBAC - viewer CAN GET /export (200)", success)
        return success

    def test_data_pagination(self):
        """Test GET /data with pagination"""
        if not self.admin_token:
            self.log_test("GET /data with pagination", False, "No admin token available")
            return False
            
        success, status, data = self.make_request(
            'GET', 'data?page=1&limit=5', token=self.admin_token, expected_status=200
        )
        
        if success and data:
            pagination = data.get('pagination', {})
            if pagination.get('page') == 1 and pagination.get('limit') == 5:
                self.log_test("GET /data with pagination returns correct pagination object", True)
                return True
            else:
                self.log_test("GET /data with pagination returns correct pagination object", False, f"Invalid pagination: {pagination}")
        else:
            self.log_test("GET /data with pagination returns correct pagination object", False, f"Status: {status}, Data: {data}")
        return False

    def test_upload_validate_dry_run(self):
        """Test POST /upload/validate returns dry-run preview"""
        if not self.admin_token:
            self.log_test("POST /upload/validate returns dry-run preview", False, "No admin token available")
            return False
            
        # This would need actual file upload, so we'll test the endpoint exists
        success, status, data = self.make_request(
            'POST', 'upload/validate', {}, token=self.admin_token
        )
        
        # Expecting 400 due to missing file, but endpoint should exist
        if status == 400:
            self.log_test("POST /upload/validate endpoint exists", True)
            return True
        else:
            self.log_test("POST /upload/validate endpoint exists", False, f"Status: {status}")
        return False

    def test_export_data_csv(self):
        """Test GET /export?type=data returns CSV"""
        if not self.admin_token:
            self.log_test("GET /export?type=data returns CSV file", False, "No admin token available")
            return False
            
        success, status, response_data = self.make_request(
            'GET', 'export?type=data', token=self.admin_token, expected_status=200
        )
        
        if success and isinstance(response_data, str):
            self.log_test("GET /export?type=data returns CSV file", True)
            return True
        else:
            self.log_test("GET /export?type=data returns CSV file", False, f"Status: {status}, Data type: {type(response_data)}")
        return False

    def test_export_analysis_csv(self):
        """Test GET /export?type=analysis returns analysis CSV"""
        if not self.admin_token:
            self.log_test("GET /export?type=analysis returns analysis CSV", False, "No admin token available")
            return False
            
        success, status, response_data = self.make_request(
            'GET', 'export?type=analysis', token=self.admin_token, expected_status=200
        )
        
        if success:
            self.log_test("GET /export?type=analysis returns analysis CSV", True)
            return True
        else:
            self.log_test("GET /export?type=analysis returns analysis CSV", False, f"Status: {status}")
        return False

    def test_admin_upload_csv(self):
        """Test POST /upload with admin token (endpoint exists)"""
        if not self.admin_token:
            self.log_test("POST /upload with admin token", False, "No admin token available")
            return False
            
        # Test endpoint exists (will fail due to missing file but should not be 403)
        success, status, data = self.make_request(
            'POST', 'upload', {}, token=self.admin_token
        )
        
        # Expecting 400 due to missing file, not 403 (forbidden)
        if status == 400:
            self.log_test("POST /upload with admin token (endpoint accessible)", True)
            return True
        else:
            self.log_test("POST /upload with admin token (endpoint accessible)", False, f"Status: {status}")
        return False

    def test_admin_analyze(self):
        """Test POST /analyze with admin token"""
        if not self.admin_token:
            self.log_test("POST /analyze with admin token", False, "No admin token available")
            return False
            
        success, status, data = self.make_request(
            'POST', 'analyze', {}, token=self.admin_token, expected_status=200
        )
        
        if success:
            self.log_test("POST /analyze with admin token returns analysis", True)
            return True
        else:
            self.log_test("POST /analyze with admin token returns analysis", False, f"Status: {status}")
        return False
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
        
        # Authentication tests
        print("\n📝 Authentication Tests")
        self.test_admin_login()
        self.test_admin_login_wrong_password()
        self.test_register_viewer()
        self.test_register_duplicate_email()
        self.test_auth_me_with_token()
        self.test_auth_me_without_token()
        
        # RBAC tests
        print("\n🔒 RBAC Tests")
        self.test_rbac_viewer_upload_forbidden()
        self.test_rbac_viewer_analyze_forbidden()
        self.test_rbac_viewer_delete_forbidden()
        self.test_rbac_viewer_get_data_allowed()
        self.test_rbac_viewer_export_allowed()
        
        # Admin operations tests
        print("\n👑 Admin Operations Tests")
        self.test_admin_upload_csv()
        self.test_admin_analyze()
        
        # Data operations tests
        print("\n📊 Data Operations Tests")
        self.test_data_pagination()
        self.test_upload_validate_dry_run()
        self.test_export_data_csv()
        self.test_export_analysis_csv()
        
        # Print summary
        print("\n" + "=" * 60)
        print(f"📊 Tests Summary: {self.tests_passed}/{self.tests_run} passed")
        
        if self.failed_tests:
            print("\n❌ Failed Tests:")
            for failure in self.failed_tests:
                print(f"  - {failure}")
        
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