import json
import os

class ColorGenerator():
    # Define default colors for the 20 instruments
    default_colors = {
        "accordion": [128, 64, 0],
        "banjo": [255, 223, 186],
        "bass": [64, 64, 128],
        "cello": [139, 69, 19],
        "clarinet": [0, 0, 0],
        "cymbals": [255, 215, 0],
        "drums": [128, 0, 0],
        "flute": [192, 192, 192],
        "guitar": [205, 133, 63],
        "mallet_percussion": [135, 206, 250],
        "mandolin": [244, 164, 96],
        "organ": [75, 0, 130],
        "piano": [255, 255, 255],
        "saxophone": [255, 215, 0],
        "synthesizer": [0, 255, 255],
        "trombone": [218, 165, 32],
        "trumpet": [255, 140, 0],
        "ukulele": [184, 134, 11],
        "violin": [139, 69, 19],
        "voice": [255, 192, 203],
    }

    # Helper function to blend two colors (average of RGB values)
    def blend_colors(self, colors):
        avg_r = sum(color[0] for color in colors) // len(colors)
        avg_g = sum(color[1] for color in colors) // len(colors)
        avg_b = sum(color[2] for color in colors) // len(colors)
        return [avg_r, avg_g, avg_b]

    # Generate distinct variations of a base color
    def generate_variations(self, base_color, num_variations):
        variations = []
        for i in range(num_variations):
            variations.append([
                (base_color[0] + i * 10) % 256,
                (base_color[1] + i * 15) % 256,
                (base_color[2] + i * 20) % 256,
            ])
        return variations

    # Generate the colors for instruments based on the input
    def generate_colors(self):
        file_exists = os.path.exists('colors.json')
            # Load the input JSON file
        if file_exists:
            with open(r"colors.json", "r") as f:
                input_data = json.load(f)
        else:
            input_data = {}
        
        generated_colors = {}

        c_txt = input_data.get("c_txt")
        c_img = input_data.get("c_img")


        if c_txt and c_img:  # Case 1: Both c_txt and c_img are provided
            print('both inputs')
            base_color = c_txt
            variations = self.generate_variations(base_color, len(self.default_colors))
            for i, instrument in enumerate(self.default_colors.keys()):
                generated_colors[instrument] = self.blend_colors([variations[i], c_img[i % 4]])

        elif c_txt and not c_img:  # Case 2: Only c_txt is provided
            print('text input')
            variations = self.generate_variations(c_txt, len(self.default_colors))
            for i, instrument in enumerate(self.default_colors.keys()):
                generated_colors[instrument] = variations[i]

        elif not c_txt and c_img:  # Case 3: Only c_img is provided
            print('img input')
            for i, instrument in enumerate(self.default_colors.keys()):
                generated_colors[instrument] = c_img[i % 4]

        else:  # Case 4: Neither c_txt nor c_img is provided
            print('default input')
            generated_colors = self.default_colors

        # Save the output to a JSON file in the desired format
        with open("color_output.json", "w") as f: 
           json.dump(generated_colors, f)

        print("Color generation complete! Output saved to 'output_colors.json'.")

    


    
