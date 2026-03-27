import os
from flask import Blueprint, jsonify, request, current_app, logging
import requests as rq
import json
import base64
from .redis_api import redis_get_value, store_mp3, get_mp4, redis_push_scheduler, redis_store_value, redis_add_to_waiting_list, redis_remove_from_waiting_list, redis_get_waiting_list, redis_songList, redis_get_avatar, create_task

control_panel_api = Blueprint('control_panel_api', __name__)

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

def file_check(file) -> bool: # This is a function that checks the file extensions
    if file.filename.split('.')[-1] not in current_app.config['ALLOWED_EXTENSIONS']:
        return False
    return True


@control_panel_api.route('/song', methods=['POST'])
def add_song():
    # Check the field 'audio' if it exists
    if 'audio' not in request.files: 
        return jsonify({"message": "No file selected"}), 400

    # Get song binary through key
    file = request.files['audio'] # To this point correct encoded mp3-file

    # Check if its mp3
    if not file_check(file):
        return jsonify({"message": "Invalid file type"}), 400

    song_name = file.filename.split('.')[0]
    status_code = store_mp3(3, song_name, file)
    
    match status_code:
        case 200:
            return jsonify({"message": "Song added", "key": song_name}), 200
        case 400:
            return jsonify({"message": "Key already exists!"}), 400
        case _:
            return jsonify({"message": "Adding song to database"}), 500


@control_panel_api.route('/getSong', methods=['GET'])
def get_song():
    song_name = request.args.get('songName')

    key = f"3:{song_name}:so"

    mp3_data = redis_get_value(key)

    if mp3_data:
        mp3_base64 = base64.b64encode(mp3_data).decode('utf-8')
        return jsonify({"song": mp3_base64}), 200
    else:
        return jsonify({"message": "Error fetching song"}), 500


@control_panel_api.route('/allSongs', methods=['GET'])
def get_all_songs():
    print(f"{Colors.WARNING}Called get_all_songs{Colors.ENDC}")
    value, status_code = redis_songList()
    print(f"{Colors.WARNING}Finished get_all_songs{Colors.ENDC}")
    print("----------------------------------------------------------")

    if status_code == 200:
        return jsonify(value), 200
    else:
        return jsonify({"message": "Error fetching songs"}), status_code


@control_panel_api.route('/visualization/addImage', methods=['POST'])
def add_image():
    try:
        data = request.get_json()

        song_name = data.get("songName")
        image_base64 = data.get("image")

        if not image_base64:
            return jsonify({"message": "'image' must be provided."}), 400

        image_base64 = image_base64.split(",")[-1]
        image_binary = base64.b64decode(image_base64)

        redis_key = f"3:{song_name}:im"
        redis_store_value(redis_key, image_binary)

        return jsonify({"message": "Image successfully added to the list."}), 200

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500


@control_panel_api.route('/visualization/addPrompt', methods=['POST'])
def add_prompt():
    try:
        data = request.get_json()

        song_name = data.get("songName") 
        prompt = data.get("prompt")

        if not prompt:
            return jsonify({"message": "'Prompt' must be provided."}), 400

        redis_key = f"3:{song_name}:t"
        redis_store_value(redis_key, prompt)

        create_task(song_name)

        return jsonify({"message": "Data successfully added to the list."}), 200

    except Exception as e:
        return jsonify({"message": f"Server error: {str(e)}"}), 500
    

@control_panel_api.route('/video', methods=['GET'])
def get_video():
    song_name = request.args.get('songName')

    vid_binary = get_mp4(song_name)
    
    if vid_binary:
        mp4_base64 = base64.b64encode(vid_binary).decode('utf-8')
        return jsonify({"video": mp4_base64}), 200
    else:
        return jsonify({"message": "Error fetching video"}), 500

@control_panel_api.route('/avatar', methods=['GET'])
def get_avatar():
    song_name = request.args.get('songName')

    vid_binary = redis_get_avatar(song_name)

    if vid_binary:
        mp4_base64 = base64.b64encode(vid_binary).decode('utf-8')
        print(f"{Colors.OKBLUE}Finished get_avatar{Colors.ENDC}")
        return jsonify({"avatar": mp4_base64}), 200
    else:
        return jsonify({"message": "Error fetching avatar"}), 500


