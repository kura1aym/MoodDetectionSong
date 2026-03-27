from flask import Flask, Blueprint, jsonify, request, current_app
from flask_cors import CORS
import redis
import requests as rq
import json
app = Flask(__name__)
CORS(app)  # Enable CORS for all routes
redis_api = Blueprint('redis_api', __name__)

class Colors:
    HEADER = '\033[95m'
    OKBLUE = '\033[94m'
    OKCYAN = '\033[96m'
    OKGREEN = '\033[92m'
    WARNING = '\033[93m'
    FAIL = '\033[91m'
    ENDC = '\033[0m'
    BOLD = '\033[1m'
    UNDERLINE = '\033[4m'

# Configure Redis connection
redis_client = redis.StrictRedis(
    host='132.145.229.53',
    port=6379,
    db=0,
    decode_responses=False,
    password="!/=?aml-redis-2024-projct"
)

# Utility function to generate Redis keys
def generate_key(team_nr, song_name, key_type=None):
    base_key = f"{team_nr}:{song_name}"
    if key_type:
        base_key += f":{key_type}"
    return base_key

# Utility function to generate Redis keys for MP4 files
def generate_mp4_key(team_nr, video_name):
    return f"{team_nr}:{video_name}:mp4"

# Gets the list of all song names 
def redis_songList():
    print("Called redis_songList")
    keys = redis_client.keys("3:*:so")
    value = []
    print("Keys:" + str(keys))
    for key in keys:
        key_str = key.decode('utf-8')
        song_key = key_str.split(':')[1]
        
        status_code = redis_is_ready(song_key)
        print("Finished redis_is_ready with:" + str(status_code))
        if status_code == 200:
            value.append({"name": song_key, "isReady": True})
        else:
            value.append({"name": song_key, "isReady": False})

    return value, 200

# Gets isReady status of a song 
def redis_is_ready(song_name):
    print("Called redis_is_ready for song:" + song_name)
    
    check_visualization = redis_client.exists("1:" + song_name + ":vi")
    check_avatar = redis_client.exists("1:" + song_name + ":a")
    
    print(f"{Colors.OKGREEN}Finished CHECK redis_is_ready for song:{Colors.ENDC}", song_name)
    print(f"{Colors.OKGREEN}allChecks:{Colors.ENDC}", check_visualization, check_avatar)

    if (check_visualization == 0 or check_avatar == 0):
        return 500
    
    return 200

# Getting song from Redis through key
def redis_get_value(key):
    return redis_client.get(key)

def redis_store_value(key, value):
    return redis_client.set(key, value)

# Store song on Redis
def store_mp3(team_nr, song_name, mp3_file):
    if not mp3_file:
        return 400

    key = generate_key(team_nr, song_name, "so")

    if redis_client.get(key) is not None: # Check if the song already exists
        return 400

    try:
        # Store the MP3 file in Redis
        redis_client.set(key, mp3_file.read())
        
        # Create work tasks for team 2
        create_task(song_name)
        
        print(f"Song uploaded: {team_nr}:{song_name}")
        return 200
    except Exception as e:
        print(f"Upload failed: {e}")  # Log the error
        return 500
    
def create_task(song_name):
    """Create tasks for the other teams

    Args:
        song_name (str): The name of the song
        type (str): The type of the task (either "so", "im" or "t")

    Returns:
        int: Status code
    """

    base_key = "3:wt:"
    keys_g2 = redis_client.keys(base_key + "2:*")

    if keys_g2:  # Check if there are any keys
        
        max_key_g2 = max(keys_g2, key=lambda k: int(k.decode().split(':')[3]))
        # print(f"{Colors.FAIL}maxkey2:{Colors.ENDC}", max_key_g2)

        if max_key_g2:  # If there are keys in the database, increment
            new_key_g2 = base_key + "2:" + str(int(max_key_g2.decode('utf-8').split(":")[-1]) + 1)
        else:
            print(f"{Colors.FAIL}That shouldn happen!{Colors.ENDC}", max_key_g2)

    else:  # Else create a new key 0
        max_key_g2 = None  # Initialize max_key_g2 to None
        new_key_g2 = base_key + "2:0"

    try:
        redis_client.set(new_key_g2, song_name)
        print(f"Task created: {new_key_g2} for song_name: {song_name}")
        return 200
    except Exception as e:
        print(f"Create work tasks failed: {e}")  # Log the error
        return 500

def get_mp4(song_name):
    key = f"1:{song_name}:vi"
    data = redis_client.get(key)
    return data

def redis_get_avatar(song_name):
    key = f"1:{song_name}:a"
    data = redis_client.get(key)
    return data

def redis_push_scheduler(data):
    try:
        # Convert the dictionary to a JSON string
        data_str = json.dumps(data)
        redis_client.set("3:sc", data_str)
        print(f"Scheduler pushed to Redis: {data}")
        return 200
    except Exception as e:
        print(f"Failed to push scheduler data to Redis: {e}")
        return 500

WAITING_LIST_KEY = "3:wl"
def redis_add_to_waiting_list(song_name):
    """
    Add a song to the waiting list in Redis, ensuring no duplicates.
    """
    try:
        # Fetch the current waiting list
        current_list = redis_get_waiting_list()

        # # Check if the song already exists in the list
        # if any(song["song_name"] == song_name for song in current_list):
        #     return False  # Song already in the list, no need to add

        # Append the new song
        current_list.append({"song_name": song_name})

        # Save the updated list back to Redis
        redis_client.set(WAITING_LIST_KEY, json.dumps({"wl": current_list}))
        return True
    except Exception as e:
        print(f"Error adding song to waiting list: {e}")
        raise

def redis_remove_from_waiting_list(song_index):
    """
    Remove a song from the waiting list in Redis.
    """
    try:
        # Fetch the current waiting list
        current_list = redis_get_waiting_list()

        # Filter out the song to be removed
        updated_list = [song for index, song in enumerate(current_list) if index != song_index]

        # Save the updated list back to Redis
        redis_client.set(WAITING_LIST_KEY, json.dumps({"wl": updated_list}))
        return True
    except Exception as e:
        print(f"Error removing song from waiting list: {e}")
        raise

def redis_get_waiting_list():
    """
    Retrieve the waiting list from Redis and parse it.
    """
    try:
        data = redis_client.get(WAITING_LIST_KEY)
        if data:
            return json.loads(data).get("wl", [])
        return []  # Return an empty list if no data is found
    except Exception as e:
        print(f"Error retrieving waiting list: {e}")
        raise


if __name__ == '__main__':
    app.run(debug=True, host='0.0.0.0', port=5000)
