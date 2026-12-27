import React from 'react';
import { motion } from 'framer-motion';

interface AnimatedWeatherSceneProps {
  scene: 'freezing' | 'cool' | 'sunny' | 'hot' | 'rainy';
  size?: 'sm' | 'md' | 'lg';
}

export const AnimatedWeatherScene: React.FC<AnimatedWeatherSceneProps> = ({
  scene,
  size = 'md',
}) => {
  const dim = size === 'sm' ? 'w-14 h-14' : size === 'lg' ? 'w-28 h-28' : 'w-20 h-20';

  return (
    <div className={`relative flex items-center justify-center shrink-0 ${dim}`}>
      {scene === 'sunny' || scene === 'hot' ? (
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <g
            className="animate-sun-spin"
            style={{
              transformOrigin: '50px 50px',
              transformBox: 'view-box',
              animationDuration: scene === 'hot' ? '12s' : '20s',
            }}
          >
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="50"
                y1="10"
                x2="50"
                y2={scene === 'hot' ? '22' : '19'}
                stroke={scene === 'hot' ? '#C94B20' : '#D9822B'}
                strokeWidth="3.5"
                strokeLinecap="round"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
          </g>
          <motion.g
            style={{ transformOrigin: '50px 50px', transformBox: 'view-box' }}
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle
              cx="50"
              cy="50"
              r="21"
              fill={scene === 'hot' ? '#E26230' : '#F2A93B'}
            />
          </motion.g>
          <circle cx="44" cy="43" r="6" fill="rgba(255,255,255,0.35)" />
        </svg>
      ) : scene === 'rainy' ? (
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          {/* Drifting storm cloud */}
          <g className="animate-cloud-drift">
            <path
              d="M24 54 H75 C83 54 88 48 88 41 C88 34 82 29 75 29 C73 19 64 13 53 13 C42 13 33 20 31 30 C23 31 16 37 16 44 C16 50 19 54 24 54 Z"
              fill="#3A5F6F"
            />
            <path
              d="M31 46 H70 C75 46 79 42 79 37 C79 33 75 29 70 29 C68 23 62 18 54 18 C46 18 40 23 38 30"
              fill="#588294"
              opacity="0.55"
            />
          </g>
          {/* Animated slanted raindrops */}
          {[
            { x: 30, delay: '0s' },
            { x: 45, delay: '0.35s' },
            { x: 60, delay: '0.7s' },
            { x: 74, delay: '0.2s' },
            { x: 38, delay: '0.9s' },
            { x: 53, delay: '0.55s' },
          ].map((drop, i) => (
            <line
              key={i}
              x1={drop.x}
              y1="58"
              x2={drop.x - 4}
              y2="70"
              stroke="#4B8CA6"
              strokeWidth="3"
              strokeLinecap="round"
              className="animate-rain-drop"
              style={{ animationDelay: drop.delay }}
            />
          ))}
        </svg>
      ) : scene === 'freezing' ? (
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <g className="animate-cloud-drift">
            <path
              d="M24 52 H74 C81 52 86 47 86 40 C86 33 80 28 74 28 C72 19 63 13 53 13 C42 13 33 20 31 30 C23 31 17 36 17 43 C17 48 20 52 24 52 Z"
              fill="#7A9BB0"
            />
          </g>
          {/* Floating snowflakes */}
          {[32, 52, 70].map((cx, idx) => (
            <motion.g
              key={cx}
              animate={{ y: [0, 22], opacity: [0, 1, 0], rotate: [0, 90] }}
              transition={{
                duration: 2.4,
                delay: idx * 0.65,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{ transformOrigin: `${cx}px 62px`, transformBox: 'view-box' }}
            >
              <circle cx={cx} cy="62" r="3.4" fill="#3D7194" />
              <circle cx={cx} cy="62" r="1.4" fill="#FFFFFF" />
            </motion.g>
          ))}
        </svg>
      ) : (
        /* Cool / Breezy */
        <svg viewBox="0 0 100 100" className="w-full h-full overflow-visible">
          <motion.g
            style={{ transformOrigin: '64px 34px', transformBox: 'view-box' }}
            animate={{ scale: [1, 1.08, 1] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <circle cx="64" cy="34" r="15" fill="#E8A94B" />
          </motion.g>
          <g className="animate-cloud-drift">
            <path
              d="M22 62 H70 C77 62 82 57 82 51 C82 45 77 40 70 40 C68 32 60 26 51 26 C41 26 33 32 31 41 C24 42 18 47 18 53 C18 58 20 62 22 62 Z"
              fill="#FAD8E5"
              stroke="#C94F80"
              strokeOpacity="0.22"
              strokeWidth="1.5"
            />
          </g>
          <motion.g
            animate={{ opacity: [0.35, 0.9, 0.35], x: [-4, 5, -4] }}
            transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <path
              d="M24 74 Q42 68 58 74 T84 72"
              stroke="#C94F80"
              strokeOpacity="0.48"
              strokeWidth="2.5"
              strokeLinecap="round"
              fill="none"
            />
          </motion.g>
        </svg>
      )}
    </div>
  );
};