@control_panel_api.route('/scheduler', methods=['POST'])
def push_scheduler():
    try:
        # Get the data from the request
        data = request.get_json()

        # Validate the required fields
        required_fields = ['song_name', 't', 'd', 'c', 'st']
        if not all(field in data for field in required_fields):
            logging.error("Missing required fields")
            return jsonify({"message": "Missing required fields"}), 400

        # Push the data to Redis
        status_code = redis_push_scheduler(data)

        if status_code == 200:
            return jsonify({"message": "Scheduler updated"}), 200
        else:
            logging.error("Scheduler failed")
            return jsonify({"message": "Scheduler failed"}), 500

    except Exception as e:
        logging.error(f"Server error: {str(e)}")
        return jsonify({"message": f"Server error: {str(e)}"}), 500


def get_color_statistics(song_id):

        # Fetch the song data from Redis
        key = f"2:{song_id}:opt"
        try:
            song_data = redis_get_value(key)
        except ValueError as ve:
            return None
        except RuntimeError as re:
            return None
        if not song_data:
            return None

        c_data_str = song_data.decode('utf-8')
        c_data_json = json.loads(c_data_str)

        return c_data_json

        
@control_panel_api.route('/song_statistics', methods=['GET'])
def get_song_statistics():
    try:
        # Get the song_id from the query parameters
        song_id = request.args.get('song_id', '').strip()
        if not song_id:
            return jsonify({"error": "song_id parameter is required"}), 400

        # Fetch the song data from Redis
        key = f"2:{song_id}"
        try:
            song_data = redis_get_value(key)
        except ValueError as ve:
            return jsonify({"error": str(ve)}), 500
        except RuntimeError as re:
            return jsonify({"error": str(re)}), 500

        if not song_data:
            return jsonify({"info": f"No statistics available for song '{song_id}'"}), 404

        # Convert the JSON data to a Python dictionary
        song_data_str = song_data.decode('utf-8')
        song_data_json = json.loads(song_data_str)

        # Parse the song data to get mood counts and instrument usage percentages
        mood_counts = {}
        instruments_data = []
        for entry in song_data_json:
            mood = entry.get("m", "unknown")
            mood_counts[mood] = mood_counts.get(mood, 0) + 1
            instruments = entry.get("in", [])
            if instruments:
                instruments_data.append(instruments)

        # Calculate the percentage of usage for each instrument
        if instruments_data:
            num_instruments = len(instruments_data[0])
            instrument_usage = [0] * num_instruments
            for instruments in instruments_data:
                for i, used in enumerate(instruments):
                    if used:
                        instrument_usage[i] += 1
            total = len(instruments_data)
            instrument_percentages = [round((count / total) * 100, 2) for count in instrument_usage]
        else:
            instrument_percentages = []

        color_data = get_color_statistics(song_id)

        # print("Song statistics for song_id:", song_id)
        # print(f"Mood counts: {mood_counts}")
        # print(f"Instrument usage percentages: {instrument_percentages}")

        print(color_data, "=======================================================================================")

        if color_data is None:
            return jsonify({"mood_counts": mood_counts, "instrument_percentages": instrument_percentages}), 200
        else:
            return jsonify({"mood_counts": mood_counts, "instrument_percentages": instrument_percentages, "c_img": color_data["c_img"], "c_txt": color_data["c_txt"]}), 200

    except Exception as e:
        current_app.logger.error(f"Unhandled exception: {e}")
        return jsonify({"error": "Internal Server Error", "details": str(e)}), 500


@control_panel_api.route('/addToWaitingList', methods=['POST'])
def add_to_waiting_list():
    data = request.json
    song_name = data.get('songName')
    if not song_name:
        return jsonify({"message": "Missing song name"}), 400
    
    song_key = f"3:{song_name}:so"

    # Check if the song exists in Redis
    song_data = redis_get_value(song_key)
    if not song_data:
        return jsonify({"message": "Song not found in Redis"}), 404
    
    # Add the song to the waiting list
    try:
        redis_add_to_waiting_list(song_name)
        return jsonify({"message": "Song added to waiting list", "song_key": song_name}), 200
    except Exception as e:
        print(f"Failed to add song to waiting list: {e}")
        return jsonify({"message": "Error adding song to waiting list"}), 500
    

