import React, { useState, useCallback } from 'react';
import classes from "../../css/controlPage_css/controllPage.module.css";
import AudioControl from '../../components/AudioControl/AudioControl';
import Library from '../../components/Library/Library';
import "../../components/SongOverview/SongOverview.css";
import VisualizationConfigurator from '../../components/VisualizationConfigurator/VisualizationConfigurator';
import WaitingList from '../../components/WaitingList/WaitingList';
import UploadSong from '../../components/UploadSong/UploadSong';
import Visualization from '../../components/Visualization/Visualization';
import axios from 'axios';

const ControlPanel = () => {
    const [selectedSong, setSelectedSong] = useState(null);
    const [waitingList, setWaitingList] = useState([]); 
    const [isConfiguratorOpen, setIsConfiguratorOpen] = useState(false);
    const [musicIndex, setMusicIndex] = useState(0);
    const [videoBase64, setVideoBase64] = useState(''); // state to store the base64 video string

    const onRemoveFromWaitingList = (index) => {
        setWaitingList(prevList => {
            const newList = prevList.filter((_, i) => i !== index);
            if (musicIndex > 0) {
                setMusicIndex(musicIndex - 1);
            }
            return newList;
        });        
    };

    const deleteSongsByName = (songName) => {
        let deleteCount = 0;
        setWaitingList(prevList => {
            const newList = prevList.filter(song => {
                if (song.name !== songName) {
                    return true;
                } else {
                    deleteCount++;
                    return false;
                }
            });
            
            if (musicIndex >= deleteCount) {
                setMusicIndex(musicIndex - deleteCount);
            }
            
            return newList;
        });
        console.log(`${deleteCount} songs deleted`);
        handleCloseConfigurator();
    };

    const handleEditSong = (song) => {
        setSelectedSong(song);
        setIsConfiguratorOpen(true);
    };

    const handleCloseConfigurator = () => {
        setSelectedSong(null);
        setIsConfiguratorOpen(false);
    };
    

    return (
        <div className={classes.container}>
            <div className={classes.library}>
                <Library
                    setWaitingList={setWaitingList}
                    onEditSong={handleEditSong}
                />
            </div>
            
            <div className={classes.visualization}>
                <Visualization/>
            </div>

            <div className={classes.waitingList}>
                <WaitingList 
                    waitingList={waitingList} 
                    setWaitingList={setWaitingList}
                    onEditSong={handleEditSong}
                    onRemoveFromWaitingList={onRemoveFromWaitingList}
                />
            </div>
            <div className={classes.uploadSong}>
                <UploadSong/>
            </div>

            <div className={classes.control}>
                <AudioControl
                    waitingList={waitingList}
                    onRemoveFromWaitingList={onRemoveFromWaitingList}
                    musicIndex={musicIndex}
                    setMusicIndex={setMusicIndex}
                    videoBase64={videoBase64}
                />
            </div>
            {isConfiguratorOpen && (
                <div className={classes.popup}>
                    <VisualizationConfigurator 
                        song={selectedSong} 
                        onSave={deleteSongsByName} 
                        onClose={handleCloseConfigurator} 
                    />
                </div>
            )}
        </div>
    
    );
};

export default ControlPanel;