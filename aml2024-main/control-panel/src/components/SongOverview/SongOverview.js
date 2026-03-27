import React, { useEffect, useState } from 'react';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import './SongOverview.css';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const SongOverview = ({ song, onClose, addToWaitingList }) => {
    const [moodData, setMoodData] = useState(null);
    const [instrumentData, setInstrumentData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const [txtColor, setTxtColor] = useState(null);
    const [imageColor, setImageColor] = useState(null);

    const instruments = ['Accordion', 'Banjo', 'Bass', 'Cello', 'Clarinet', 'Cymbals', 'Drums', 'Flute', 'Guitar', 'Mallet percussion', 'Mandolin', 'Organ', 'Piano', 'Saxophone', 'Synthesizer', 'Trombone', 'Trumpet', 'Ukulele', 'Violin', 'Voice'];

    useEffect(() => {
        if (!song || !song.name) {
            console.warn('Song or song.name is undefined');
            return;
        }

        const fetchMoods = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`http://localhost:5000/song_statistics?song_id=${encodeURIComponent(song.name)}`);
                if (response.ok) {
                    const data = await response.json();
                    
                    setTxtColor(data.c_txt);
                    setImageColor(data.c_img);

                    const moodCounts = data.mood_counts || {};
                    if (moodCounts && Object.keys(moodCounts).length > 0) {
                        setMoodData({
                            labels: Object.keys(moodCounts),
                            datasets: [
                                {
                                    label: 'Mood Counts',
                                    data: Object.values(moodCounts),
                                    backgroundColor: [
                                        'rgba(255, 99, 132, 0.5)',
                                        'rgba(54, 162, 235, 0.5)',
                                        'rgba(255, 206, 86, 0.5)',
                                        'rgba(75, 192, 192, 0.5)',
                                        'rgba(153, 102, 255, 0.5)',
                                        'rgba(255, 159, 64, 0.5)',
                                    ],
                                    borderColor: [
                                        'rgba(255, 99, 132, 1)',
                                        'rgba(54, 162, 235, 1)',
                                        'rgba(255, 206, 86, 1)',
                                        'rgba(75, 192, 192, 1)',
                                        'rgba(153, 102, 255, 1)',
                                        'rgba(255, 159, 64, 1)',
                                    ],
                                    borderWidth: 1,
                                },
                            ],
                        });
                    } else {
                        console.warn('Mood data is empty');
                        setMoodData(null);
                    }

                    // Processing instrument data
                    const instrumentPercentages = data.instrument_percentages || [];
                    if (instrumentPercentages.length > 0) {
                        setInstrumentData({
                            labels: instruments,
                            datasets: [
                                {
                                    label: 'Instrument Usage (%)',
                                    data: instrumentPercentages,
                                    backgroundColor: instruments.map(() => 'rgba(75, 192, 192, 0.5)'),
                                    borderColor: instruments.map(() => 'rgba(75, 192, 192, 1)'),
                                    borderWidth: 1,
                                },
                            ],
                        });
                    } else {
                        console.warn('Instrument data is empty');
                        setInstrumentData(null);
                    }

                } else {
                    const errorResponse = await response.json();
                    console.error('API Error:', errorResponse);
                    setError(errorResponse.error || 'No statistics available for this song');
                    setMoodData(null);
                    setInstrumentData(null);
                }
            } catch (err) {
                console.error('Fetch error:', err);
                setError('An error occurred while fetching song moods');
                setMoodData(null);
                setInstrumentData(null);
            } finally {
                setLoading(false);
            }
        };

        fetchMoods();
    }, [song]);

    if (!song) return null;

    return (
        <div className="song-overview-overlay">
            <div className="song-overview">
                <button onClick={onClose} className="close-button">x</button>

                <div className="content">
                    <div className="song-details">
                        <h3>{song.name || 'No Name'}</h3>
                        <p><strong>Status:</strong> {song.isReady ? 'Processed' : 'Not Processed'}</p>

                        <div className="mood-container">
                            <h4>Music Mood</h4>
                            {loading && <p>Loading mood data...</p>}
                            {error && <p style={{ color: 'black' }}>{error}</p>}
                            {!loading && !error && moodData && (
                                <div className="chart-container">
                                    <Bar
                                        data={moodData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: { position: 'top' },
                                            },
                                        }}
                                    />
                                </div>
                            )}
                            {!loading && !error && !moodData && <p>No mood data available for this song.</p>}
                        </div>

                        <div className="instrument-container">
                            <h4>Instrument Usage</h4>
                            {loading && <p>Loading instrument data...</p>}
                            {error && <p style={{ color: 'black' }}>{error}</p>}
                            {!loading && !error && instrumentData && (
                                <div className="chart-container">
                                    <Bar
                                        data={instrumentData}
                                        options={{
                                            responsive: true,
                                            maintainAspectRatio: false,
                                            plugins: {
                                                legend: { position: 'top' },
                                            },
                                        }}
                                    />
                                </div>
                            )}
                            {!loading && !error && !instrumentData && <p>No instrument data available for this song.</p>}
                        </div>

                        <div className="color-container">
                            <h4>Color Extraction</h4>
                            {loading && <p>Loading color data...</p>}
                            {error && <p style={{ color: 'black' }}>{error}</p>}
                            {!loading && !error && txtColor && imageColor && (
                                <div>
                                    <div>
                                        <h4 style={{ textAlign: 'left', marginLeft: '20px' }}>Text Color</h4>
                                        {txtColor.length === 3 && (
                                            <div style={{ display: 'flex', justifyContent: 'center'}}>
                                                <div style={{ width: '50px', height: '50px', backgroundColor: `rgb(${txtColor[0]}, ${txtColor[1]}, ${txtColor[2]})` }}></div>
                                            </div>
                                        )}
                                    </div>
                                    <div>
                                        <h4 style={{ textAlign: 'left', marginLeft: '20px' }}>Image Color</h4>
                                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                                            {imageColor.map((color, index) => (
                                                <div key={index} style={{ width: '50px', height: '50px', backgroundColor: `rgb(${color[0]}, ${color[1]}, ${color[2]})`, marginRight: '5px' }}></div>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}
                            {!loading && !error && !txtColor && !imageColor && <p>No color data available for this song. <br/> <i>Hint: Change the visualization through the visualization configurator to see here the extracted colors</i></p>}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default SongOverview;


/*
<button
    className="play-button"
    onClick={(e) => {
        e.stopPropagation();
        addToWaitingList(song);
        console.log(`Adding ${song.name} to waiting list`);
    }}
>
    Add
</button>
*/

/*
const SongOverview = ({ song, onClose, addToWaitingList }) => {
    if (!song) return null;

    // TODO: Implement Song Overview endpoints -> then delete hardcoded emotionData
    const emotionData = {
        labels: ['Happy', 'Sad', 'Angry', 'Calm', 'Excited'],
        datasets: [
            {
                label: 'Statistics',
                data: song.emotions || [0, 0, 0, 0, 0], 
                backgroundColor: [
                    'rgba(255, 99, 132, 0.2)',
                    'rgba(54, 162, 235, 0.2)',
                    'rgba(255, 206, 86, 0.2)',
                    'rgba(75, 192, 192, 0.2)',
                    'rgba(153, 102, 255, 0.2)',
                ],
                borderColor: [
                    'rgba(255, 99, 132, 1)',
                    'rgba(54, 162, 235, 1)',
                    'rgba(255, 206, 86, 1)',
                    'rgba(75, 192, 192, 1)',
                    'rgba(153, 102, 255, 1)',
                ],
                borderWidth: 1,
            },
        ],
    };

    return (
        <div className="song-overview-overlay">
            <div className="song-overview">
                <button onClick={onClose} className="close-button">x</button>

                <div className="content">

                    <div className="song-details">
                        <h3>{song.name || 'No Name'}</h3>
                        <p><strong>Status:</strong> {song.processed ? 'Processed' : 'Not Processed'}</p>

                        <div className="music-mood-container">
                            <h4>Music Mood</h4>
                            <p> Loading... </p>
                        </div>

                        <div className="statistics-container">
                            <h4>Statistics</h4>
                            <div className="chart-container">
                                <Bar data={emotionData} options={{ responsive: true, maintainAspectRatio: false }} />
                            </div>
                        </div>

                        <button
                            className="play-button"
                            onClick={(e) => {
                                e.stopPropagation();
                                addToWaitingList(song); 
                                console.log(`Adding ${song.text} to waiting list`);
                            }}
                        >
                            Add
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
*/