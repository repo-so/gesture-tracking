// src/components/MovingObject.js

const MovingObject = ({ position }) => {
  return (
    <div
      className="absolute bg-red-500 rounded-lg"
      style={{
        width: '50px',
        height: '50px',
        left: `${position.x}px`,
        top: `${position.y}px`,
        transition: 'left 0.1s, top 0.1s',
      }}
    />
  );
};

export default MovingObject;
