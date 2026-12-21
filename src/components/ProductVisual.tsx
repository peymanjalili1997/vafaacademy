import React from 'react';
import { resolveAssetPath } from '../utils/assetPath';
import type { Article, Product } from '../utils/storeLogic';

interface ProductVisualProps {
  visualType: Product['visualType'];
  image: string;
  alt: string;
  className?: string;
}

export const ProductVisual: React.FC<ProductVisualProps> = ({
  visualType,
  image,
  alt,
  className = 'w-full h-full object-cover',
}) => {
  if (visualType === 'image' && image) {
    const imgClassName = className.includes('object-contain')
      ? className.replace('object-contain', 'object-cover')
      : className.includes('object-')
        ? className
        : `${className} object-cover`;
    return (
      <img
        src={resolveAssetPath(image)}
        alt={alt}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={imgClassName}
      />
    );
  }

  if (visualType === 'svg-nazokdozi') {
    return (
      <svg
        viewBox="0 0 280 280"
        className={className}
        role="img"
        aria-label={alt}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="bg-nazok" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FAF8F5" />
            <stop offset="100%" stopColor="#EAE6DF" />
          </linearGradient>
        </defs>
        <rect width="280" height="280" rx="28" fill="url(#bg-nazok)" />
        {/* Architectural arch & pattern lines */}
        <path d="M56 232 V102 C56 56 94 34 140 34 C186 34 224 56 224 102 V232" fill="none" stroke="#D5C8BC" strokeWidth="1.5" />
        <line x1="36" y1="224" x2="244" y2="224" stroke="#7E5F54" strokeOpacity="0.35" strokeWidth="1" />
        {/* Dressmaker Mannequin Silhouette */}
        <path
          d="M140 62 C131 62 125 68 125 75 L103 87 C99 90 98 96 102 103 L115 129 C118 135 117 142 111 151 C102 165 98 184 102 206 H178 C182 184 178 165 169 151 C163 142 162 135 165 129 L178 103 C182 96 181 90 177 87 L155 75 C155 68 149 62 140 62 Z"
          fill="#FFFFFF"
          stroke="#7E5F54"
          strokeWidth="2.4"
        />
        {/* Pattern darts & waistline */}
        <line x1="140" y1="75" x2="140" y2="206" stroke="#7E5F54" strokeWidth="1.3" strokeDasharray="4 4" />
        <path d="M113 136 Q140 144 167 136" fill="none" stroke="#7E5F54" strokeWidth="2.2" />
        <path d="M107 104 Q140 114 173 104" fill="none" stroke="#C8B5A8" strokeWidth="1.5" />
        {/* Stand neck & base */}
        <rect x="135" y="48" width="10" height="14" rx="4" fill="#7E5F54" />
        <line x1="140" y1="206" x2="140" y2="236" stroke="#7E5F54" strokeWidth="2.5" />
        <path d="M116 238 H164" stroke="#7E5F54" strokeWidth="3" strokeLinecap="round" />
        {/* Measuring tape accent */}
        <path d="M188 184 C205 170 218 182 214 202 C210 218 190 220 185 206" fill="none" stroke="#9C7D70" strokeWidth="2" strokeLinecap="round" />
        <text x="140" y="258" textAnchor="middle" fill="#664B41" fontSize="11" fontFamily="serif" letterSpacing="2">
          WAFA ATELIER · BASIC
        </text>
      </svg>
    );
  }

  if (visualType === 'svg-manto') {
    return (
      <svg
        viewBox="0 0 280 280"
        className={className}
        role="img"
        aria-label={alt}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="bg-manto" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FAF8F5" />
            <stop offset="100%" stopColor="#E6DFD5" />
          </linearGradient>
        </defs>
        <rect width="280" height="280" rx="28" fill="url(#bg-manto)" />
        {/* Tailored Coat / Blazer Silhouette */}
        <path
          d="M112 58 L92 68 L70 158 L87 164 L100 105 L95 224 H185 L180 105 L193 164 L210 158 L188 68 L168 58 L153 76 L140 112 L127 76 Z"
          fill="#FFFFFF"
          stroke="#7E5F54"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
        {/* Notched Lapel Collar */}
        <path d="M112 58 L124 88 L113 94 L138 124 L140 112" fill="#F2EEE8" stroke="#7E5F54" strokeWidth="1.8" />
        <path d="M168 58 L156 88 L167 94 L142 124 L140 112" fill="#F2EEE8" stroke="#7E5F54" strokeWidth="1.8" />
        <line x1="140" y1="124" x2="140" y2="224" stroke="#7E5F54" strokeWidth="1.6" />
        {/* Tailored Buttons & Flap Pockets */}
        <circle cx="132" cy="144" r="3" fill="#7E5F54" />
        <circle cx="132" cy="164" r="3" fill="#7E5F54" />
        <rect x="105" y="176" width="22" height="6" rx="2" fill="#EFEAE2" stroke="#7E5F54" strokeWidth="1.2" />
        <rect x="153" y="176" width="22" height="6" rx="2" fill="#EFEAE2" stroke="#7E5F54" strokeWidth="1.2" />
        <text x="140" y="254" textAnchor="middle" fill="#664B41" fontSize="11" fontFamily="serif" letterSpacing="2">
          TAILORED COAT &amp; MANTO
        </text>
      </svg>
    );
  }

  if (visualType === 'svg-evening') {
    return (
      <svg
        viewBox="0 0 280 280"
        className={className}
        role="img"
        aria-label={alt}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id="bg-evening" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#F8F4EE" />
            <stop offset="100%" stopColor="#E4D9CE" />
          </linearGradient>
        </defs>
        <rect width="280" height="280" rx="28" fill="url(#bg-evening)" />
        {/* Editorial Halo Circle */}
        <circle cx="140" cy="128" r="88" fill="#FFFFFF" fillOpacity="0.65" stroke="#C8B5A8" strokeWidth="1.2" />
        {/* Couture Gown & Corset Bodice */}
        <path
          d="M114 78 Q127 88 140 80 Q153 88 166 78 L161 124 L198 228 Q140 242 82 228 L119 124 Z"
          fill="#FFFFFF"
          stroke="#7E5F54"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Corset Boning Lines */}
        <line x1="126" y1="84" x2="123" y2="124" stroke="#9C7D70" strokeWidth="1.3" />
        <line x1="140" y1="82" x2="140" y2="124" stroke="#9C7D70" strokeWidth="1.3" />
        <line x1="154" y1="84" x2="157" y2="124" stroke="#9C7D70" strokeWidth="1.3" />
        <path d="M119 124 Q140 130 161 124" fill="none" stroke="#7E5F54" strokeWidth="2.2" />
        {/* Gown Drape Folds */}
        <path d="M132 128 C126 168 112 204 102 229" fill="none" stroke="#C8B5A8" strokeWidth="1.5" />
        <path d="M148 128 C156 168 168 204 178 229" fill="none" stroke="#C8B5A8" strokeWidth="1.5" />
        <path d="M140 129 V234" fill="none" stroke="#E5DDD3" strokeWidth="1.3" />
        {/* Minimal Star Sparkles */}
        <circle cx="96" cy="74" r="2.2" fill="#7E5F54" fillOpacity="0.6" />
        <circle cx="188" cy="86" r="2.8" fill="#7E5F54" fillOpacity="0.45" />
        <text x="140" y="258" textAnchor="middle" fill="#664B41" fontSize="11" fontFamily="serif" letterSpacing="2">
          HAUTE COUTURE &amp; BRIDAL
        </text>
      </svg>
    );
  }

  if (visualType === 'svg-pattern') {
    return (
      <svg
        viewBox="0 0 280 280"
        className={className}
        role="img"
        aria-label={alt}
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="draft-grid" width="20" height="20" patternUnits="userSpaceOnUse">
            <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#E2D9CE" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="280" height="280" rx="28" fill="#FAF8F5" />
        <rect x="20" y="20" width="240" height="240" rx="20" fill="url(#draft-grid)" />
        {/* French Curve Ruler */}
        <path
          d="M64 190 C64 115 110 70 165 65 C185 63 200 76 190 95 C175 120 130 132 122 185 C120 198 64 202 64 190 Z"
          fill="#FFFFFF"
          fillOpacity="0.88"
          stroke="#7E5F54"
          strokeWidth="2.2"
        />
        {/* Bodice Block Pattern Blueprint */}
        <path
          d="M144 82 L198 76 L216 96 C202 114 202 135 218 148 L212 208 H144 Z"
          fill="#F2EEE8"
          fillOpacity="0.92"
          stroke="#4F3931"
          strokeWidth="2"
          strokeDasharray="6 3"
        />
        {/* Dart Triangle & Grainline Arrow */}
        <path d="M168 208 L174 146 L180 208" fill="none" stroke="#7E5F54" strokeWidth="1.6" />
        <line x1="156" y1="100" x2="156" y2="196" stroke="#7E5F54" strokeWidth="1.4" />
        <text x="140" y="246" textAnchor="middle" fill="#664B41" fontSize="11" fontFamily="serif" letterSpacing="2">
          MÜLLER &amp; METRIC DRAFTING
        </text>
      </svg>
    );
  }

  if (visualType === 'svg-beadwork') {
    return (
      <svg
        viewBox="0 0 280 280"
        className={className}
        role="img"
        aria-label={alt}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="280" height="280" rx="28" fill="#F6F2EC" />
        {/* Embroidery Hoop */}
        <circle cx="140" cy="132" r="82" fill="#FFFFFF" stroke="#7E5F54" strokeWidth="6" />
        <circle cx="140" cy="132" r="76" fill="none" stroke="#C8B5A8" strokeWidth="1.5" />
        {/* Hoop Screw Clamp */}
        <rect x="131" y="40" width="18" height="12" rx="3" fill="#7E5F54" />
        <line x1="120" y1="46" x2="160" y2="46" stroke="#5E443B" strokeWidth="2.5" strokeLinecap="round" />
        {/* Botanical Beadwork Motif inside Hoop */}
        <path d="M140 184 C140 144 140 108 140 82" stroke="#7E5F54" strokeWidth="1.8" />
        <ellipse cx="122" cy="126" rx="16" ry="8" transform="rotate(-32 122 126)" fill="#EAE6DF" stroke="#7E5F54" strokeWidth="1.6" />
        <ellipse cx="158" cy="126" rx="16" ry="8" transform="rotate(32 158 126)" fill="#EAE6DF" stroke="#7E5F54" strokeWidth="1.6" />
        <ellipse cx="120" cy="154" rx="18" ry="8.5" transform="rotate(-24 120 154)" fill="#F2EEE8" stroke="#7E5F54" strokeWidth="1.6" />
        <ellipse cx="160" cy="154" rx="18" ry="8.5" transform="rotate(24 160 154)" fill="#F2EEE8" stroke="#7E5F54" strokeWidth="1.6" />
        {/* Pearls & Beads */}
        <circle cx="140" cy="82" r="5" fill="#7E5F54" />
        <circle cx="140" cy="100" r="3.5" fill="#C8B5A8" />
        <circle cx="122" cy="126" r="2.8" fill="#7E5F54" />
        <circle cx="158" cy="126" r="2.8" fill="#7E5F54" />
        <circle cx="120" cy="154" r="2.8" fill="#7E5F54" />
        <circle cx="160" cy="154" r="2.8" fill="#7E5F54" />
        <text x="140" y="250" textAnchor="middle" fill="#664B41" fontSize="11" fontFamily="serif" letterSpacing="2">
          COUTURE BEADWORK ART
        </text>
      </svg>
    );
  }

  if (visualType === 'svg-kids') {
    return (
      <svg
        viewBox="0 0 280 280"
        className={className}
        role="img"
        aria-label={alt}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="280" height="280" rx="28" fill="#FAF7F2" />
        <circle cx="140" cy="134" r="80" fill="#EAE6DF" fillOpacity="0.6" />
        {/* Child A-Line Dress Silhouette */}
        <path
          d="M114 78 C126 88 154 88 166 78 L178 96 L160 108 L160 128 L194 204 Q140 218 86 204 L120 128 L120 108 L102 96 Z"
          fill="#FFFFFF"
          stroke="#7E5F54"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Waist Bow Ribbon */}
        <path d="M120 128 H160" stroke="#7E5F54" strokeWidth="4" />
        <ellipse cx="132" cy="128" rx="8" ry="4.5" fill="#C8B5A8" stroke="#7E5F54" strokeWidth="1.2" />
        <ellipse cx="148" cy="128" rx="8" ry="4.5" fill="#C8B5A8" stroke="#7E5F54" strokeWidth="1.2" />
        <circle cx="140" cy="128" r="3" fill="#7E5F54" />
        {/* Peter Pan Collar */}
        <path d="M121 79 Q129 94 140 86 Q151 94 159 79" fill="#F2EEE8" stroke="#7E5F54" strokeWidth="1.5" />
        <text x="140" y="250" textAnchor="middle" fill="#664B41" fontSize="11" fontFamily="serif" letterSpacing="2">
          KIDS &amp; JUNIOR APPAREL
        </text>
      </svg>
    );
  }

  // svg-workshop (tailoring shears, spool, needle)
  return (
    <svg
      viewBox="0 0 280 280"
      className={className}
      role="img"
      aria-label={alt}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect width="280" height="280" rx="28" fill="#FAF8F5" />
      <rect x="34" y="34" width="212" height="212" rx="24" fill="#F2EEE8" stroke="#DDD5CA" strokeWidth="1.4" />
      {/* Tailoring Shears */}
      <circle cx="96" cy="166" r="18" fill="#FFFFFF" stroke="#7E5F54" strokeWidth="3" />
      <circle cx="118" cy="192" r="14" fill="#FFFFFF" stroke="#7E5F54" strokeWidth="3" />
      <path d="M108 152 L194 82 L176 112 L116 156 Z" fill="#FFFFFF" stroke="#7E5F54" strokeWidth="2.2" />
      <path d="M124 178 L194 114 L164 118 L118 168 Z" fill="#EAE6DF" stroke="#7E5F54" strokeWidth="2.2" />
      <circle cx="136" cy="144" r="3" fill="#5E443B" />
      {/* Thread Spool */}
      <rect x="176" y="150" width="38" height="48" rx="4" fill="#FFFFFF" stroke="#7E5F54" strokeWidth="2" />
      <rect x="172" y="146" width="46" height="7" rx="3" fill="#7E5F54" />
      <rect x="172" y="196" width="46" height="7" rx="3" fill="#7E5F54" />
      <line x1="176" y1="164" x2="214" y2="164" stroke="#C8B5A8" strokeWidth="2" />
      <line x1="176" y1="174" x2="214" y2="174" stroke="#C8B5A8" strokeWidth="2" />
      <line x1="176" y1="184" x2="214" y2="184" stroke="#C8B5A8" strokeWidth="2" />
      <text x="140" y="232" textAnchor="middle" fill="#664B41" fontSize="11" fontFamily="serif" letterSpacing="2">
        ATELIER WORKSHOP
      </text>
    </svg>
  );
};

