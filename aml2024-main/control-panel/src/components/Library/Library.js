import React, { useState, useEffect } from 'react';
import './Library.css';
import SongOverview from '../SongOverview/SongOverview';
import { FaPlus } from 'react-icons/fa';
import { cacheSongFromRedis } from '../DB/db.js';

const Library = ({ setWaitingList, onEditSong }) => {
    const [songs, setSongs] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedSong, setSelectedSong] = useState(null);

    const fetchSongs = async () => {
        try {
            const response = await fetch('http://localhost:5000/allSongs'); 
            const data = await response.json();
            setSongs(data);
        } catch (error) {
            console.error('Error fetching songs:', error);
        }
    };

    useEffect(() => {
        fetchSongs();

        const intervalId = setInterval(fetchSongs, 18000);
        return () => clearInterval(intervalId);
    }, []);

    const addToWaitingList = async (song) => {
        try {
            const response = await fetch('http://localhost:5000/addToWaitingList', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ songName: song.name }),
            });
            if (response.ok) {
                // console.log(`${song.name} added to the waiting list.`); // DEBUG
                setWaitingList(prevList => [...prevList, song]); // Update UI state
                await cacheSongFromRedis(song.name);
            } else {
                alert('Error adding song to the waiting list.');
            }
        } catch (error) {
            alert('An error occurred while adding the song.');
        }
    };

    const openSongOverview = (song) => {
        setSelectedSong(song);
    };

    const closeSongOverview = () => {
        setSelectedSong(null);
    };

    const filteredSongs = songs.filter((song) =>
        song.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="library">
            <h2>Library</h2>
            <input
                type="text"
                placeholder="Search for a song..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="library-search-bar"
            />
            <div className="song-list-container">
                <ul>
                    {filteredSongs.length > 0 ? (
                        filteredSongs.map((song, index) => (
                            <li
                                key={index}
                                className="song-item"
                                onClick={() => openSongOverview(song)}
                            >
                                <span>{song.name}</span>
                                <div className="song-actions">
                                    <div 
                                        className={`status-indicator ${song.isReady ? 'processed' : 'unprocessed'}`}
                                        title={song.isReady ? 'Processed' : 'Unprocessed'}
                                    ></div>
                                    <button 
                                        className={"pencilButton"} 
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            onEditSong(song);
                                        }}
                                    >
                                        <img 
                                            src="https://cdn-icons-png.flaticon.com/128/1251/1251766.png" 
                                            alt="Edit Song" 
                                            className={"pencilImage"} 
                                        />
                                    </button>
                                    {song.isReady && (
                                        <FaPlus
                                            className="song-action-button"
                                            title="Add to Waiting List"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                addToWaitingList(song); 
                                            }}
                                        />
                                    )}
                                </div>
                            </li>
                        ))
                    ) : (
                        <li className="song-item">Loading...</li>
                    )}
                </ul>
            </div>
                    
            {selectedSong && (
                <SongOverview song={selectedSong} onClose={closeSongOverview} addToWaitingList={addToWaitingList} />
            )}
            <button onClick={fetchSongs} className="sync-button">Sync</button>
        </div>
    );
};

export default Library;