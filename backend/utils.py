from geopy.distance import geodesic
from typing import Tuple


def calculate_distance(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    """
    Calculate the distance between two coordinates in kilometers
    
    Args:
        lat1: Latitude of first point
        lon1: Longitude of first point
        lat2: Latitude of second point
        lon2: Longitude of second point
    
    Returns:
        Distance in kilometers
    """
    point1 = (lat1, lon1)
    point2 = (lat2, lon2)
    return geodesic(point1, point2).kilometers


def is_within_radius(lat1: float, lon1: float, lat2: float, lon2: float, radius_km: float) -> bool:
    """
    Check if two points are within a specified radius
    
    Args:
        lat1: Latitude of first point
        lon1: Longitude of first point
        lat2: Latitude of second point
        lon2: Longitude of second point
        radius_km: Maximum distance in kilometers
    
    Returns:
        True if points are within radius, False otherwise
    """
    distance = calculate_distance(lat1, lon1, lat2, lon2)
    return distance <= radius_km


def get_nearby_locations(user_lat: float, user_lon: float, locations: list, max_distance_km: float = 10.0):
    """
    Filter and sort locations by distance from user
    
    Args:
        user_lat: User's latitude
        user_lon: User's longitude
        locations: List of location objects with latitude and longitude attributes
        max_distance_km: Maximum distance to consider
    
    Returns:
        List of tuples (location, distance_km) sorted by distance
    """
    nearby = []
    for location in locations:
        distance = calculate_distance(user_lat, user_lon, location.latitude, location.longitude)
        if distance <= max_distance_km:
            nearby.append((location, distance))
    
    # Sort by distance
    nearby.sort(key=lambda x: x[1])
    return nearby
