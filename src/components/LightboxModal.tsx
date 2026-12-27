import { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

interface LightboxModalProps {
  images: { url: string; caption?: string | null }[];
  activeIndex: number | null;
  onClose: () => void;
  onChangeIndex: (index: number) => void;
}

export default function LightboxModal({
  images,
  activeIndex,
  onClose,
  onChangeIndex,
}: LightboxModalProps) {
  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((activeIndex + 1) % images.length);
      if (e.key === 'ArrowLeft') onChangeIndex((activeIndex - 1 + images.length) % images.length);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, images.length, onClose, onChangeIndex]);

  return (
    <AnimatePresence>
      {activeIndex !== null && images[activeIndex] && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/92 p-4 backdrop-blur-lg"
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="absolute right-5 top-5 rounded-full border border-white/15 bg-white/10 p-2.5 text-stone-200 transition hover:border-gold-400 hover:text-gold-300"
          >
            <X className="h-5 w-5" />
          </button>

          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex - 1 + images.length) % images.length);
                }}
                aria-label="Previous image"
                className="absolute left-4 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/60 p-3 text-stone-200 transition hover:border-gold-400 hover:text-gold-300 sm:left-8"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onChangeIndex((activeIndex + 1) % images.length);
                }}
                aria-label="Next image"
                className="absolute right-4 top-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-black/60 p-3 text-stone-200 transition hover:border-gold-400 hover:text-gold-300 sm:right-8"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div
            className="relative max-h-[85vh] max-w-5xl overflow-hidden rounded-2xl border border-gold-500/30 bg-charcoal-950"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={images[activeIndex].url}
              alt={images[activeIndex].caption || 'Property gallery'}
              className="max-h-[78vh] w-auto object-contain"
            />
            {images[activeIndex].caption && (
              <div className="border-t border-white/10 bg-charcoal-950/90 px-5 py-3 text-center text-sm text-stone-300">
                {images[activeIndex].caption}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
