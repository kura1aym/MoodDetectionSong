import os
import json

#Path to output json
instrumentsPath = os.path.join(project.folder, "color_output.json")

#Load json
def loadJson(filePath):
    try:
        with open(filePath, "r") as file:
            data = json.load(file)
            print(f"JSON file '{filePath}' loaded")
            return data
    except json.JSONDecodeError as e:
        print(f"Error loading JSON file '{filePath}': {e}")
        return None

#Set colors to constand by names 
instruments = loadJson(instrumentsPath)
if instruments:
    for name, rgbValue in instruments.items():
        constantTop = op(name)
        if constantTop:
            try:
                constantTop.par.colorr = rgbValue[0] / 255.0   # 225 chanels 
                constantTop.par.colorg = rgbValue[1] / 255.0  
                constantTop.par.colorb = rgbValue[2] / 255.0  
                print(f"Set RGB for '{name}' to {rgbValue}")
            except AttributeError as e:
                print(f"Error setting RGB for '{name}': {e}")
        else:
            print(f"Constant TOP '{name}' not found")

