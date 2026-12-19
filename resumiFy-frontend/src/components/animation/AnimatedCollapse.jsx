import { AnimatePresence } from 'motion/react';
import PresencePanel from './PresencePanel';

export default function AnimatedCollapse({ show, children, ...props }) {
  return <AnimatePresence initial={false}>
    {show && <PresencePanel key="content" collapse {...props}>{children}</PresencePanel>}
  </AnimatePresence>;
}
