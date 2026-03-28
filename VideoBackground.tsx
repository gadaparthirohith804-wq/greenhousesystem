import React from 'react';
import { motion } from 'framer-motion';

const VideoBackground: React.FC = () => {
  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      zIndex: 0,
      overflow: 'hidden'
    }}>
      {/* Video Element */}
      <video
        autoPlay
        loop
        muted
        playsInline
        style={{
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
      >
        <source src="https://assets.mixkit.co/videos/preview/mixkit-bright-green-grass-in-the-wind-4105-large.mp4" type="video/mp4" />
      </video>

      {/* Dark Overlay for readability */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to bottom, rgba(0,0,0,0.5), rgba(10,15,10,0.8))',
        zIndex: 1
      }} />

      {/* Subtle Motion Gradient */}
      <motion.div
        animate={{
          opacity: [0.1, 0.3, 0.1],
          scale: [1, 1.1, 1]
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at center, rgba(76, 175, 80, 0.1) 0%, transparent 70%)',
          zIndex: 2
        }}
      />
    </div>
  );
};

export default VideoBackground;
