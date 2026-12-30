import type { ConstellationData, GiftData, ReceiverMemory } from '../types';
import { PadlockSvg } from './PadlockSvg';

interface CapsulePdfTemplatesProps {
  gift: GiftData;
  memory: ReceiverMemory;
}

const DEFAULT_CONSTELLATION: ConstellationData = {
  stars: [
    { x: 20, y: 28 },
    { x: 42, y: 58 },
    { x: 58, y: 36 },
    { x: 76, y: 66 },
    { x: 84, y: 24 },
  ],
  capturedAtIso: new Date().toISOString(),
  formattedDate: '1 de enero de 2027',
  formattedTime: '00:00',
};

const PAGE_STYLE: React.CSSProperties = {
  width: '794px',
  height: '1123px',
  backgroundColor: '#FCFAF5',
  color: '#121833',
  position: 'relative',
  overflow: 'hidden',
  boxSizing: 'border-box',
  padding: '64px 68px 68px 68px',
  fontFamily: '"Cormorant Garamond", Georgia, serif',
};

function PdfFooter({ pageNum, pair }: { pageNum: number; pair: string }) {
  return (
    <div
      style={{
        position: 'absolute',
        bottom: '34px',
        left: '68px',
        right: '68px',
        borderTop: '1px solid rgba(184, 147, 58, 0.3)',
        paddingTop: '14px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        fontFamily: '"Plus Jakarta Sans", sans-serif',
        fontSize: '10px',
        letterSpacing: '0.2em',
        color: '#6E7287',
      }}
    >
      <span>CÁPSULA DEL TIEMPO</span>
      <span style={{ color: '#B8933A', fontWeight: 600 }}>{pageNum} / 6</span>
      <span>{pair.toUpperCase()}</span>
    </div>
  );
}

function RomanClockSvg() {
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  return (
    <svg width="340" height="340" viewBox="0 0 340 340">
      {/* Outer decorative rings */}
      <circle cx="170" cy="170" r="154" fill="none" stroke="#121833" strokeWidth="1" opacity="0.22" />
      <circle cx="170" cy="170" r="144" fill="none" stroke="#B8933A" strokeWidth="1.2" opacity="0.85" />
      <circle cx="170" cy="170" r="102" fill="none" stroke="#121833" strokeWidth="0.7" opacity="0.16" />

      {/* Roman numerals & golden dots */}
      {numerals.map((num, i) => {
        const angle = (-90 + i * 30) * (Math.PI / 180);
        const nx = 170 + Math.cos(angle) * 124;
        const ny = 170 + Math.sin(angle) * 124;
        const dx = 170 + Math.cos(angle) * 144;
        const dy = 170 + Math.sin(angle) * 144;
        return (
          <g key={num}>
            <circle cx={dx} cy={dy} r="3" fill={i % 2 === 0 ? '#B8933A' : '#121833'} />
            <text
              x={nx}
              y={ny + 5}
              textAnchor="middle"
              fontFamily="Cormorant Garamond, Georgia, serif"
              fontSize="15"
              fontWeight="600"
              fill="#121833"
              letterSpacing="0.06em"
            >
              {num}
            </text>
          </g>
        );
      })}

      {/* 00:00 and split 2027 */}
      <text
        x="170"
        y="136"
        textAnchor="middle"
        fontFamily="Plus Jakarta Sans, sans-serif"
        fontSize="11"
        letterSpacing="0.32em"
        fill="#B8933A"
        fontWeight="600"
      >
        00:00
      </text>
      <text
        x="170"
        y="196"
        textAnchor="middle"
        fontFamily="Cormorant Garamond, Georgia, serif"
        fontSize="74"
        fontWeight="600"
        letterSpacing="-0.02em"
      >
        <tspan fill="#121833">20</tspan>
        <tspan fill="#B8933A">27</tspan>
      </text>
      <line x1="142" y1="216" x2="198" y2="216" stroke="#B8933A" strokeWidth="1" opacity="0.65" />
    </svg>
  );
}

