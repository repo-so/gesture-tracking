// src/App.tsx

import { useState } from 'react';
import Webcam from './components/Webcam';
import MovingObject from './components/MovingObject';

const App = () => {
  const [handPos, setHandPos] = useState({ x: 0, y: 0 });

  return (
    <div className="relative w-screen h-screen">
      <Webcam setHandPos={setHandPos} />
      <MovingObject position={handPos} />
    </div>
  );
};

export default App;
