import React from 'react';
import styles from './WaitingList.module.css';

const WaitingList = ({ waitingList, setWaitingList, onEditSong }) => { 
    const onRemoveFromWaitingList = async (index) => {
        try {
            const response = await fetch('http://localhost:5000/removeFromWaitingList', {
                method: 'DELETE',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ index: index }), // Use the correct key for the API
            });
            if (response.ok) {
                setWaitingList(prevList => prevList.filter((_, i) => i !== index));
            } else {
                console.error('Failed to remove song from waiting list.');
                const errorMessage = await response.json();
                alert(`Error: ${errorMessage.message || 'Failed to remove song'}`);
            }
        } catch (error) {
            console.error('Error removing song:', error);
            alert('An error occurred while removing the song.');
        }
    };


    // DEBUG
    console.log("Waitinglist", waitingList)

    return (
        <div className={styles.waitingListContainer}>
            <h2>Waiting List</h2>
            {waitingList.length === 0 ? (
                <p className={styles.emptyListMessage}>Empty</p>
            ) : (
                waitingList.map((song, index) => (
                    <div key={index} className={styles.songItem}>
                        <div className={styles.songDetails}>
                            <div className={styles.songText}>
                                <span className={styles.songName}>{song.name}</span>
                            </div>
                        </div>
                        <div className={styles.songActions}>
                            <button 
                                className={styles.pencilButton} 
                                onClick={() => onEditSong(song)}
                            >
                                <img 
                                    src="https://cdn-icons-png.flaticon.com/128/1251/1251766.png" 
                                    alt="Edit Song" 
                                    className={styles.pencilImage} 
                                />
                            </button>
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default WaitingList;

/*
<button
    className={styles.actionButton}
    title="Remove"
    onClick={() => onRemoveFromWaitingList(index)}
>
    ✖
</button>
*/