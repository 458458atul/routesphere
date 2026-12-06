from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field
from datetime import datetime
from typing import Optional
import psycopg2
from psycopg2.extras import RealDictCursor
import os
from dotenv import load_dotenv

load_dotenv()

app = FastAPI(title="RouteSphere Tracking Service")

# Database Connection
DB_URL = os.getenv("DATABASE_URL", "postgresql://admin:adminpassword@localhost:5435/routesphere")

def get_db():
    return psycopg2.connect(DB_URL)

class GPSPing(BaseModel):
    event_id: str = Field(..., description="Unique ID for idempotency")
    vehicle_id: str
    driver_id: Optional[str] = None
    shipment_id: Optional[str] = None
    latitude: float = Field(..., ge=-90, le=90)
    longitude: float = Field(..., ge=-180, le=180)
    speed_kmh: Optional[float] = None
    recorded_at: datetime

@app.get("/health")
def health_check():
    try:
        conn = get_db()
        cur = conn.cursor()
        cur.execute("SELECT NOW()")
        cur.close()
        conn.close()
        return {"status": "OK", "service": "Tracking Service", "database": "Connected"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"DB Error: {str(e)}")

@app.post("/gps/ping")
def receive_gps_ping(ping: GPSPing):
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    
    try:
        # 1. Insert GPS Event (with idempotency check on event_id)
        insert_query = """
            INSERT INTO gps_events (event_id, vehicle_id, driver_id, shipment_id, latitude, longitude, speed_kmh, recorded_at)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
            ON CONFLICT (event_id) DO NOTHING
            RETURNING id;
        """
        cur.execute(insert_query, (
            ping.event_id, ping.vehicle_id, ping.driver_id, ping.shipment_id,
            ping.latitude, ping.longitude, ping.speed_kmh, ping.recorded_at
        ))
        
        # Agar duplicate event hai (ON CONFLICT), toh insert nahi hoga
        if cur.rowcount == 0:
            conn.rollback()
            return {"status": "ignored", "message": "Duplicate GPS event"}
        
        # 2. Update Latest Position (Projection)
        upsert_latest = """
            INSERT INTO latest_positions (vehicle_id, latitude, longitude, speed_kmh, recorded_at, updated_at)
            VALUES (%s, %s, %s, %s, %s, NOW())
            ON CONFLICT (vehicle_id) DO UPDATE SET 
                latitude = EXCLUDED.latitude,
                longitude = EXCLUDED.longitude,
                speed_kmh = EXCLUDED.speed_kmh,
                recorded_at = EXCLUDED.recorded_at,
                updated_at = NOW()
            WHERE EXCLUDED.recorded_at >= latest_positions.recorded_at;
        """
        cur.execute(upsert_latest, (
            ping.vehicle_id, ping.latitude, ping.longitude, ping.speed_kmh, ping.recorded_at
        ))
        
        conn.commit()
        return {"status": "success", "message": "GPS event recorded"}

    except Exception as e:
        conn.rollback()
        raise HTTPException(status_code=500, detail=f"Database error: {str(e)}")
    finally:
        cur.close()
        conn.close()

@app.get("/gps/vehicle/{vehicle_id}/latest")
def get_latest_position(vehicle_id: str):
    conn = get_db()
    cur = conn.cursor(cursor_factory=RealDictCursor)
    try:
        cur.execute("SELECT * FROM latest_positions WHERE vehicle_id = %s", (vehicle_id,))
        result = cur.fetchone()
        if not result:
            raise HTTPException(status_code=404, detail="No position found for this vehicle")
        return {"status": "success", "data": result}
    finally:
        cur.close()
        conn.close()