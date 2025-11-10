import React, { useState, useEffect, useRef } from 'react';

const ASCII_RAMP = ' .:-=+*#%@';

interface AsciiArtProps {
  src: string;
  alt: string;
  charWidth?: number; // width in characters
  className?: string;
  onAsciiGenerated?: (ascii: string) => void;
}

const AsciiArt: React.FC<AsciiArtProps> = ({ src, alt, charWidth = 30, className, onAsciiGenerated }) => {
  const [ascii, setAscii] = useState('');
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!src) {
      setAscii('');
      if (onAsciiGenerated) onAsciiGenerated('');
      return;
    }
    
    setAscii('Loading...');

    const image = new Image();
    image.crossOrigin = 'Anonymous';
    image.src = src;

    image.onload = () => {
      const canvas = canvasRef.current || document.createElement('canvas');
      const context = canvas.getContext('2d', { willReadFrequently: true });
      if (!context) {
        const errorMsg = 'Canvas not supported';
        setAscii(errorMsg);
        if (onAsciiGenerated) onAsciiGenerated(errorMsg);
        return;
      }
      
      // Character aspect ratio compensation (monospace fonts are typically taller than they are wide)
      const charAspectRatio = 0.5;
      const aspectRatio = image.width / image.height;
      const charHeight = Math.round(charWidth / aspectRatio * charAspectRatio);

      canvas.width = charWidth;
      canvas.height = charHeight;

      context.drawImage(image, 0, 0, charWidth, charHeight);
      const imageData = context.getImageData(0, 0, charWidth, charHeight);
      const data = imageData.data;
      
      let asciiImage = '';
      for (let y = 0; y < charHeight; y++) {
        for (let x = 0; x < charWidth; x++) {
          const i = (y * charWidth + x) * 4;
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          // Standard luminance calculation
          const brightness = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
          const rampIndex = Math.floor(brightness * (ASCII_RAMP.length - 1));
          asciiImage += ASCII_RAMP[rampIndex];
        }
        asciiImage += '\n';
      }
      setAscii(asciiImage);
      if (onAsciiGenerated) {
        onAsciiGenerated(asciiImage);
      }
    };

    image.onerror = () => {
      const errorMsg = `[Image Error]`;
      setAscii(errorMsg);
      if (onAsciiGenerated) onAsciiGenerated(errorMsg);
    };

  }, [src, charWidth, onAsciiGenerated]);

  return (
    <div className={className}>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <pre className="text-inherit leading-tight whitespace-pre" aria-label={alt}>{ascii}</pre>
    </div>
  );
};

export default AsciiArt;