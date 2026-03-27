import React, { useRef, useState, useEffect, useCallback } from "react";
import './AudioControl.css';
import { getCachedSong } from "../DB/db.js";

function AudioControl({ waitingList, musicIndex, setMusicIndex, videoBase64 }) {
    const [currentMusicDetails, setCurrentMusicDetails] = useState(null);
    const [audioProgress, setAudioProgress] = useState(0);
    const [isAudioPlaying, setIsAudioPlaying] = useState(false);
    const [musicTotalLength, setMusicTotalLength] = useState('00:00');
    const [musicCurrentTime, setMusicCurrentTime] = useState('00:00');
    const [volume, setVolume] = useState(5);
    const [isInitialSong, setIsInitialSong] = useState(true);

    const currentAudio = useRef();
    const videoRef = useRef(null);
    const avatarRef = useRef(null);
    const [animationWindow, setAnimationWindow] = useState(null);

    const openAnimationWindow = (musicObject) => {
        console.log("openAnimationWindw -> musicObject:", musicObject)

        const godFeilElement_visu = document.getElementById('god_feil_visu');
        godFeilElement_visu.src = `data:video/mp4;base64,${musicObject?.videoSrc}`;
        videoRef.current = godFeilElement_visu;

        const godFeilElement_avatar = document.getElementById('god_feil_avatar');
        godFeilElement_avatar.src = `data:video/mp4;base64,${musicObject?.avatarSrc}`;
        avatarRef.current = godFeilElement_avatar;

        currentAudio.current.src = musicObject?.songSrc;
        
        console.log("Visu and Avatar first set!");
    };

    // function initialiseAvatarVisu(musicObject) {
    //     // Wenn avatarElement schon existiert, dann überschreibe nur die src
    //     if (avatarRef.current && videoRef.current) {
    //         console.log("initialiseAvatarVisu -> MusicObject:", musicObject);
            
    //         avatarRef.current.src = `data:video/mp4;base64,${musicObject?.avatarSrc}`;
    //         videoRef.current.src = `data:video/mp4;base64,${musicObject?.videoSrc}`;
    //         currentAudio.current.src = musicObject?.songSrc;
    //         console.log("Select new src");
    //         return;
    //     } else {
    //         console.log("Create new elements");
    //     }
    // }

    useEffect(() => {
        if (avatarRef.current) {
            if (isAudioPlaying) {
                if (avatarRef.current.src) {
                    avatarRef.current.play().catch(error => {
                        console.error("Error playing avatar:", error);
                    });
                } else {
                    console.error("No valid video source found for avatar.");
                }
            } else {
                avatarRef.current.pause();
            }
        }
        if (videoRef.current) {
            if (isAudioPlaying) {
                if (videoRef.current.src) {
                    videoRef.current.play().catch(error => {
                        console.error("Error playing visu:", error);
                    });
                } else {
                    console.error("No valid video source found for visu.");
                }
            } else {
                videoRef.current.pause();
            }
        }
    }, [isAudioPlaying]);

    // Set the initial volume when the component mounts or volume changes
    useEffect(() => {
        if (currentAudio.current) {
            currentAudio.current.volume = volume / 100;
        }
    }, [volume]);

    // useEffect() to get first song in waiting list in currentMusicDetails
    useEffect( () => {
        // if first element
        if (waitingList.length > 0 && currentMusicDetails === null) {
            console.log("Add music info to AudioControl if initial song");
            
            // Add music info to audio control otherwise it would be empty
            setCurrentMusicDetails(waitingList[0]);

            // Add mp3 to audio control
            async function WrapperUpdateCurrentMusicDetails() {
                await updateCurrentMusicDetails(0);
            }
            WrapperUpdateCurrentMusicDetails();
        }

        if (currentAudio.current) {
            const handleSongEnd = () => {
                handleNextSong();
            };
            currentAudio.current.addEventListener('ended', handleSongEnd);
            
            return () => {
                if (currentAudio.current) {
                    currentAudio.current.removeEventListener('ended', handleSongEnd);
                }
            };
        }
    }, [waitingList, musicIndex]); // , currentMusicDetails, musicIndex -------------

    function compareDates(seconds1, seconds2) {    
        if (seconds1 < seconds2) {
            return true;
        } else if (seconds1 > seconds2) {
            return false;
        } else {
            return false;
        }
    }

    const wait_for_scheduler = async (formattedTime) => {
        // Here wait till formattedTime is reached then continue
        if (formattedTime) {
            const date = new Date();
            date.setHours(date.getHours());
            date.setSeconds(date.getSeconds());
            let currentTime = date.toISOString().slice(0, 19).replace('T', ' ');

            // Extract minutes and seconds from the date string with format 2024-12-17 16:03:28
            let minutes1 = parseInt(currentTime.slice(14, 16));
            let seconds1 = parseInt(currentTime.slice(17, 19));
            let minutes2 = parseInt(formattedTime.slice(14, 16));
            let seconds2 = parseInt(formattedTime.slice(17, 19));

            // Calculate minutes in seconds and add them to the seconds
            seconds1 = minutes1 * 60 + seconds1;
            seconds2 = minutes2 * 60 + seconds2;
            
            console.log("Waiting started: (", seconds1," / ", seconds2, ")");
            while (compareDates(seconds1, seconds2)) {
                
                console.log("Wartet noch:", seconds1, " / ", seconds2);
                await new Promise(resolve => setTimeout(resolve, 1000)); // wait 1 seconds

                const newCurrentDate = new Date();
                newCurrentDate.setHours(newCurrentDate.getHours());
                newCurrentDate.setSeconds(newCurrentDate.getSeconds());
                currentTime = newCurrentDate.toISOString().slice(0, 19).replace('T', ' ');

                // Extract minutes and seconds from the date string with format 2024-12-17 16:03:28
                minutes1 = parseInt(currentTime.slice(14, 16));
                seconds1 = parseInt(currentTime.slice(17, 19));

                // Calculate minutes in seconds and add them to the seconds
                seconds1 = minutes1 * 60 + seconds1;
            }
            console.log("Waiting finished: (", currentTime," / ", formattedTime, ")");
            
        } else {
            console.error("Error formattedTime was null: ", formattedTime);
        }
    }

    const response_audio_control = async (songName, duration, currentTime, state, nextSongName = null, isSkipOrPreviews = false) => {
        let formattedTime = 0;
        let fakedFormattedTime;
        try {
            const date = new Date();
            date.setHours(date.getHours());
            date.setSeconds(date.getSeconds() + 5);
            formattedTime = date.toISOString().slice(0, 19).replace('T', ' ');
            
            fakedFormattedTime = formattedTime;

            // If is next song is skipped or previewed, add 5 seconds to the formattedTime
            // Because frontend needs roufhly 5 seconds to load the next visu and avatar
            if (isSkipOrPreviews) {
                const date = new Date(formattedTime);
                date.setHours(date.getHours());
                date.setSeconds(date.getSeconds() + 5);
                fakedFormattedTime = date.toISOString().slice(0, 19).replace('T', ' ');
            }

            const data = {
                song_name: nextSongName || songName,
                t: fakedFormattedTime,
                d: duration,
                c: currentTime,
                st: state,
                isPlaying: state === "Play"
            };

            console.log("Sending data to server:", data);

            const response = await fetch("http://localhost:5000/scheduler", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(data),
            });

            if (response.ok) {
                const responseData = await response.json();
                console.log("Server Response:", responseData);
            } else {
                console.error("Failed to send data to server. Status:", response.status);
            }

        } catch (error) {
            console.error("Error sending data to server:", error);
        }

        return formattedTime
    };

    const handleAudioPlay = useCallback( async () => {
        // Object currentMusicDetails isnt updated
        const songNameElement = document.getElementById('specificSongName');

        if (songNameElement == null) {
            console.log("Error: songNameElement was NULL!");
            return;
        }
        const realCurrentMusicDetailsName = songNameElement.textContent;
        if (realCurrentMusicDetailsName == "") {
            return;
        }     

        // Play or pause the audio
        if (currentAudio.current.paused) {
            const formattedTime = await response_audio_control(
                currentMusicDetails?.name,
                currentAudio.current.duration || 0,
                currentAudio.current.currentTime || 0,
                "Play",
                false
            );

            await wait_for_scheduler(formattedTime);

            currentAudio.current.play();
            setIsAudioPlaying(true); // with that I change useEffect() to play the avatar and visu ---
        
            document.dispatchEvent(new Event('startSong'));
        } else {
            await response_audio_control(
                currentMusicDetails?.name,
                currentAudio.current.duration || 0,
                currentAudio.current.currentTime || 0,
                "Pause",
                false
            );

            currentAudio.current.pause();
            setIsAudioPlaying(false); // with that I change useEffect() to play the avatar and visu ---
            
            document.dispatchEvent(new Event('pauseSong'));
        }
    });

    // Handle the volume change
    const handleVolumeChange = useCallback((e) => {
        const newVolume = e.target.value;
        setVolume(newVolume);
        if (currentAudio.current) {
            currentAudio.current.volume = newVolume / 100;
        }
    }, []);

    const handleNextSong = useCallback( async () => {
        
        // Do handleNextSong
        if ((musicIndex + 1) < waitingList.length) {
            console.log("handleNextSong second if --------- ((musicIndex + 1) < waitingList.length)-------- musicIndex:", musicIndex, "waitingslistlength: ", waitingList.length);
            const nextIndex = musicIndex + 1;
            console.log("handleNextSong -> nextIndex: ", nextIndex);

            const nextSong = waitingList[musicIndex+1];
            
            setMusicIndex(nextIndex);
            await updateCurrentMusicDetails(nextIndex);

            if (currentMusicDetails != null) {
                console.log("Name:", currentMusicDetails?.name);
                console.log("nextSong", nextSong.name);

                // const nextSong = waitingList[musicIndex+1];
                const formattedTime = await response_audio_control(
                    currentMusicDetails?.name,
                    currentAudio.current.duration || 0,
                    currentAudio.current.currentTime || 0,
                    "Play",
                    nextSong.name,
                    true
                );
                
                await wait_for_scheduler(formattedTime);
                playAvatarVisu();
            } else {
                console.error("handleNextSong -> currentMusicDetails was null: ", currentMusicDetails);
            }
        } else {
            console.error("handleNextSong -> There is no next Song // music_index:", musicIndex);
        }
    }, [musicIndex, waitingList]);

    const handlePreviousSong = useCallback( async () => {
        // Object currentMusicDetails isnt updated
        const songNameElement = document.getElementById('specificSongName');

        if (songNameElement == null) {
            console.log("Error: songNameElement was NULL!");
            return;
        }
        const realCurrentMusicDetailsName = songNameElement.textContent;

        // If current song that was deleted from the waiting list, is the previous song on the current index
        if (realCurrentMusicDetailsName != waitingList[musicIndex]?.name) {
            await updateCurrentMusicDetails(musicIndex);
            setMusicIndex(musicIndex);
        } else if ((musicIndex - 1) >= 0) {
            const prevIndex = musicIndex - 1;
            console.log("handleNextSong -> prevIndex: ", prevIndex)
            setMusicIndex(prevIndex);
            await updateCurrentMusicDetails(prevIndex);
        }
        const nextSong = waitingList[musicIndex-1];

        if (currentMusicDetails != null) {
            console.log("handlePreviousSong -> currentMusicDetails: ", currentMusicDetails);

            const formattedTime = await response_audio_control(
                currentMusicDetails?.name,
                currentAudio.current.duration || 0,
                currentAudio.current.currentTime || 0,
                "Play",
                nextSong.name,
                true
            );

            await wait_for_scheduler(formattedTime);
            playAvatarVisu();
        }
    }, [currentMusicDetails, musicIndex, waitingList]);

    // Update the current music details and play the new song
    const updateCurrentMusicDetails = useCallback(async (number) => {
        const songIndex = number
        const musicObject = waitingList[songIndex];
        
        console.log("updateCurrentMusicDetails -> songIndex: ", songIndex);

        var base64Data;
        if (musicObject != null) {
            console.log("UpdateCurrentMusicDetails -> Called getCachedSong");
            
            const songObject = await getCachedSong(musicObject?.name);
            console.log("From DB-Cache -> songObject: ", songObject);
            console.log("---------------------------------");

            musicObject.videoSrc = songObject.videoData;
            musicObject.avatarSrc = songObject.avatarData;

            base64Data = songObject.songData
        }
        // console.log(base64Data); // DEBUG: https://base64.guru/converter/decode/audio

        if (base64Data) {
            // Decode base64 to binary data
            const binaryString = atob(base64Data);
            const len = binaryString.length;
            const bytes = new Uint8Array(len);
            for (let i = 0; i < len; i++) {
                bytes[i] = binaryString.charCodeAt(i);
            } // bytes -> correct binary

            // Create a Blob from the binary data
            const blob = new Blob([bytes], { type: 'audio/mp3' });
            const url = URL.createObjectURL(blob);
            musicObject.songSrc = url;

            // initialiseAvatarVisu(musicObject);
            
            setCurrentMusicDetails({
                name: musicObject.name,
                songSrc: musicObject.songSrc,
                videoSrc: musicObject.videoSrc,
                avatarSrc: musicObject.avatarSrc
            });
        }

        if (isInitialSong) {
            setIsInitialSong(false);
            openAnimationWindow(musicObject); 
        } else {
            openAnimationWindow(musicObject);
        }
        
    });
    
    function playAvatarVisu() {
        if (currentAudio.current) {

            // Don't autoplay the first song
            if (!isInitialSong) {
                console.log("Not initial song");

                currentAudio.current.play();
                setIsAudioPlaying(true);

                avatarRef.current.play().catch(error => {
                    console.error("Error playing avatar:", error);
                });
                videoRef.current.play().catch(error => {
                    console.error("Error playing visu:", error);
                });
            } else {
                console.log("playAvatarVisu -> Initial song - no autoplaying");
            }
        }
    }

    function isNaNString(str) {
        if (str === "NaN:NaN") {
            return "00:00"
        }
        return str;
    }

    // Update the audio progress and time
    const handleAudioUpdate = useCallback(() => {        
        if (!currentAudio.current) {
            return;
        }

        const minutes = Math.floor(currentAudio.current.duration / 60);
        const seconds = Math.floor(currentAudio.current.duration % 60);
        const musicTotalLength0 = `${minutes < 10 ? `0${minutes}` : minutes}:${seconds < 10 ? `0${seconds}` : seconds}`;
        setMusicTotalLength(isNaNString(musicTotalLength0));

        const currentMin = Math.floor(currentAudio.current.currentTime / 60);
        const currentSec = Math.floor(currentAudio.current.currentTime % 60);
        const musicCurrentTime = `${currentMin < 10 ? `0${currentMin}` : currentMin}:${currentSec < 10 ? `0${currentSec}` : currentSec}`;
        setMusicCurrentTime(isNaNString(musicCurrentTime));

        const progress = parseInt(currentAudio.current.currentTime / currentAudio.current.duration * 100);
        setAudioProgress(isNaN(progress) ? 0 : progress);
    }, []);

    return (
        <div className="frame">
            <audio src={currentMusicDetails?.songSrc} type="audio/mp3" ref={currentAudio} onTimeUpdate={handleAudioUpdate}></audio>
            <div className="songCard">
                <div className="songInfo">
                    <div id="specificSongName" className="songName">{currentMusicDetails?.name}</div>
                </div>
            </div>
            <div className="audioControl">
                <div className="div">
                    <i className="fa-solid fa-backward-step iconInstanceNode" onClick={handlePreviousSong}></i>
                    <i className={`fa-solid ${isAudioPlaying ? 'fa-circle-pause' : 'fa-circle-play'} iconInstanceNode`} onClick={handleAudioPlay}></i>
                    <i className="fa-solid fa-forward-step iconInstanceNode" onClick={handleNextSong}></i>
                </div>
                <div className="progressBar">
                    <input type="range" value={audioProgress} max="100" className="musicProgressBar" disabled />
                    <div className="audioDuration">{musicCurrentTime} / {musicTotalLength}</div>
                </div>
            </div>
            <div className="volumeControl">
                <i className="icon-instance-node fa-solid fa-volume-low"></i>
                <input type="range" value={volume} onChange={handleVolumeChange} max="100" className="musicProgressBar" />
                <i className="icon-instance-node fa-solid fa-volume-high"></i>
            </div>
        </div>
    );
}

export default AudioControl;


// ------------------- Remove from waiting list - functionality -------------------
// // If current song that was deleted from the waiting list, is the next song on the current index
// if (realCurrentMusicDetailsName != waitingList[musicIndex]?.name) {
//     console.log("handleNextSong first if ---------- (realCurrentMusicDetailsName != waitingList[musicIndex]?.name) -------- realcurrentMusicDetailsname", realCurrentMusicDetailsName, "  musicIndex:", musicIndex);
//     updateCurrentMusicDetails(musicIndex);
// } else


// ------------------- Progress bar change - functionality -------------------
// Handle the progress bar change
// const handleMusicProgressBar = useCallback((e) => {
//     setAudioProgress(e.target.value);
//     if (currentAudio.current) {
//         currentAudio.current.currentTime = e.target.value * currentAudio.current.duration / 100;
//     }
// }, []);