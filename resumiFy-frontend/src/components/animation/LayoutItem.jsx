import { forwardRef } from 'react';
import { motion, useIsPresent } from 'motion/react';
import { surfaceMotion } from './transitions';

const LayoutItem = forwardRef(function LayoutItem({ as = 'div', className = '', children, ...props }, ref) {
  const present = useIsPresent();
  const Tag = motion[as];
  return <Tag ref={ref} layout="position" {...surfaceMotion} {...props}
    className={className + ' motion-surface'} inert={!present} aria-hidden={!present || props['aria-hidden']}>
    {children}
  </Tag>;
});

export default LayoutItem;
