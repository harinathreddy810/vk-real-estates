import { PlayCircle } from 'lucide-react';

interface VideoWalkthroughProps {
  url: string;
  title?: string;
}

function getEmbedUrl(rawUrl: string): { type: 'iframe' | 'mp4'; src: string } {
  const trimmed = rawUrl.trim();

  // YouTube watch / share / shorts
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch && ytMatch[1]) {
    return {
      type: 'iframe',
      src: `https://www.youtube.com/embed/${ytMatch[1]}?rel=0`,
    };
  }

  // Vimeo
  const vimeoMatch = trimmed.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vimeoMatch && vimeoMatch[1]) {
    return {
      type: 'iframe',
      src: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
    };
  }

  return { type: 'mp4', src: trimmed };
}

export default function VideoWalkthrough({ url, title = 'Property Walkthrough' }: VideoWalkthroughProps) {
  if (!url) return null;
  const parsed = getEmbedUrl(url);

  return (
    <div className="glass-card overflow-hidden rounded-2xl p-5 sm:p-6">
      <div className="mb-4 flex items-center gap-2.5">
        <PlayCircle className="h-5 w-5 text-[#b8891e]" />
        <h3 className="font-serif text-2xl font-bold text-[#0E3B2E]">
          Aerial &amp; Site Walkthrough
        </h3>
      </div>

      <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/10 bg-charcoal-950">
        {parsed.type === 'iframe' ? (
          <iframe
            src={parsed.src}
            title={title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <video
            src={parsed.src}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-cover"
          >
            Your browser does not support HTML5 video playback.
          </video>
        )}
      </div>
    </div>
  );
}
