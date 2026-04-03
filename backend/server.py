from fastapi import FastAPI, APIRouter, UploadFile, File, Query
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict
from typing import List, Optional
import uuid
from datetime import datetime, timezone
import csv
import io

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI()
api_router = APIRouter(prefix="/api")

# Models
class Product(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    product_name: str
    category: str
    sales: float
    stock: int
    date: str

class AnalysisResult(BaseModel):
    total_revenue: float
    best_category: str
    best_category_sales: float
    inventory_risk: str
    top_products: list
    low_stock_items: list
    category_sales: list
    total_products: int
    total_categories: int

# Upload CSV
@api_router.post("/upload")
async def upload_csv(file: UploadFile = File(...)):
    if not file.filename.endswith('.csv'):
        return {"success": False, "message": "Only CSV files are accepted"}

    content = await file.read()
    text = content.decode('utf-8')
    reader = csv.DictReader(io.StringIO(text))

    # Normalize headers
    rows = []
    for row in reader:
        normalized = {}
        for key, value in row.items():
            normalized[key.strip().lower().replace(' ', '_')] = value.strip() if value else ''
        rows.append(normalized)

    if not rows:
        return {"success": False, "message": "CSV file is empty"}

    required = {'product_name', 'category', 'sales', 'stock', 'date'}
    actual = set(rows[0].keys())
    if not required.issubset(actual):
        missing = required - actual
        return {"success": False, "message": f"Missing columns: {', '.join(missing)}. Expected: Product Name, Category, Sales, Stock, Date"}

    products = []
    for row in rows:
        try:
            product = {
                "id": str(uuid.uuid4()),
                "product_name": row['product_name'],
                "category": row['category'],
                "sales": float(row['sales']),
                "stock": int(float(row['stock'])),
                "date": row['date'],
            }
            products.append(product)
        except (ValueError, KeyError) as e:
            return {"success": False, "message": f"Data parsing error: {str(e)}"}

    # Clear existing and insert new
    await db.products.delete_many({})
    await db.products.insert_many(products)

    return {"success": True, "message": f"Successfully uploaded {len(products)} products", "count": len(products)}


# Get products
@api_router.get("/products")
async def get_products(
    sort_by: Optional[str] = Query(None),
    sort_order: Optional[str] = Query("asc"),
    search: Optional[str] = Query(None),
    category: Optional[str] = Query(None),
):
    query = {}
    if search:
        query["product_name"] = {"$regex": search, "$options": "i"}
    if category and category != "all":
        query["category"] = category

    sort_field = sort_by if sort_by else "product_name"
    sort_dir = 1 if sort_order == "asc" else -1

    products = await db.products.find(query, {"_id": 0}).sort(sort_field, sort_dir).to_list(10000)
    categories = await db.products.distinct("category")

    return {"products": products, "categories": categories, "total": len(products)}


# Get analysis
@api_router.get("/analysis")
async def get_analysis():
    products = await db.products.find({}, {"_id": 0}).to_list(10000)

    if not products:
        return {"success": False, "message": "No data available for analysis"}

    total_revenue = sum(p['sales'] for p in products)

    # Category-wise sales
    cat_sales = {}
    for p in products:
        cat_sales[p['category']] = cat_sales.get(p['category'], 0) + p['sales']

    category_sales_list = [{"category": k, "sales": round(v, 2)} for k, v in sorted(cat_sales.items(), key=lambda x: x[1], reverse=True)]

    best_cat = category_sales_list[0] if category_sales_list else {"category": "N/A", "sales": 0}

    # Top 3 products by sales
    sorted_products = sorted(products, key=lambda x: x['sales'], reverse=True)
    top_products = [{"product_name": p['product_name'], "category": p['category'], "sales": p['sales']} for p in sorted_products[:3]]

    # Low stock (< 20)
    low_stock = [{"product_name": p['product_name'], "category": p['category'], "stock": p['stock']} for p in products if p['stock'] < 20]
    low_stock.sort(key=lambda x: x['stock'])

    # Inventory risk
    low_stock_count = len(low_stock)
    total_count = len(products)
    risk_ratio = low_stock_count / total_count if total_count > 0 else 0

    if risk_ratio > 0.3:
        inventory_risk = "High"
    elif risk_ratio > 0.15:
        inventory_risk = "Medium"
    else:
        inventory_risk = "Low"

    return {
        "success": True,
        "total_revenue": round(total_revenue, 2),
        "best_category": best_cat['category'],
        "best_category_sales": best_cat['sales'],
        "inventory_risk": inventory_risk,
        "top_products": top_products,
        "low_stock_items": low_stock,
        "category_sales": category_sales_list,
        "total_products": total_count,
        "total_categories": len(cat_sales),
    }


# Delete all products
@api_router.delete("/products")
async def delete_products():
    result = await db.products.delete_many({})
    return {"success": True, "deleted": result.deleted_count}


# Health
@api_router.get("/")
async def root():
    return {"message": "GlowOps API running"}

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
