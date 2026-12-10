import React, { useEffect, useState } from 'react';
import { Download, Linkedin, MessageCircle, Share2 } from 'lucide-react';
import { renderShareCard, ShareCardData, siteUrl } from '../utils/shareCard';
import { useTheme } from '../context/ThemeContext';

// Share a result as an image: native share sheet (with the image) where
// supported, plus download, WhatsApp and LinkedIn.
export const ShareResult: React.FC<{ data: ShareCardData; message: string }> = ({ data, message }) => {
  const { theme } = useTheme();
  const [blob, setBlob] = useState<Blob | null>(null);
  const [preview, setPreview] = useState<string>('');
  const [status, setStatus] = useState<string>('');

  // Redraw when the result or theme changes
  useEffect(() => {
    let url = '';
    renderShareCard(data)
      .then((b) => {
        setBlob(b);
        url = URL.createObjectURL(b);
        setPreview(url);
      })
      .catch(() => setStatus("Couldn't create the image."));
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [data.mode, data.subtitle, data.score, data.detail, data.name, theme]);

  const fileName = `quiz-worthy-${data.mode.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
  const fullMessage = `${message} ${siteUrl()}`;
  const file = blob ? new File([blob], fileName, { type: 'image/png' }) : null;
  const canNativeShare = !!file && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

  const download = () => {
    if (!preview) return;
    const a = document.createElement('a');
    a.href = preview;
    a.download = fileName;
    a.click();
    setStatus('Image downloaded.');
  };

  const nativeShare = async () => {
    if (!file) return;
    try {
      await navigator.share({ files: [file], title: 'Quiz Worthy', text: fullMessage });
    } catch (err: any) {
      if (err?.name !== 'AbortError') setStatus("Couldn't open sharing. Try downloading the image instead.");
    }
  };

  const linkClass =
    'inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-white/10 text-xs text-slate-200 hover:border-white/25 hover:bg-white/[0.03] transition-colors';

  return (
    <div className="space-y-3 text-left">
      <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-slate-500">Share your result</p>
      {preview ? (
        <img src={preview} alt={`Result card: ${data.mode}, ${data.score}`} className="w-full rounded-lg border border-white/10" />
      ) : (
        <div className="aspect-[1200/630] rounded-lg border border-white/10 bg-white/[0.02] animate-pulse" />
      )}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {canNativeShare && (
          <button type="button" onClick={nativeShare} className={linkClass}>
            <Share2 className="w-3.5 h-3.5" /> Share
          </button>
        )}
        <button type="button" onClick={download} disabled={!preview} className={linkClass}>
          <Download className="w-3.5 h-3.5" /> Download
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(fullMessage)}`} target="_blank" rel="noopener noreferrer" className={linkClass}>
          <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
        </a>
        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(siteUrl())}`}
          target="_blank"
          rel="noopener noreferrer"
          className={linkClass}
          title="Download the image first to attach it to your LinkedIn post"
        >
          <Linkedin className="w-3.5 h-3.5" /> LinkedIn
        </a>
      </div>
      <p className="text-[11px] text-slate-500">
        {status || 'Tip: download the image and attach it to your LinkedIn or WhatsApp post.'}
      </p>
    </div>
  );
};

export default ShareResult;
