from flask import Blueprint, request, jsonify, Response
import redis

# Create a blueprint for MP4-related routes
mp4_blueprint = Blueprint('mp4', __name__)

# Configure Redis connection
redis_client = redis.StrictRedis(
    host='130.61.189.22',  # Replace with your Redis server IP
    port=6379,             # Default Redis port
    db=0,                  # Database number, 0 by default
    decode_responses=False # Binary responses (binary data)
)









