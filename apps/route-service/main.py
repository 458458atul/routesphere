from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import List
import math

app = FastAPI(title="RouteSphere Route Optimization Service")

class Stop(BaseModel):
    id: str
    latitude: float
    longitude: float
    demand_kg: float = 0

class RouteRequest(BaseModel):
    stops: List[Stop]

# Haversine formula for distance
def calculate_distance(lat1, lon1, lat2, lon2):
    R = 6371.0 # Earth radius in km
    dlat = math.radians(lat2 - lat1)
    dlon = math.radians(lon2 - lon1)
    a = math.sin(dlat / 2)**2 + math.cos(math.radians(lat1)) * math.cos(math.radians(lat2)) * math.sin(dlon / 2)**2
    c = 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))
    return R * c

@app.get("/health")
def health_check():
    return {"status": "OK", "service": "Route Optimization"}

@app.post("/optimize")
def optimize_route(request: RouteRequest):
    if not request.stops:
        raise HTTPException(status_code=400, detail="No stops provided")

    # Nearest Neighbor Algorithm (Simple Optimization)
    unvisited = request.stops.copy()
    current_stop = unvisited.pop(0)
    optimized_route = [current_stop]
    total_distance = 0.0

    while unvisited:
        next_stop = None
        min_dist = float('inf')

        for stop in unvisited:
            dist = calculate_distance(
                current_stop.latitude, current_stop.longitude,
                stop.latitude, stop.longitude
            )
            if dist < min_dist:
                min_dist = dist
                next_stop = stop

        if next_stop:
            total_distance += min_dist
            optimized_route.append(next_stop)
            unvisited.remove(next_stop)
            current_stop = next_stop

    return {
        "status": "success",
        "total_distance_km": round(total_distance, 2),
        "optimized_sequence": optimized_route
    }