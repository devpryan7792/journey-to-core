import React, { useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useScroll } from '../../context/ScrollContext';

// Extracted from HUD.jsx precisely to modularize the Story Bible's 'Gold Standard' Chapter Cards
export function ChapterCard() {
  const { currentCheckpoint, setIsLocked } = useScroll();
  const cardRef = useRef(null);
  const gsapCtx = useRef(null);

  // Split body text into paragraphs on \n boundaries
  const bodyParagraphs = currentCheckpoint.card
    ? currentCheckpoint.card.body.split('\n').filter(s => s.trim().length > 0)
    : [];

  // GSAP stagger timeline — fires after Framer has faded the card in
  const runStagger = useCallback(() => {
    if (!cardRef.current) return;

    // Kill any previous GSAP context for this card
    if (gsapCtx.current) {
      gsapCtx.current.revert();
    }

    gsapCtx.current = gsap.context(() => {
      const tl = gsap.timeline({ 
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          if (setIsLocked) setIsLocked(false);
        }
      });

      // 1. Illustration image
      tl.fromTo(
        '.card-illustration img',
        { autoAlpha: 0, scale: 1.08 },
        { autoAlpha: 1, scale: 1, duration: 0.8 }
      );

      // 2. Label
      tl.fromTo(
        '.card-label',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.5 },
        '-=0.3'
      );

      // 3. Title
      tl.fromTo(
        '.card-title',
        { autoAlpha: 0, y: 16 },
        { autoAlpha: 1, y: 0, duration: 0.5 },
        '-=0.2'
      );

      // 4. Body paragraphs — staggered
      tl.fromTo(
        '.card-body-sentence',
        { autoAlpha: 0, y: 10 },
        { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.12 },
        '-=0.15'
      );
    }, cardRef);
  }, []);

  // Clean up GSAP context on unmount
  useEffect(() => {
    return () => {
      if (gsapCtx.current) {
        gsapCtx.current.revert();
      }
    };
  }, []);

  return (
    <AnimatePresence mode="wait">
      {currentCheckpoint.card && (
        <motion.div 
          key={"card-" + currentCheckpoint.id}
          className="chapter-card"
          ref={cardRef}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          onAnimationComplete={(definition) => {
            // Only fire stagger on the "animate" phase, not "exit"
            if (definition === 'animate' || (definition && definition.opacity === 1)) {
              runStagger();
            }
          }}
        >
          {/* Absolute-positioned Gold Standard L-shaped corner ornaments as specified */}
          <div className="card-ornament top-left" />
          <div className="card-ornament top-right" />
          <div className="card-ornament bottom-left" />
          <div className="card-ornament bottom-right" />
          
          {/* Thin horizontal gold gradient top edge */}
          <div className="card-top-line" />

          {/* Hero mural illustration */}
          {currentCheckpoint.card.illustration && (
            <div className="card-illustration">
              <img
                src={currentCheckpoint.card.illustration}
                alt={currentCheckpoint.card.title}
                draggable={false}
              />
            </div>
          )}

          {/* Text content — GSAP stagger targets (start hidden via CSS autoAlpha) */}
          <div className="card-text-content">
            {/* Label naturally receives 0.4em uppercase Cinzel based on global UI rules in HUD.css */}
            <div className="card-label">{currentCheckpoint.card.label}</div>
            
            <h2 className="card-title">{currentCheckpoint.card.title}</h2>
            
            {/* Body split into paragraphs for staggered reveal */}
            <div className="card-body">
              {bodyParagraphs.map((paragraph, i) => (
                <span 
                  key={i} 
                  className="card-body-sentence"
                  dangerouslySetInnerHTML={{ __html: paragraph }}
                />
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
