import React, { useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import gsap from 'gsap';
import { useScroll } from '../../context/ScrollContext';

export function ChapterCard() {
  const { currentCheckpoint, setIsLocked } = useScroll();

  // Direct DOM refs — eliminates all string selector scoping issues
  const cardRef = useRef(null);
  const illustrationImgRef = useRef(null);
  const labelRef = useRef(null);
  const titleRef = useRef(null);
  const sentencesRef = useRef([]);
  const gsapCtx = useRef(null);

  // Reset sentences array on every render so stale refs from prev checkpoint don't persist
  sentencesRef.current = [];

  const bodyParagraphs = currentCheckpoint.card
    ? currentCheckpoint.card.body.split('\n').filter(s => s.trim().length > 0)
    : [];

  // setIsLocked in dep array — never stale-captured
  const runStagger = useCallback(() => {
    if (!cardRef.current) return;

    if (gsapCtx.current) {
      gsapCtx.current.revert();
    }

    gsapCtx.current = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: 'power2.out' },
        onComplete: () => {
          setIsLocked(false);
        }
      });

      // 1. Illustration — direct ref
      if (illustrationImgRef.current) {
        tl.fromTo(
          illustrationImgRef.current,
          { autoAlpha: 0, scale: 1.08 },
          { autoAlpha: 1, scale: 1, duration: 0.8 }
        );
      }

      // 2. Label
      if (labelRef.current) {
        tl.fromTo(
          labelRef.current,
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.5 },
          '-=0.3'
        );
      }

      // 3. Title
      if (titleRef.current) {
        tl.fromTo(
          titleRef.current,
          { autoAlpha: 0, y: 16 },
          { autoAlpha: 1, y: 0, duration: 0.5 },
          '-=0.2'
        );
      }

      // 4. Body paragraphs — filter nulls from the ref array
      const sentences = sentencesRef.current.filter(Boolean);
      if (sentences.length > 0) {
        tl.fromTo(
          sentences,
          { autoAlpha: 0, y: 10 },
          { autoAlpha: 1, y: 0, duration: 0.4, stagger: 0.12 },
          '-=0.15'
        );
      }
    }); // No cardRef scope arg — using direct refs, not string selectors

  }, [setIsLocked]);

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
            if (definition === 'animate' || (definition && definition.opacity === 1)) {
              runStagger();
            }
          }}
        >
          <div className="card-ornament top-left" />
          <div className="card-ornament top-right" />
          <div className="card-ornament bottom-left" />
          <div className="card-ornament bottom-right" />
          <div className="card-top-line" />

          {currentCheckpoint.card.illustration && (
            <div className="card-illustration">
              <img
                ref={illustrationImgRef}
                src={currentCheckpoint.card.illustration}
                alt={currentCheckpoint.card.title}
                draggable={false}
              />
            </div>
          )}

          <div className="card-text-content">
            <div className="card-label" ref={labelRef}>
              {currentCheckpoint.card.label}
            </div>

            <h2 className="card-title" ref={titleRef}>
              {currentCheckpoint.card.title}
            </h2>

            <div className="card-body">
              {bodyParagraphs.map((paragraph, i) => (
                <span
                  key={i}
                  className="card-body-sentence"
                  ref={el => sentencesRef.current[i] = el}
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
