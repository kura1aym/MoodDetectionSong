import redis
import json
import asyncio
import os
import avatar_generator
import color_generator
import subprocess
import cv2

client = redis.Redis(
    host='132.145.229.53', # Oracle Redis server address (AWS: 52.2.46.119)
    port=6379,            # Default Redis port
    db=0,                 # Database number, 0 by default
    password="!/=?aml-redis-2024-projct"
)

avatar_generator = avatar_generator.MyAvatarGenerator()

color_generator = color_generator.ColorGenerator()

async def run_visualization():
    # Start the file and wait for it to complete
    process = subprocess.Popen(['cmd', '/c', 'start', '/wait', 'Visualization.toe'], shell=True)
    await asyncio.get_event_loop().run_in_executor(None, process.wait)
    print("Visualization.toe has finished running.")

async def main():
    try:
        while True:
            # Test the connection and try reconnecting if it fails
            try:
                # Check if Redis server is connected
                client.ping()
                print("Connected to Redis!") 
            except redis.ConnectionError:
                print("Can't connect to Redis! Retrying in 5 seconds...")
                await asyncio.sleep(5)
                continue

            keys = client.keys('2:wt:1:*')

            if(len(keys) == 0):
                print('No keys found retrying in 1 sec')
                await asyncio.sleep(1)
                continue
            
            min_key = min(keys, key=lambda k: int(k.decode().split(':')[3]))
            print(min_key)
            song_name = client.get(min_key).decode()
            print(song_name)

            song = client.get(f'3:{song_name}:so')
            data = client.get(f'2:{song_name}')
            if client.keys(f'2:{song_name}:opt'):
                optional = client.get(f'2:{song_name}:opt')
                print("customization available")
                with open('colors.json', 'w') as file:
                    json.dump(json.loads(optional), file, indent=4)

            color_generator.generate_colors()

            with open('color_output.json', 'r') as file:
                color_json = file.read()

            print(color_json)

            with open('music.mp3', 'wb') as file:
                file.write(song)

            with open('model_output.json', 'w') as file:
                json.dump(json.loads(data), file, indent=4)

            print("start generation")

            visualization_task = asyncio.create_task(run_visualization())

            avatar_bool = asyncio.create_task(avatar_generator.generate_avatar())

            await avatar_bool
            print('Avatar generated')

            await visualization_task
            print('Visualization generated')

            path_from = os.path.join('output','visualization.mp4')
            
            path_to = os.path.join('output','visualization_komp.mp4')

            with open('model_output.json', 'r') as file:
                model_output = json.load(file)

            tmp = model_output[-1]
            dur = tmp['t'].split('-')[1]

            os.system(f'ffmpeg -i {path_from} -y -ss 00:00:00 -to {dur} -c:v h264_nvenc -b:v 800k -crf 18 -preset slow -an -movflags +faststart {path_to}')

            with open('output/avatar.mp4', 'rb') as file:
                avatar = file.read()

            with open('output/visualization_komp.mp4', 'rb') as file:
                visualization = file.read()

            print('Avatar and visualization read')

            client.set(f'1:{song_name}:vi', visualization)
            client.set(f'1:{song_name}:a', avatar)

            print('Avatar and visualization set to Redis')

            client.delete(min_key)

            os.remove('music.mp3')
            os.remove('model_output.json')
            if os.path.exists('colors.json'):
                os.remove('colors.json')
            #os.remove('output/visualization_komp.mp4')
            #os.remove('output/avatar.mp4')
    except Exception as e:
        print("An error occured and terminated script: ",e)
        client.close()

asyncio.run(main())

