import { motion } from 'framer-motion'
import PropTypes from 'prop-types'

const pageVariants = {
  initial: { opacity: 0, y: 15, filter: 'blur(8px)' },
  animate: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] } },
  exit: { opacity: 0, y: -10, filter: 'blur(4px)', transition: { duration: 0.3, ease: 'easeInOut' } }
}

export default function PageWrapper({ children, className = '' }) {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className={`min-h-screen flex flex-col ${className}`}
    >
      {children}
    </motion.div>
  )
}

PageWrapper.propTypes = {
  children: PropTypes.node.isRequired,
  className: PropTypes.string
}
