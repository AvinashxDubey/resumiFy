import { motion as Motion, useIsPresent, useReducedMotion } from 'motion/react';
import { easeOut } from './transitions';

export default function PresencePanel({ collapse = false, children, className = '', ...props }) {
  const present = useIsPresent();
  const reduced = useReducedMotion();
  return <Motion.div
    {...props}
    className={className + ' motion-panel'}
    inert={!present}
    aria-hidden={!present || undefined}
    initial={{ opacity: 0, ...(collapse ? { height: 0 } : { y: 5 }) }}
    animate={{ opacity: 1, ...(collapse ? { height: 'auto' } : { y: 0 }) }}
    exit={{ opacity: 0, ...(collapse ? { height: 0 } : { y: 3 }) }}
    transition={reduced ? { duration: 0 } : { duration: 0.22, ease: easeOut, opacity: { duration: 0.14 } }}
    style={collapse ? { overflow: 'hidden' } : undefined}
  >{children}</Motion.div>;
}
