// src/utils/loadOpencv.ts

export const loadOpenCV = () => {
  return new Promise((resolve, reject) => {
    if (window.cv) {
      resolve(window.cv); // OpenCV is already loaded
    } else {
      window.cvLoaded = () => resolve(window.cv); // Custom callback when OpenCV is loaded
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/opencv.js';
      script.async = true;
      script.onload = () => {
        if (window.cv) {
          resolve(window.cv); // Resolve once OpenCV is loaded
        }
      };
      script.onerror = () => reject('Failed to load OpenCV.js');
      document.body.appendChild(script);
    }
  });
};
