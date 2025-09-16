import { useEffect, useRef, useState } from 'react';
import { loadOpenCV } from '../utils/loadOpenCV';

const Webcam = ({ setHandPos }) => {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [cvLoaded, setCvLoaded] = useState(false);

  useEffect(() => {
    loadOpenCV()
      .then((cv) => {
        setCvLoaded(true);
        const video = videoRef.current;
        if (video) {
          navigator.mediaDevices
            .getUserMedia({ video: true })
            .then((stream) => {
              video.srcObject = stream;
            });
        }
      })
      .catch((err) => {
        console.error('Error loading OpenCV:', err);
      });
  }, []);

  useEffect(() => {
    if (cvLoaded && videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      const cv = window.cv;

      const processFrame = () => {
        if (video.readyState === video.HAVE_ENOUGH_DATA) {
          // Draw video to canvas
          ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);

          // Get the image data from the canvas
          const src = cv.imread(canvas);
          const dst = new cv.Mat();
          const gray = new cv.Mat();
          cv.cvtColor(src, gray, cv.COLOR_RGBA2GRAY);

          // Threshold the image (make it binary for easier contour detection)
          cv.threshold(gray, gray, 100, 255, cv.THRESH_BINARY);

          // Find contours
          cv.findContours(gray, dst, cv.RETR_EXTERNAL, cv.CHAIN_APPROX_SIMPLE);

          // Process hand position and gestures
          const contours = dst;
          if (contours.size() > 0) {
            const hand = contours.get(0);

            // Calculate convex hull and defects
            const hull = new cv.Mat();
            cv.convexHull(hand, hull, false, true); // Calculate convex hull of the hand contour

            const defects = new cv.Mat();
            cv.convexityDefects(hand, hull, defects); // Get convexity defects

            const gesture = detectGestures(hand, hull, defects, cv);

            // Example: Update the gesture
            console.log('Detected Gesture:', gesture);

            // Update hand position (set the hand's centroid or bounding box center)
            const handCenter = getHandCenter(hand);
            setHandPos({ x: handCenter.x, y: handCenter.y });

            hull.delete();
            defects.delete();
          }

          src.delete();
          dst.delete();
          gray.delete();
        }

        // Keep calling processFrame
        requestAnimationFrame(processFrame);
      };

      processFrame(); // Start processing frames
    }
  }, [cvLoaded, setHandPos]);

  return (
    <div className="relative">
      <video ref={videoRef} autoPlay className="hidden" />
      <canvas ref={canvasRef} className="w-full h-full" />
    </div>
  );
};

export default Webcam;

// Helper functions for gesture detection

const detectGestures = (handContour, hull, defects, cv) => {
  const fingerCount = countFingers(defects); // Count fingers based on convexity defects
  const boundingBox = cv.boundingRect(handContour);

  // Gesture Detection Logic
  if (fingerCount >= 4) {
    return 'openHand'; // Hand is open, more than 3 fingers extended
  } else if (fingerCount === 1) {
    return 'pointingUp'; // Only index finger is extended
  } else if (fingerCount === 0) {
    return 'fist'; // No fingers extended, fist
  } else if (boundingBox.width < 50) {
    return 'closed'; // If the bounding box is small, it's likely a fist
  }
  return 'unknown'; // Default unknown gesture
};

// Helper function to count the number of fingers based on convexity defects
const countFingers = (defects) => {
  let fingerCount = 0;

  if (defects.rows > 0) {
    for (let i = 0; i < defects.rows; i++) {
      const defect = defects.row(i);
      const start = defect.col(0); // Starting point of the defect
      const end = defect.col(1); // End point of the defect

      const startPoint = new cv.Point(start.data32S[0], start.data32S[1]);
      const endPoint = new cv.Point(end.data32S[0], end.data32S[1]);

      // If the defect is significant enough, it indicates a finger
      if (Math.abs(startPoint.x - endPoint.x) > 30) {
        fingerCount++;
      }
    }
  }
  return fingerCount;
};

// Helper function to get the center of the hand
const getHandCenter = (contour) => {
  const moments = cv.moments(contour);
  const centerX = moments.m10 / moments.m00;
  const centerY = moments.m01 / moments.m00;
  return { x: centerX, y: centerY };
};
