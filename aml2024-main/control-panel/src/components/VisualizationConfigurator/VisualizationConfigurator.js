import React, { useState } from "react";
import axios from "axios";
import styles from "./VisualizationConfigurator.module.css";

const imageApiUrl = "http://localhost:5000/visualization/addImage"; 
const promptApiUrl = "http://localhost:5000/visualization/addPrompt"; 

function VisualizationConfigurator({ song, onSave, onClose }) {
    const [file, setFile] = useState(null); 
    const [imagePreviewUrl, setImagePreviewUrl] = useState('');
    const [prompt, setPrompt] = useState(""); 
    const [isSubmittingImage, setIsSubmittingImage] = useState(false);
    const [isSubmittingPrompt, setIsSubmittingPrompt] = useState(false);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');

    const handleFileChange = (event) => {
        const selectedFile = event.target.files[0];
        if (selectedFile) {
            setFile(selectedFile);
            setMessage();
            setImagePreviewUrl(URL.createObjectURL(selectedFile));
        }
    };

    const handlePromptChange = (event) => {
        setPrompt(event.target.value);
    };

    const convertToBase64 = (file) => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => resolve(reader.result);
            reader.onerror = (error) => reject(error);
        });
    };

    const handleImageSubmit = async () => {
        if (!file) {
            setMessage("Please select an image to upload");
            return 1;
        }
        setIsSubmittingImage(true);
        try {
            const base64Image = await convertToBase64(file);

            console.log("Uploading image:", base64Image);

            const payload = {
                songName: song.name,
                image: base64Image,
            };

            await axios.post(imageApiUrl, payload);
            setMessage("Image successfully uploaded!");
            setMessageType('success');
            onSave(song.name);
        } catch (error) {
            console.error("Error uploading image:", error);
            setMessage("Error uploading image");
            setMessageType('error');
        } finally {
            setIsSubmittingImage(false);
            setTimeout(() => setMessage(''), 5000);
            return 0;
        }
    };

    const handlePromptSubmit = async () => {
        const error_value = handleImageSubmit();

        if (error_value === 1) {
            console.log("Error in handleImageSubmit - no image uploaded");
            return;
        }
        
        if (!prompt.trim()) {
            setMessage("Prompt cannot be empty");
            setMessageType('error');
            return;
        }
        setIsSubmittingPrompt(true);
        try {
            const payload = {
                songName: song.name,
                prompt: prompt.trim(),
            };

            await axios.post(promptApiUrl, payload);
            setMessage("Prompt successfully uploaded!");
            setMessageType('success');
            onSave(song.name);
        } catch (error) {
            setMessage("Error uploading prompt");
            setMessageType('error');
        } finally {
            setIsSubmittingPrompt(false);
            setTimeout(() => setMessage(''), 5000);
        }
    };

    return (
        <div className={styles.container}>
            <button
                onClick={onClose}
                className={styles.closeButton}
                title="Close"
            >
                ✖
            </button>
            <h2 className={styles.title}>Visualization Configurator</h2>

            <div className={styles.section}>
                <h3>Upload Image</h3>
                <form>
                    {imagePreviewUrl && (
                        <img
                            src={imagePreviewUrl}
                            alt="Image Preview"
                            className={styles.image_preview}
                        />
                    )}
                    <input
                        type="file"
                        accept="image/jpeg"
                        onChange={handleFileChange}
                        className={styles.inputFile}
                    />
                </form>
            </div>

            <div className={styles.section}>
                <h3>Enter Prompt</h3>
                <textarea
                    value={prompt}
                    onChange={handlePromptChange}
                    placeholder="Enter a prompt"
                    className={styles.textArea}
                />
                <div className={styles.buttonContainer}>
                    <button
                        onClick={handlePromptSubmit}
                        disabled={isSubmittingPrompt || !prompt.trim()}
                    >
                        {isSubmittingPrompt ? "Uploading..." : "Submit"}
                    </button>
                </div>
            </div>
            {message && (
                <p style={{ color: messageType === 'success' ? 'green' : 'red', backgroundColor: "white" , borderRadius: '5px', padding: '10px' }}>
                    {message}
                </p>
            )}
        </div>
    );
}

export default VisualizationConfigurator;

/*
<div className={styles.buttonContainer}>
    <button
        onClick={handleImageSubmit}
        disabled={isSubmittingImage || !file}
        
    >
        {isSubmittingImage ? "Uploading..." : "Submit Image"}
    </button>
</div>
*/
