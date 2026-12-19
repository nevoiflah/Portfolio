import { useScroll, useTransform } from 'framer-motion';

/* The desktop deck gives each section an equal slice of a 0-1 timeline. The last
   section has nothing to hand over to, so the page ends as soon as it has arrived
   rather than scrolling through its empty slice. */
export const SECTION_COUNT = 6;

/* A sliver past the last section's start, so sub-pixel rounding at the bottom of
   the page can never leave it short of fully visible and clickable */
export const DECK_END = (SECTION_COUNT - 1) / SECTION_COUNT + 0.004;

/* One viewport, plus 500vh of travel for a full timeline cut off at DECK_END */
export const DECK_HEIGHT = `${100 + (SECTION_COUNT - 1) * 100 * DECK_END}vh`;

/* Page scroll (0-1) mapped onto the deck timeline (0-DECK_END) */
const useDeckProgress = () => {
    const { scrollYProgress } = useScroll();
    return useTransform(scrollYProgress, (v) => v * DECK_END);
};

export default useDeckProgress;
