import React, { useState, useRef } from 'react';
import axios from 'axios';
import './UploadSong.css';

const UploadSong = () => {
    const [song, setSong] = useState(null);
    const [message, setMessage] = useState('');
    const [messageType, setMessageType] = useState('');
    const [uploading, setUploading] = useState(false);
    const fileInputRef = useRef(null);

    const handleUpload = async () => {
        if (!song) {
            alert("Please select a file to upload.");
            return;
        }

        const formData = new FormData();
        
        // Add Key-Value-Pair
        formData.append("audio", song);

        try {
            setUploading(true);
            const response = await axios.post(
                "http://localhost:5000/song",
                formData,
                {
                headers: {
                    "Content-Type": "multipart/form-data",
                },
                }
            );
            setMessage('File uploaded successfully!');
            setMessageType('success');
            if (fileInputRef.current) {
                fileInputRef.current.value = '';
            }
        } catch (error) {
            setMessage("Error: " + error.response?.data?.message);
            setMessageType('error');
        } finally {
            setUploading(false);
            setTimeout(() => setMessage(''), 5000);

            // Set the song after the upload to null
            setSong(null);
        }
    };

    const renameFile = (file, newName) => {
        return new File([file], newName, {
          type: file.type,
          lastModified: file.lastModified,
        });
    };

    const sanitizeFileName = (fileName) => {
        // Extract the file extension
        const extension = fileName.split(".").pop();
        // Remove the extension from the file name
        const nameWithoutExtension = fileName.split(".").slice(0, -1).join("");
        // Replace any non-alphabetic characters with an empty string
        const sanitizedFileName = nameWithoutExtension.replace(/[^a-zA-Z]/g, "");

        // Empty string is changed to "default.mp3"
        if (sanitizedFileName.trim() === "") {
            return `default.${extension}`;
        }

        // Return the sanitized file name with the original extension
        return `${sanitizedFileName}.${extension}`;
    };

    const handleSongChange = (event) => {
        const file = event.target.files[0];
        if (file) {
            if (file.size > 50 * 1024 * 1024) {
                alert("The file is too large. Maximum size is 50 MB.");
                return;
            }
            if (!file.name.endsWith('.mp3')) {
                alert("Please select an MP3 file.");
                return;
            }
            const sanitizedFileName = sanitizeFileName(file.name);
            const renamedFile = renameFile(file, sanitizedFileName);
            setSong(renamedFile);
        }
    };
    
    return (
        <div className="uploadSong">
            <h2>Upload song</h2>
            <form>
            <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleSongChange}
                />
                <button
                    type="button"
                    onClick={handleUpload}
                    disabled={uploading}
                >
                    {uploading ? "Uploading..." : "Upload"}
                </button>
            </form>
            {message && (
                <p style={{ color: messageType === 'success' ? 'green' : 'red', backgroundColor: "white" , borderRadius: '5px', padding: '10px' }}>
                    {message}
                </p>
            )}
        </div>
    );
};

export default UploadSong;