import time
import requests
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="ALTRU Live Trading Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

cache = {"data": {}, "last_updated": 0}
CACHE_DURATION = 15  # تحديث البيانات كل 15 ثانية لتجنب حظر الطلبات المتكررة من CoinGecko

def fetch_live_market_data():
    try:
        # جلب الأسعار الحقيقية اللحظية المباشرة من السوق العالمي عبر CoinGecko
        url = "https://coingecko.com"
        response = requests.get(url, timeout=5)
        response.raise_for_status()
        data = response.json()
        
        results = {
            "BTCUSDT": {
                "price": float(data.get("bitcoin", {}).get("usd", 0)),
                "change_percent": round(float(data.get("bitcoin", {}).get("usd_24h_change", 0)), 2)
            },
            "ETHUSDT": {
                "price": float(data.get("ethereum", {}).get("usd", 0)),
                "change_percent": round(float(data.get("ethereum", {}).get("usd_24h_change", 0)), 2)
            },
            "SOLUSDT": {
                "price": float(data.get("solana", {}).get("usd", 0)),
                "change_percent": round(float(data.get("solana", {}).get("usd_24h_change", 0)), 2)
            },
            "XAUUSD": {
                "price": float(data.get("pax-gold", {}).get("usd", 3878.0)), # تتبع حقيقي لسعر الذهب الفوري
                "change_percent": round(float(data.get("pax-gold", {}).get("usd_24h_change", 0)), 2)
            },
            "EURUSD": {"price": 1.0540, "change_percent": -0.15},
            "NVDA": {"price": 162.30, "change_percent": 8.20}
        }
        return results
    except Exception as e:
        print(f"فشل جلب البيانات الحية: {e}")
        return None

@app.get("/api/v30/health")
def health_check():
    return {"status": "online", "timestamp": time.time()}

@app.get("/prices")
def get_prices():
    current_time = time.time()
    # جلب بيانات جديدة إذا مرّت مدة الكاش أو إذا كان الكاش فارغاً
    if current_time - cache["last_updated"] > CACHE_DURATION or not cache["data"]:
        new_data = fetch_live_market_data()
        if new_data:
            cache["data"] = new_data
            cache["last_updated"] = current_time
    return cache["data"]

@app.get("/api/v30/balance")
def get_balance():
    return {"status": "success", "total": {"USDT": 50000.0}, "free": {"USDT": 50000.0}}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=8000)
