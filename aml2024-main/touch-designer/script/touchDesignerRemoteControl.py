import sys
import json
import re
import os

# Set path values
jsonpath = os.path.join(project.folder, "model_output.json")  # JSON file in the project root
mp3path = os.path.join(project.folder, "music.mp3")
output_filepath = os.path.join(project.folder, "output", "visualization.mp4")  # Video file in the movies folder


# Map the genre strings to integers
genre_map = {
    "blues": 1,
    "classical": 2,
    "country": 3,
    "disco": 4,
    "hiphop": 5,
    "jazz": 6,
    "metal": 7,
    "pop": 8,
    "reggae": 9,
    "rock": 10 
}

# Only for clarity
mood_map = {
    "neutral": 1,
    "calm": 2,
    "happy": 3,
    "sad": 4,
    "angry": 5,
    "fearful": 6,
    "disgust": 7,
    "surprised": 8
}

# Also for clarity
instrument_map = {
    "accordion": 0, 
    "banjo": 1, 
    "bass": 2, 
    "cello": 3, 
    "clarinet": 4, 
    "cymbals": 5, 
    "drums": 6, 
    "flute": 7, 
    "guitar": 8, 
    "mallet_percussion": 9, 
    "mandolin": 10, 
    "organ": 11, 
    "piano": 12, 
    "saxophone": 13, 
    "synthesizer": 14, 
    "trombone": 15, 
    "trumpet": 16, 
    "ukulele": 17, 
    "violin": 18, 
    "voice": 19
}

# Load the mp3file
op('audiofilein1').par.file = mp3path

# Load and process JSON file
try:
    with open(jsonpath, 'r') as file:
        json_data = json.load(file)
        # Get the last entry's timestamp
        last_timestamp = json_data[-1]["t"]
        # Extract the end time from the last timestamp (format "HH:MM:SS.sss-HH:MM:SS.sss")
        end_time_str = last_timestamp.split("-")[1]  # Take the second part of the timestamp
        # Convert "HH:MM:SS.sss" to seconds
        match = re.match(r"(\d+):(\d+):(\d+\.\d+)", end_time_str)
        if match:
            hours, minutes, seconds = match.groups()
            duration = int(hours) * 3600 + int(minutes) * 60 + float(seconds)
            
            #set a timer
            op('timer1').par.length = duration
            op('timer1').par.start.pulse()  
        else:
            print("Error: Timestamp format incorrect")
        
        # Example: Store JSON data in a Table DAT, splitting moods into separate columns
        table = op('json_data')
        table.clear()

        # Add headers, with each mood as its own column
        table.appendRow(["timestamp", 
                         "genre", 
                         "bpm",
                         "volume", 
                         "mood",
                         "instrument_accordion", "instrument_banjo", "instrument_bass", "instrument_cello", "instrument_clarinet",
                         "instrument_cymbals", "instrument_drums", "instrument_flute", "instrument_guitar", "instrument_mallet_percussions",
                         "instrument_mandolin", "instrument_organ", "instrument_piano", "instrument_saxophone", "instrument_synthesizer",
                         "instrument_trombone", "instrument_trumpet", "instrument_ukulele", "instrument_violin", "instrument_voice",
        ])

        # Process each entry
        for entry in json_data:
            timestamp = entry["t"]
            genre_string = entry["g"]
            bpm = entry["b"]
            mood_string = entry["m"] 
            volume = entry["vo"]
            instrument_values = entry["in"]
            
            # Map genre and mood string to an integer
            genre = genre_map.get(genre_string, -1)  # Default to -1 if genre not found
            mood = mood_map.get(mood_string, -1)
            

            # Append a new row with mood values separated into individual columns
            row = [timestamp, genre, bpm, volume, mood] + instrument_values
            table.appendRow(row)

except Exception as e:
    print(f"Error loading JSON file: {e}")
    
# Set the file path for the Movie File Out TOP
movie_file_out = op('movie_file_out')
movie_file_out.par.file = output_filepath
movie_file_out.par.record = 1  # Start recording

