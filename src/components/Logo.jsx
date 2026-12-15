export default function Logo({ size = 'default', showSubtitle = true }) {
  const isLarge = size === 'large';
  const isSmall = size === 'small';

  return (
    <>
      <style>
        {`
          @keyframes spinLeftToRight {
            0% { transform: rotateY(0deg); }
            100% { transform: rotateY(360deg); }
          }
          .rotate-y-animation {
            animation: spinLeftToRight 3s linear infinite;
            transform-style: preserve-3d;
          }
        `}
      </style>

      <div className={`cybrom-brand ${isLarge ? 'cybrom-brand--large' : ''} ${isSmall ? 'cybrom-brand--small' : ''}`} aria-label="Cybrom Student Support Portal">
        <span className="cybrom-brand__mark" aria-hidden="true" style={{ perspective: '1000px' }}>
          <img 
            src="/303965.png" 
            alt="Cybrom Logo" 
            width="40" 
            height="40" 
            className="rotate-y-animation"
            style={{ 
              objectFit: 'contain', 
              backgroundColor: 'transparent' 
            }} 
          />
        </span>
        <span className="cybrom-brand__copy">
          <span className="cybrom-brand__name"><span>Cy</span><strong>brom</strong></span>
          {showSubtitle && <span className="cybrom-brand__subtitle">STUDENT SUPPORT PORTAL</span>}
        </span>
      </div>
    </>
  );
}