interface ArticleVisualProps {
  article: Article;
  className?: string;
}

export const ArticleVisual: React.FC<ArticleVisualProps> = ({
  article,
  className = 'w-full h-full object-cover',
}) => {
  if (article.visualType === 'image' && article.image) {
    return (
      <img
        src={resolveAssetPath(article.image)}
        alt={article.title}
        loading="lazy"
        referrerPolicy="no-referrer"
        className={className}
      />
    );
  }

  if (article.visualType === 'editorial-pattern') {
    return (
      <div className="w-full h-full bg-[#EAE6DF] wafa-window-light flex flex-col justify-between p-5 relative overflow-hidden">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5E443B] border-b border-[#7E5F54]/20 pb-2">
          <span>PATTERN DRAFTING · MÜLLER</span>
          <span>آکادمی وفا زاهدی</span>
        </div>
        <div className="my-auto flex items-center justify-center">
          <ProductVisual visualType="svg-pattern" image="" alt={article.title} className="w-36 h-36" />
        </div>
        <div className="text-[11px] text-[#664B41] text-center font-editorial tracking-widest uppercase">
          UNIQUE AND BEAUTIFUL · فريدة وجميلة
        </div>
      </div>
    );
  }

  if (article.visualType === 'editorial-evening') {
    return (
      <div className="w-full h-full bg-[#F2EEE8] wafa-window-light flex flex-col justify-between p-5 relative overflow-hidden">
        <div className="flex items-center justify-between text-[11px] font-semibold text-[#5E443B] border-b border-[#7E5F54]/20 pb-2">
          <span>EVENING COUTURE · BRIDAL</span>
          <span>آکادمی وفا زاهدی</span>
        </div>
        <div className="my-auto flex items-center justify-center">
          <ProductVisual visualType="svg-evening" image="" alt={article.title} className="w-36 h-36" />
        </div>
        <div className="text-[11px] text-[#664B41] text-center font-editorial tracking-widest uppercase">
          WAFA SEWING ACADEMY · AHVAZ
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full bg-[#EAE6DF] wafa-window-light flex flex-col justify-between p-5 relative overflow-hidden">
      <div className="flex items-center justify-between text-[11px] font-semibold text-[#5E443B] border-b border-[#7E5F54]/20 pb-2">
        <span>ATELIER CRAFT · MANTO</span>
        <span>آکادمی وفا زاهدی</span>
      </div>
      <div className="my-auto flex items-center justify-center">
        <ProductVisual visualType="svg-manto" image="" alt={article.title} className="w-36 h-36" />
      </div>
      <div className="text-[11px] text-[#664B41] text-center font-editorial tracking-widest uppercase">
        UNIQUE AND BEAUTIFUL
      </div>
    </div>
  );
};
