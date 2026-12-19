import { LayoutGroup, MotionConfig } from 'motion/react';
import { surfaceTransition } from './transitions';
import './motion.css';

export default function MotionProvider({ children }) {
  return <MotionConfig reducedMotion="user" transition={surfaceTransition}>
    <LayoutGroup>{children}</LayoutGroup>
  </MotionConfig>;
}
