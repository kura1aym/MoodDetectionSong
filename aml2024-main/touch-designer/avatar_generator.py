import os
import json
from moviepy import VideoFileClip, concatenate_videoclips, ImageClip
import datetime

class MyAvatarGenerator:
    def __init__(self):
        pass


    def time_to_seconds(self, time_str):
        h, m, s = map(float, time_str.split(':'))
        return h * 3600 + m * 60 + s

    def calculate_total_duration_without_speedchange(self, speed_factors):
        total_duration = 0
        duration_speed_up_sec = 0
        speed_up_end_time = datetime.timedelta(seconds=0)
        speed_table = []
        last_end_time = datetime.timedelta(seconds=0)
        for entry in speed_factors:
            start_seconds = self.time_to_seconds(entry.get('start_time'))
            end_seconds = self.time_to_seconds(entry.get('end_time'))
            duration_sec = (end_seconds - start_seconds)
            total_duration += duration_sec
            if entry.get('speed_factor') != 0:
                duration_speed_up_sec += duration_sec/entry.get('speed_factor')
                speed_up_end_time = last_end_time+datetime.timedelta(seconds=(duration_sec/entry.get('speed_factor')))
            else:
                duration_speed_up_sec += duration_sec
                speed_up_end_time = last_end_time+datetime.timedelta(seconds=duration_sec)
            speed_table.append({
                "length": duration_sec,
                "speed_factor": entry.get('speed_factor'),
                "start_time": str(last_end_time),
                "end_time": str(speed_up_end_time)
            })
            last_end_time = speed_up_end_time
        return duration_speed_up_sec, speed_table, total_duration 

    def calculate_bpm_ranges(self, data):
        bpm_ranges = []
        for entry in data:
            bpm = entry.get('b')
            timestamp = entry.get('t')
            start_time, end_time = timestamp.split('-')
            if len(bpm_ranges) == 0:
                bpm_ranges.append({
                    "bpm": bpm,
                    "start_time": start_time,
                    "end_time": end_time
                })
            if (bpm != bpm_ranges[-1].get('bpm')):
                bpm_ranges.append({
                    "bpm": bpm,
                    "start_time": start_time,
                    "end_time": end_time
                })
            else:
                bpm_ranges[-1]["end_time"] = end_time
        return bpm_ranges

    def get_genre(self, data):
        genre = data[0].get('g')
        return genre

    def calculate_speed_factor(self, bpm_ranges, div):
        for entry in bpm_ranges:
            entry['speed_factor'] = entry.pop('bpm') / div
        return bpm_ranges

    def speed_up_video(self, clip, speed_table):
        subclips = []
        for entry in speed_table:
            subclip = clip.subclipped(entry.get('start_time'), entry.get('end_time'))
            speed_factor = entry.get('speed_factor')
            if speed_factor != 0:
                subclip = subclip.with_speed_scaled(final_duration=entry.get('length'))
            else:
                subclip.save_frame("output/tmp_frame.png", t=0)
                subclip = ImageClip("output/tmp_frame.png", duration=entry.get('length'))
                os.remove("output/tmp_frame.png")
            subclips.append(subclip)
        return concatenate_videoclips(subclips)


    async def generate_avatar(self):    
        # Load JSON data once
        file_path = 'model_output.json'
        with open(file_path, 'r') as file:
            data = json.load(file)

        genre = self.get_genre(data)
        print(f"Genre: {genre}")

        # Calculate average BPM
        bpm_ranges = self.calculate_bpm_ranges(data)
        #print(f"Durchschnittliche BPM: {bpm_ranges}")

        # Calculate speed factor based on average BPM and decide on dance video
        if genre in ["hiphop", "pop", "reggae"]:
            speed_factors = self.calculate_speed_factor(bpm_ranges, 90)
            video_path = "VideoFiles/African_Pop.mp4"
        elif genre in ["blues", "jazz", "disco"]:
            speed_factors = self.calculate_speed_factor(bpm_ranges, 70)
            video_path = "VideoFiles/F_Flossing.mp4"
        elif genre in ["metal", "rock"]:
            speed_factors = self.calculate_speed_factor(bpm_ranges, 30)
            video_path = "VideoFiles/Hype_Dance.mp4"
        elif genre in ["country", "classical"]:
            speed_factors = self.calculate_speed_factor(bpm_ranges, 60)
            video_path = "VideoFiles/River_Dance.mp4"

        print(f"Videopath: {video_path}")


        # Calculate total duration
        total_duration, speed_table, dur = self.calculate_total_duration_without_speedchange(speed_factors)
        print(f"Gesamtdauer des Songs: {dur} Sekunden")
        print(f"Gesamtdauer des Songs ohne Speed-Änderung: {total_duration} Sekunden")
        #print(speed_table)

        clip = VideoFileClip(video_path, audio=False)
        num_repeats = int(total_duration // clip.duration) + 1
        clips = [clip] * num_repeats
        no_speed_clip = concatenate_videoclips(clips)

        #output_path_without_speed = "output/output_video_without_speed.mp4"
        #no_speed_clip.write_videofile(output_path_without_speed, codec="libx264", audio_codec="aac")

        #dance_clip = VideoFileClip(output_path_without_speed, audio=False)

        final_clip = self.speed_up_video(no_speed_clip, speed_table)

        # Save the resulting video
        output_path_final = "output/avatar.mp4"
        final_clip.write_videofile(output_path_final, fps=30, codec="h264_nvenc", audio=False, preset="slow", threads=10000)

        return True