@control_panel_api.route('/removeFromWaitingList', methods=['DELETE'])
def remove_from_waiting_list():
    data = request.json
    index = data.get('index')
    
    try:
        redis_remove_from_waiting_list(index)
        return jsonify({"message": "Song removed from waiting list"}), 200
    except Exception as e:
        return jsonify({"message": "Error removing song from waiting list"}), 500
    

# Uncomment if needed
# @control_panel_api.route('/getWaitingList', methods=['GET'])
# def get_waiting_list():
#     try:
#         waiting_list = redis_get_waiting_list()
#         return jsonify({"waiting_list": waiting_list}), 200
#     except Exception as e:
#         print(f"Failed to fetch waiting list: {e}")
#         return jsonify({"message": "Error fetching waiting list"}), 500
#     data = request.json
#     song_key = data.get('song_key')
#     if not song_key:
#         return jsonify({"message": "Missing song key"}), 400
#     # Retrieve the song from Redis
#     song_data = redis_get_song(song_key)
#     if not song_data:
#         return jsonify({"message": "Song not found in Redis"}), 404
#     # Add the song to the waiting list
#     try:
#         base_key = "3:wt:"
#         existing_keys = redis_client.scan(0, base_key + "*")[-1]
#         if existing_keys:
#             new_key = base_key + str(int(existing_keys[-1].decode('utf-8').split(":")[-1]) + 1)
#         else:
#             new_key = base_key + "0"
#         redis_client.set(new_key, song_key)
#         return jsonify({"message": "Song added to waiting list", "waiting_list_key": new_key}), 200
#     except Exception as e:
#         print(f"Failed to add song to waiting list: {e}")
#         return jsonify({"message": "Error adding song to waiting list"}), 500














# Uncomment when needed
# @control_panel_api.route('/visualization/getList', methods=['GET'])
# def get_visualization_list():
#     try:
#         keys = redis_client.keys("visualization:*")
#         items = []

#         for key in keys:
#             data = redis_client.hgetall(key)
#             decoded_data = {k.decode('utf-8'): v.decode('utf-8') for k, v in data.items()}
#             decoded_data["key"] = key.decode('utf-8')
#             items.append(decoded_data)

#         return jsonify({"visualizations": items}), 200

#     except Exception as e:
#         return jsonify({"message": f"Server error: {str(e)}"}), 500

# Uncomment when needed
# @control_panel_api.route('/visualiuzation', methods=['GET'])
# def get_mp4(team_nr, video_name):
#     key = generate_mp4_key(team_nr, video_name)
#     mp4_binary = redis_client.get(key)

#     if mp4_binary:
#         return Response(mp4_binary, mimetype='video/mp4')
#     return jsonify({"error": "MP4 file not found"}), 404

# Uncomment when needed
# List MP4 Files Endpoint
# @control_panel_api.route('/list/mp4s', methods=['GET'])
# def list_mp4s():
#     try:
#         uploaded_videos_key = "uploaded_videos"
#         videos = redis_client.smembers(uploaded_videos_key)
#         if videos:
#             return jsonify({"mp4s": list(videos)}), 200
#         return jsonify({"message": "No MP4s uploaded"}), 404
#     except Exception as e:
#         return jsonify({"error": f"Failed to list MP4s: {str(e)}"}), 500

# Uncomment when needed
# Upload MP4 Endpoint
# @control_panel_api.route('/store_mp4', methods=['POST'])
# def store_mp4():
#     team_nr = request.form.get("team_nr")
#     video_name = request.form.get("video_name")
#     mp4_file = request.files.get("mp4")

#     if not team_nr or not video_name or not mp4_file:
#         return jsonify({"error": "Missing required fields"}), 400

#     key = generate_mp4_key(team_nr, video_name)

#     try:
#         # Store the MP4 file in Redis
#         redis_client.set(key, mp4_file.read())

#         # Store metadata in a Redis set for listing
#         uploaded_videos_key = "uploaded_videos"
#         redis_client.sadd(uploaded_videos_key, f"{team_nr}:{video_name}")

#         print(f"MP4 uploaded: {team_nr}:{video_name}")
#         return jsonify({"message": "MP4 stored successfully", "key": key}), 201
#     except Exception as e:
#         print(f"Upload failed: {e}")
#         return jsonify({"error": f"Failed to store MP4: {str(e)}"}), 500
