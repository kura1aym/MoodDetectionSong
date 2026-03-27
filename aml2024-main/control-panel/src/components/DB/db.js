function initDB() {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('MusicCache', 1);
        request.onupgradeneeded = (event) => {
            const db = event.target.result;
            const objectStore = db.createObjectStore('songs', { keyPath: 'id' });

            objectStore.createIndex('songData', 'songData', { unique: false });
            objectStore.createIndex('videoData', 'videoData', { unique: false });
            objectStore.createIndex('avatarData', 'avatarData', { unique: false });
        };

        request.onsuccess = (event) => {
            resolve(event.target.result);
        };

        request.onerror = (event) => {
            reject(event.target.error);
        };
    });
}

async function isInCache(songName) {
    const db = await initDB();
    const transaction = db.transaction(['songs'], 'readwrite');
    const store = transaction.objectStore('songs');
    
    const keyRequest = await store.getKey(songName);

    keyRequest.onsuccess = function () {
        if (keyRequest.result !== undefined) {
            // console.log(`Key "${songName}" exists.`); // DEBUG
            return true;
        } else {
            // console.log(`Key "${songName}" does not exist.`); // DEBUG
            return false;
        }
    };

    keyRequest.onerror = function () {
        console.error('Error checking the key:', keyRequest.error);
    };
}

// Save song as binary from Redis in cache
export async function cacheSongFromRedis(songName) {
    return;
    
    try {
        // Check if the song already exists in the db
        const inCache = await isInCache(songName)     

        if (inCache) {
            console.log(`Song "${songName}" is already in the cache.`);
            return;
        } else {
            console.log(`No Song "${songName}" in the cache.`);
        }

        // Get song from Redis
        const response_song = await fetch(`http://localhost:5000/getSong?songName=${songName}`);
        if (!response_song.ok) {
            throw new Error('Network response for song was not ok');
        }
        const jsonResponse_song = await response_song.json();
        const songData = jsonResponse_song.song; // songData - correct base64
        //console.log("songdata: ", songData); // DEBUG: https://base64.guru/converter/decode/audio

        // Get video from Redis
        const response_video = await fetch(`http://localhost:5000/video?songName=${songName}`);
        if (!response_video.ok) {
            throw new Error('Network response for video was not ok');
        }
        const jsonResponse_video = await response_video.json();
        const videoData = jsonResponse_video.video;

        // Get avatar from Redis
        const response_avatar = await fetch(`http://localhost:5000/avatar?songName=${songName}`);
        if (!response_avatar.ok) {
            throw new Error('Network response for avatar was not ok');
        }
        const jsonResponse_avatar = await response_avatar.json();
        const avatarData = jsonResponse_avatar.avatar;

        if (songData === undefined || videoData === undefined || avatarData === undefined) {
            console.log('Song, video or avatar data is undefined');
        }

        const songRecord = {
            id: songName,
            songData: songData,
            videoData: videoData,
            avatarData: avatarData,
        };

        console.log("song record: ", songRecord);

        const db = await initDB();
        const transaction = db.transaction(['songs'], 'readwrite');
        const store = transaction.objectStore('songs');

        store.put(songRecord);

        transaction.oncomplete = () => {
            console.log('Successfully db action');
        };
        transaction.onerror = (event) => {
            console.error('Error caching the song:', event.target.error);
        };
    } catch (error) {
        console.error('Error fetching the MP3 file:', error);
    }
}

export async function getCachedSong(songName) {
    // const db = await initDB();
    // const transaction = db.transaction(['songs'], 'readonly');
    // const store = transaction.objectStore('songs');
    // const request = store.get(songName);

    // Get song from Redis
    const response_song = await fetch(`http://localhost:5000/getSong?songName=${songName}`);
    if (!response_song.ok) {
        throw new Error('Network response for song was not ok');
    }
    const jsonResponse_song = await response_song.json();
    const songData = jsonResponse_song.song; // songData - correct base64
    //console.log("songdata: ", songData); // DEBUG: https://base64.guru/converter/decode/audio

    // Get video from Redis
    const response_video = await fetch(`http://localhost:5000/video?songName=${songName}`);
    if (!response_video.ok) {
        throw new Error('Network response for video was not ok');
    }
    const jsonResponse_video = await response_video.json();
    const videoData = jsonResponse_video.video;

    // Get avatar from Redis
    const response_avatar = await fetch(`http://localhost:5000/avatar?songName=${songName}`);
    if (!response_avatar.ok) {
        throw new Error('Network response for avatar was not ok');
    }
    const jsonResponse_avatar = await response_avatar.json();
    const avatarData = jsonResponse_avatar.avatar;

    if (songData === undefined || videoData === undefined || avatarData === undefined) {
        console.log('Song, video or avatar data is undefined');
    }

    const songRecord = {
        songData: songData,
        videoData: videoData,
        avatarData: avatarData,
    };

    return songRecord;
}