import React from 'react';

const Visualization = ({ }) => {
    return (
        <div>
            <h3>Visualization Content</h3>
            <video id="god_feil_visu" src={''} width="50%" muted = "muted">
                Your browser does not support the video tag.
            </video>
            <h3>Avatar</h3>
            <video id="god_feil_avatar" src={''} width="50%" muted = "muted">
                Your browser does not support the video tag.
            </video>
        </div>
    );
};

export default Visualization;