export function CapsulePdfTemplates({ gift, memory }: CapsulePdfTemplatesProps) {
  const pair = `${gift.recipientName} & ${gift.senderName}`;
  const constellation = memory.constellation ?? DEFAULT_CONSTELLATION;

  const cards1to6 = [
    { roman: 'I', title: 'Un deseo para ti', text: gift.uva1Wish, check: false },
    {
      roman: 'II',
      title: 'Algo que haremos juntos',
      text: gift.uva2Resolutions.filter(Boolean).join('\n'),
      isList: true,
      check: true,
    },
    { roman: 'III', title: 'Lo que nunca te dije', text: gift.uva3SecretMessage, check: false },
    { roman: 'IV', title: 'Un vale de regalo', text: gift.uva4Voucher, check: true },
    { roman: 'V', title: 'Nuestro momento de 2026', text: gift.uva5MomentCaption, check: false },
    { roman: 'VI', title: 'Lo que más admiro de ti', text: gift.uva6Admire, check: false },
  ];

  const cards7to12 = [
    {
      roman: 'VII',
      title: 'Un sitio al que llevarte',
      text: `${gift.uva7Destination.place}${gift.uva7Destination.note ? ` — ${gift.uva7Destination.note}` : ''}`,
      check: true,
    },
    {
      roman: 'VIII',
      title: 'Nuestra canción',
      text: `«${gift.uva8Song.title || 'Nuestra canción'}»${gift.uva8Song.artist ? ` — ${gift.uva8Song.artist}` : ''}`,
      check: false,
    },
    { roman: 'IX', title: 'Lo que dejamos atrás', text: gift.uva9LetGo, check: false },
    { roman: 'X', title: 'Una predicción para 2027', text: gift.uva10Prediction, check: true },
    { roman: 'XI', title: 'Una promesa', text: gift.uva11Promise, check: true },
    { roman: 'XII', title: 'Mi deseo más grande', text: gift.uva12GrandWish, check: false },
  ];

  return (
    <div
      id="capsule-pdf-root"
      style={{
        position: 'fixed',
        left: '-10000px',
        top: 0,
        pointerEvents: 'none',
        zIndex: -1,
      }}
      aria-hidden="true"
    >
      {/* ===================== PAGE 1: PORTADA ===================== */}
      <div className="capsule-pdf-page" style={{ ...PAGE_STYLE, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between', textAlign: 'center', backgroundColor: '#FFFFFF' }}>
        <div style={{ position: 'absolute', inset: '26px', border: '1px solid rgba(184, 147, 58, 0.35)', pointerEvents: 'none' }} />

        <div style={{ marginTop: '48px' }}>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '12px', letterSpacing: '0.32em', color: '#B8933A', fontWeight: 600 }}>
            12 CARTAS DE AÑO NUEVO
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <RomanClockSvg />
        </div>

        <div style={{ marginBottom: '54px' }}>
          <p style={{ fontSize: '26px', fontStyle: 'italic', color: '#4A4E64', marginBottom: '12px' }}>
            Cápsula del tiempo
          </p>
          <p style={{ fontFamily: '"Caveat", cursive', fontSize: '52px', color: '#B8933A', lineHeight: 1.05, marginBottom: '42px' }}>
            {pair}
          </p>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.28em', color: '#6E7287', marginBottom: '6px' }}>
            PARA ABRIR JUNTOS EL
          </p>
          <p style={{ fontSize: '22px', fontWeight: 600, color: '#121833' }}>
            31 de diciembre de 2027
          </p>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.18em', color: '#9DA0AF', marginTop: '28px' }}>
            12 campanadas by flor
          </p>
        </div>
      </div>

      {/* ===================== PAGE 2: LA NOCHE ===================== */}
      <div className="capsule-pdf-page" style={{ ...PAGE_STYLE, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', textAlign: 'center' }}>
        <div style={{ marginTop: '56px' }}>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '11px', letterSpacing: '0.26em', color: '#B8933A', fontWeight: 600, marginBottom: '22px' }}>
            1 DE ENERO DE 2027 · 00:00
          </p>
          <h2 style={{ fontSize: '46px', fontWeight: 500, fontStyle: 'italic', color: '#121833', lineHeight: 1.15, maxWidth: '520px', margin: '0 auto 30px' }}>
            La noche en que empezó nuestro año
          </h2>
          <p style={{ fontSize: '21px', lineHeight: 1.65, color: '#393E54', maxWidth: '520px', margin: '0 auto' }}>
            Dentro de un año habrán cambiado un poco. Esta cápsula no. Guarda las 12 cartas de{' '}
            <strong style={{ color: '#121833' }}>{gift.senderName}</strong> y lo que{' '}
            <strong style={{ color: '#121833' }}>{gift.recipientName}</strong> sintió esta noche,
            para que vuelvan a encontrarse en ellas.
          </p>
        </div>

        <div style={{ display: 'flex', justifyContent: 'center', margin: '24px 0' }}>
          <div
            style={{
              width: '150px',
              height: '150px',
              borderRadius: '9999px',
              border: '1.5px solid rgba(184, 147, 58, 0.55)',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: 'inset 0 0 0 8px #FCFAF5, inset 0 0 0 9px rgba(18, 24, 51, 0.14)',
            }}
          >
            <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '26px', letterSpacing: '0.14em', fontWeight: 500, color: '#121833' }}>
              00:00
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '36px', marginBottom: '74px', borderTop: '1px solid rgba(184, 147, 58, 0.3)', paddingTop: '36px' }}>
          <div style={{ padding: '0 12px' }}>
            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.24em', color: '#B8933A', fontWeight: 600, marginBottom: '12px' }}>
              ♪ NUESTRA CANCIÓN
            </p>
            <p style={{ fontSize: '24px', fontStyle: 'italic', color: '#121833', marginBottom: '6px' }}>
              {gift.uva8Song.title || 'Nuestra canción'}
            </p>
            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '12px', color: '#5A5F75' }}>
              {gift.uva8Song.artist || 'Para escuchar en 2027'}
            </p>
          </div>

          <div style={{ padding: '0 12px', borderLeft: '1px solid rgba(184, 147, 58, 0.25)' }}>
            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.24em', color: '#B8933A', fontWeight: 600, marginBottom: '12px' }}>
              EL BRINDIS
            </p>
            <p style={{ fontSize: '22px', fontStyle: 'italic', color: '#121833', lineHeight: 1.45 }}>
              «{gift.toastText || 'Por un 2027 lleno de amor y calma'}»
            </p>
          </div>
        </div>

        <PdfFooter pageNum={2} pair={pair} />
      </div>

      {/* ===================== PAGE 3: ENTRE LOS DOS ===================== */}
      <div className="capsule-pdf-page" style={{ ...PAGE_STYLE, display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
        <div style={{ textAlign: 'center', marginTop: '12px' }}>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.28em', color: '#B8933A', fontWeight: 600, marginBottom: '10px' }}>
            LO QUE CREAMOS ESTA NOCHE
          </p>
          <h2 style={{ fontSize: '46px', fontWeight: 500, fontStyle: 'italic', color: '#121833', marginBottom: '6px' }}>
            Entre los dos
          </h2>
          <p style={{ fontFamily: '"Caveat", cursive', fontSize: '30px', color: '#B8933A' }}>
            {pair}
          </p>
        </div>

        {/* Dark constellation rectangle */}
        <div style={{ margin: '18px 0' }}>
          <div
            style={{
              width: '100%',
              height: '360px',
              borderRadius: '18px',
              background: 'linear-gradient(155deg, #090C1C 0%, #161433 60%, #1C1430 100%)',
              position: 'relative',
              overflow: 'hidden',
              border: '1px solid rgba(184, 147, 58, 0.45)',
            }}
          >
            <svg viewBox="0 0 658 360" width="100%" height="100%">
              {Array.from({ length: 42 }, (_, i) => (
                <circle
                  key={i}
                  cx={(i * 97 + 23) % 640}
                  cy={(i * 61 + 19) % 340}
                  r={i % 5 === 0 ? 1.5 : 0.9}
                  fill="#F7F0DE"
                  opacity="0.32"
                />
              ))}
              {constellation.stars.slice(1).map((pt, i) => {
                const prev = constellation.stars[i];
                return (
                  <line
                    key={i}
                    x1={(prev.x / 100) * 580 + 39}
                    y1={(prev.y / 100) * 230 + 36}
                    x2={(pt.x / 100) * 580 + 39}
                    y2={(pt.y / 100) * 230 + 36}
                    stroke="#E8C56D"
                    strokeWidth="1.6"
                    strokeOpacity="0.88"
                  />
                );
              })}
              {constellation.stars.map((pt, i) => {
                const cx = (pt.x / 100) * 580 + 39;
                const cy = (pt.y / 100) * 230 + 36;
                return (
                  <g key={i}>
                    <circle cx={cx} cy={cy} r="10" fill="#F5D98E" opacity="0.2" />
                    <circle cx={cx} cy={cy} r="4.2" fill="#FFF8E1" />
                  </g>
                );
              })}
            </svg>
            <div style={{ position: 'absolute', bottom: '20px', left: 0, right: 0, textAlign: 'center' }}>
              <p style={{ fontFamily: '"Caveat", cursive', fontSize: '30px', color: '#F5D98E', lineHeight: 1 }}>
                {pair}
              </p>
              <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '9px', letterSpacing: '0.28em', color: 'rgba(247,240,222,0.68)', marginTop: '6px' }}>
                NUESTRA CONSTELACIÓN
              </p>
            </div>
          </div>
          <p style={{ textAlign: 'center', fontSize: '18px', fontStyle: 'italic', color: '#4A4E64', marginTop: '14px' }}>
            Nació el {constellation.formattedDate} a las {constellation.formattedTime}. No se repetirá jamás.
          </p>
        </div>

        {/* Bottom 2 columns: Lantern Wish + Padlock */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.15fr 0.85fr', gap: '28px', marginBottom: '58px', borderTop: '1px solid rgba(184, 147, 58, 0.3)', paddingTop: '30px', alignItems: 'center' }}>
          <div style={{ padding: '20px 24px', backgroundColor: '#F6F0E2', borderRadius: '14px', border: '1px solid rgba(184, 147, 58, 0.25)' }}>
            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.2em', color: '#B8933A', fontWeight: 600, marginBottom: '12px' }}>
              EL DESEO DE {gift.recipientName.toUpperCase()} · EL FAROLILLO
            </p>
            <p style={{ fontSize: '21px', fontStyle: 'italic', color: '#1A1826', lineHeight: 1.5, minHeight: '90px' }}>
              {memory.lanternWish
                ? `«${memory.lanternWish}»`
                : '«Un deseo encendido al cielo para que se cumpla en silencio durante este 2027.»'}
            </p>
          </div>

          <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <PadlockSvg
              initials={(memory.customLock ?? gift.lock).initials}
              shape={(memory.customLock ?? gift.lock).shape}
              color={(memory.customLock ?? gift.lock).color}
              size={104}
            />
            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '9px', letterSpacing: '0.2em', color: '#B8933A', fontWeight: 600, marginTop: '10px' }}>
              GRABADO EN SU CANDADO
            </p>
            <p style={{ fontSize: '17px', fontStyle: 'italic', color: '#121833', marginTop: '4px' }}>
              «{(memory.customLock ?? gift.lock).message || 'Siempre juntos'}»
            </p>
            <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '9px', letterSpacing: '0.18em', color: '#787C91', marginTop: '4px' }}>
              COLGADO EN EL PUENTE
            </p>
          </div>
        </div>

        <PdfFooter pageNum={3} pair={pair} />
      </div>

      {/* ===================== PAGE 4: CARTAS I - VI ===================== */}
      <div className="capsule-pdf-page" style={PAGE_STYLE}>
        <div style={{ textAlign: 'center', marginBottom: '38px' }}>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.28em', color: '#B8933A', fontWeight: 600, marginBottom: '8px' }}>
            LAS CARTAS DE {gift.senderName.toUpperCase()}
          </p>
          <h2 style={{ fontSize: '44px', fontWeight: 500, fontStyle: 'italic', color: '#121833' }}>
            Las 12 cartas
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px 36px' }}>
          {cards1to6.map((c) => (
            <div
              key={c.roman}
              style={{
                borderTop: '1px solid rgba(184, 147, 58, 0.38)',
                paddingTop: '16px',
                minHeight: '215px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '26px', fontWeight: 600, color: '#B8933A' }}>{c.roman}</span>
                  <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.2em', color: '#121833', fontWeight: 600, textTransform: 'uppercase' }}>
                    {c.title}
                  </span>
                </div>
                {c.isList ? (
                  <ul style={{ listStyle: 'none', padding: 0, margin: 0, fontSize: '17px', lineHeight: 1.55, color: '#2E3247' }}>
                    {gift.uva2Resolutions.filter(Boolean).map((item, idx) => (
                      <li key={idx} style={{ marginBottom: '7px', display: 'flex', alignItems: 'flex-start', gap: '8px' }}>
                        <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '13px', color: '#B8933A' }}>☐</span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p style={{ fontSize: '18px', lineHeight: 1.55, color: '#2E3247', fontStyle: 'italic' }}>
                    {c.text}
                  </p>
                )}
              </div>
              {c.check && !c.isList && (
                <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '11px', color: '#6E7287', marginTop: '14px' }}>
                  ☐ Se cumplió
                </p>
              )}
            </div>
          ))}
        </div>

        <PdfFooter pageNum={4} pair={pair} />
      </div>

      {/* ===================== PAGE 5: CARTAS VII - XII ===================== */}
      <div className="capsule-pdf-page" style={PAGE_STYLE}>
        <div style={{ textAlign: 'center', marginBottom: '38px' }}>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.28em', color: '#B8933A', fontWeight: 600, marginBottom: '8px' }}>
            LAS CARTAS DE {gift.senderName.toUpperCase()}
          </p>
          <h2 style={{ fontSize: '44px', fontWeight: 500, fontStyle: 'italic', color: '#121833' }}>
            Y también...
          </h2>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '32px 36px' }}>
          {cards7to12.map((c) => (
            <div
              key={c.roman}
              style={{
                borderTop: '1px solid rgba(184, 147, 58, 0.38)',
                paddingTop: '16px',
                minHeight: '215px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
              }}
            >
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '26px', fontWeight: 600, color: '#B8933A' }}>{c.roman}</span>
                  <span style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '10px', letterSpacing: '0.2em', color: '#121833', fontWeight: 600, textTransform: 'uppercase' }}>
                    {c.title}
                  </span>
                </div>
                <p style={{ fontSize: '18px', lineHeight: 1.55, color: '#2E3247', fontStyle: 'italic' }}>
                  {c.text}
                </p>
              </div>
              {c.check && (
                <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '11px', color: '#6E7287', marginTop: '14px' }}>
                  ☐ Se cumplió
                </p>
              )}
            </div>
          ))}
        </div>

        {(gift.uva12PhotoDataUrl || memory.uva12PhotoDataUrl || memory.toastPhotoDataUrl) && (
          <div
            style={{
              marginTop: '24px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '20px',
              borderTop: '1px solid rgba(184, 147, 58, 0.3)',
              paddingTop: '18px',
            }}
          >
            {(gift.uva12PhotoDataUrl || memory.uva12PhotoDataUrl) && (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: '8px 8px 18px 8px',
                  borderRadius: '6px',
                  boxShadow: '0 6px 18px rgba(18, 24, 51, 0.14)',
                  border: '1px solid rgba(184, 147, 58, 0.25)',
                  transform: 'rotate(-1.5deg)',
                }}
              >
                <img
                  src={gift.uva12PhotoDataUrl || memory.uva12PhotoDataUrl}
                  alt="Foto extra de la campanada 12"
                  style={{ width: '150px', height: '112px', objectFit: 'cover', display: 'block', borderRadius: '3px' }}
                />
              </div>
            )}
            {memory.toastPhotoDataUrl && (
              <div
                style={{
                  backgroundColor: '#FFFFFF',
                  padding: '8px 8px 18px 8px',
                  borderRadius: '6px',
                  boxShadow: '0 6px 18px rgba(18, 24, 51, 0.14)',
                  border: '1px solid rgba(184, 147, 58, 0.25)',
                  transform: 'rotate(1.6deg)',
                }}
              >
                <img
                  src={memory.toastPhotoDataUrl}
                  alt="Última foto antes del brindis"
                  style={{ width: '150px', height: '112px', objectFit: 'cover', display: 'block', borderRadius: '3px' }}
                />
                {memory.toastPhotoCaption && (
                  <p
                    style={{
                      fontFamily: '"Caveat", cursive',
                      fontSize: '13px',
                      color: '#332718',
                      textAlign: 'center',
                      marginTop: '4px',
                      maxWidth: '150px',
                      overflow: 'hidden',
                      whiteSpace: 'nowrap',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {memory.toastPhotoCaption}
                  </p>
                )}
              </div>
            )}
            <div style={{ maxWidth: memory.toastPhotoDataUrl && (gift.uva12PhotoDataUrl || memory.uva12PhotoDataUrl) ? '220px' : '300px' }}>
              <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '9px', letterSpacing: '0.24em', color: '#B8933A', fontWeight: 600, marginBottom: '6px' }}>
                {memory.toastPhotoDataUrl ? 'RECUERDO ANTES DEL BRINDIS' : 'FOTO EXTRA · CAMPANADA 12'}
              </p>
              <p style={{ fontSize: '17px', fontStyle: 'italic', color: '#121833', lineHeight: 1.4 }}>
                Guardada a las 00:00 para comenzar nuestro 2027.
              </p>
            </div>
          </div>
        )}

        <PdfFooter pageNum={5} pair={pair} />
      </div>

      {/* ===================== PAGE 6: UN AÑO DESPUÉS ===================== */}
      <div className="capsule-pdf-page" style={PAGE_STYLE}>
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          {/* Minimalist navy constellation divider line */}
          <svg width="260" height="32" viewBox="0 0 260 32" style={{ margin: '0 auto 10px', display: 'block' }}>
            <polyline points="20,22 75,10 130,18 188,8 240,20" fill="none" stroke="#121833" strokeWidth="1" opacity="0.55" />
            <circle cx="20" cy="22" r="3" fill="#121833" />
            <circle cx="75" cy="10" r="2.5" fill="#121833" />
            <circle cx="130" cy="18" r="5" fill="#B8933A" />
            <circle cx="188" cy="8" r="2.5" fill="#121833" />
            <circle cx="240" cy="20" r="3" fill="#121833" />
          </svg>
          <p style={{ fontFamily: '"Caveat", cursive', fontSize: '36px', color: '#B8933A', marginBottom: '26px' }}>
            {pair}
          </p>
          <p style={{ fontFamily: '"Plus Jakarta Sans", sans-serif', fontSize: '11px', letterSpacing: '0.28em', color: '#B8933A', fontWeight: 600, marginBottom: '8px' }}>
            31 DE DICIEMBRE DE 2027
          </p>
          <h2 style={{ fontSize: '46px', fontWeight: 500, fontStyle: 'italic', color: '#121833', marginBottom: '8px' }}>
            Un año después
          </h2>
          <p style={{ fontSize: '19px', fontStyle: 'italic', color: '#5A5F75' }}>
            Escríbanlo juntos antes de las campanadas
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '34px', marginTop: '36px' }}>
          {[
            { roman: 'I', prompt: 'Lo mejor de nuestro 2027 fue...' },
            { roman: 'II', prompt: 'Lo que no esperábamos...' },
            { roman: 'III', prompt: 'Lo que hemos aprendido juntos...' },
            { roman: 'IV', prompt: 'Para 2028 deseamos...' },
          ].map((block) => (
            <div key={block.roman}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', marginBottom: '18px' }}>
                <span style={{ fontSize: '26px', fontWeight: 600, color: '#B8933A' }}>{block.roman}</span>
                <span style={{ fontSize: '21px', fontStyle: 'italic', color: '#121833' }}>
                  {block.prompt}
                </span>
              </div>
              <div style={{ borderBottom: '1px solid rgba(18, 24, 51, 0.2)', height: '32px' }} />
              <div style={{ borderBottom: '1px solid rgba(18, 24, 51, 0.2)', height: '34px' }} />
              <div style={{ borderBottom: '1px solid rgba(18, 24, 51, 0.2)', height: '34px' }} />
            </div>
          ))}
        </div>

        <PdfFooter pageNum={6} pair={pair} />
      </div>
    </div>
  );
}
