import React from 'react';
import ControlPanel from './pages/controlPanel_page/ControlPanel';

const App = () => {
  // useEffect(() => {
  //   initDB().then(db => {
  //       console.log('Database initialized', db);
  //   }).catch(error => {
  //       console.error('Failed to initialize database', error);
  //   });
  // }, []);

  return (
    <div className='App'>
      <ControlPanel/>
    </div>
  );
};

export default App;
