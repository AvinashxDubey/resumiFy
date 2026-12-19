export const layoutSpring = { type: 'spring', stiffness: 420, damping: 38, mass: 0.8 };
export const easeOut = [0.22, 1, 0.36, 1];
export const surfaceTransition = {
  layout: layoutSpring,
  default: { duration: 0.2, ease: easeOut },
  opacity: { duration: 0.15 },
};
export const surfaceMotion = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -6 },
  transition: surfaceTransition,
};
