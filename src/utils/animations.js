// utils/animations.js
export const fadeIn = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -20 },
  transition: { duration: 0.3 }
};

export const slideIn = {
  initial: { x: -100, opacity: 0 },
  animate: { x: 0, opacity: 1 },
  exit: { x: 100, opacity: 0 },
  transition: { duration: 0.4 }
};

export const scaleUp = {
  initial: { scale: 0.8, opacity: 0 },
  animate: { scale: 1, opacity: 1 },
  exit: { scale: 0.8, opacity: 0 },
  transition: { duration: 0.3 }
};

export const getParticleColor = (temperature) => {
  // Convert temperature to color gradient
  const colors = [
    '#3b82f6', // Cool blue
    '#60a5fa', // Light blue
    '#8b5cf6', // Purple
    '#ec4899', // Pink
    '#f97316', // Orange
    '#ef4444', // Red
  ];
  
  const index = Math.min(Math.floor(temperature / 20), colors.length - 1);
  return colors[index];
};