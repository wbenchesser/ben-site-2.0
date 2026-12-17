import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import './ChristmasPage.css';

const presenter = 'Band Called Sandwich Presents:';
const albumTitle = "Season's Eatings";

const artwork = `${process.env.PUBLIC_URL || ''}/images/christmas`;

const icingPink = '#ef7f74';

// Temporary SoundCloud recordings until the album is uploaded.
const tracks = [
  { title: 'Santa Baby', url: 'https://soundcloud.com/michaelbuble/michael-bubl-its-beginning-to' },
  { title: 'Blue Christmas', url: 'https://soundcloud.com/goldfinger-official/santa-claus-is-coming-to-town' },
  { title: 'Melania Xmas ft. Bailey', url: 'https://soundcloud.com/goldfinger-official/rudolph-the-red-nosed-reindeer' },
  { title: 'Christmas Presents', url: 'https://soundcloud.com/prodmusic-producoes-musicais/jingle-bells' },
  { title: 'Baby, It’s Cold Outside', url: 'https://soundcloud.com/michaelbuble/michael-bubl-its-beginning-to' },
  { title: 'Snowbank Blues', url: 'https://soundcloud.com/goldfinger-official/santa-claus-is-coming-to-town' },
  { title: 'Exit Music (for a Christmas Film) ft. Aidan', url: 'https://soundcloud.com/goldfinger-official/rudolph-the-red-nosed-reindeer' },
  { title: 'Last Christmas ft. Bailey', url: 'https://soundcloud.com/prodmusic-producoes-musicais/jingle-bells' },
];

export default function ChristmasPage() {
  const [opened, setOpened] = useState(false);
  const [cut, setCut] = useState(0);
  const [selectedTrack, setSelectedTrack] = useState(0);
  const gesture = useRef(null);
  const heading = useRef(null);
  const stage = useRef(null);
  const sealedBounds = useRef(null);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = `${presenter} ${albumTitle}`;
    return () => { document.title = previousTitle; };
  }, []);

  useEffect(() => {
    if (opened) heading.current?.focus({ preventScroll: true });
  }, [opened]);

  function openPackage() {
    sealedBounds.current = stage.current.getBoundingClientRect();
    gesture.current = null;
    setCut(1);
    setOpened(true);
  }

  useLayoutEffect(() => {
    if (!opened) return;
    const element = stage.current;
    const from = sealedBounds.current;
    const to = element.getBoundingClientRect();
    if (!to.width || !element.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    // Start at the sealed package's screen position before painting the opened layout.
    const dx = from.left - to.left;
    const dy = from.top - to.top;
    const start = `translate(${dx}px, ${dy}px) scale(${from.width / to.width})`;
    const motion = element.animate([
      { transform: start, offset: 0 },
      { transform: start, offset: 0.22, easing: 'cubic-bezier(.3,0,.15,1)' },
      { transform: 'none' },
    ], { duration: 1400 });
    return () => motion.cancel();
  }, [opened]);

  function startCut(event) {
    if (gesture.current || !event.isPrimary || event.button !== 0) return;
    const { top, height } = event.currentTarget.getBoundingClientRect();
    if (event.clientY > top + height * 0.3) return;
    gesture.current = { id: event.pointerId, x: event.clientX, y: event.clientY, top, height };
    event.currentTarget.setPointerCapture(event.pointerId);
    setCut(0.01);
  }

  function cancelCut(event) {
    if (gesture.current?.id !== event.pointerId) return;
    gesture.current = null;
    setCut(0);
  }

  function moveCut(event) {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    if (active.complete) return;
    if (Math.abs(event.clientX - active.x) > 48) {
      cancelCut(event);
      return;
    }
    const progress = Math.max(0.01, (event.clientY - active.y) / (active.height * 0.65));
    active.complete = progress >= 1 || (event.clientY >= active.top + active.height * 0.9 && progress >= 0.8);
    setCut(active.complete ? 1 : progress);
  }

  function finishCut(event) {
    const active = gesture.current;
    if (!active || active.id !== event.pointerId) return;
    if (active.complete) openPackage();
    else cancelCut(event);
  }

  const track = tracks[selectedTrack];
  const playerUrl = new URL('https://w.soundcloud.com/player/');
  playerUrl.search = new URLSearchParams({
    url: track.url,
    auto_play: 'false',
    color: icingPink,
    show_artwork: 'false',
    hide_related: 'true',
    show_comments: 'false',
    show_reposts: 'false',
  });

  return (
    <main style={{ '--icing-pink': icingPink }} className={`christmas${opened ? ' christmas--opened' : ''}`}>
      {opened && (
        <h1 ref={heading} tabIndex={-1} aria-label={`${presenter} ${albumTitle}`}>
          <img className="christmas-cookie" src={`${artwork}/gingerbread-left.png`} alt="" width="173" height="217" />
          <span className="christmas-lettering">
            <img src={`${artwork}/presenter.png`} alt="" width="360" height="25" />
            <img src={`${artwork}/title.png`} alt="" width="256" height="99" />
          </span>
          <img className="christmas-cookie" src={`${artwork}/gingerbread-right.png`} alt="" width="168" height="217" />
        </h1>
      )}
      <div className="christmas-keepsakes">
        <div className="christmas-stage" ref={stage}>
          {opened && (
            <div className="christmas-record" aria-hidden="true">
              <div className="christmas-record-float">
                <div className="christmas-disc" />
              </div>
            </div>
          )}
          <div className="christmas-mailer-exit" aria-hidden={opened || undefined}>
            <div className={`christmas-mailer${cut && !opened ? ' christmas-mailer--cutting' : ''}`}>
              <div className="christmas-mailer-fold" aria-hidden="true" />
              <img className="christmas-stamp" src={`${artwork}/cup-stamp.png`} alt="" width="78" height="97" />
              <div className="christmas-address">
                <img className="christmas-address-love" src={`${artwork}/envelope-love.png`} alt="with love" width="110" height="32" />
                <img src={`${artwork}/envelope-sender.png`} alt="from BAND CALLED SANDWICH" width="390" height="32" />
              </div>
              <div className="christmas-seam" aria-hidden="true" style={{ '--cut': cut }} />
              {!opened && (
                <div
                  className="christmas-cut"
                  role="button"
                  tabIndex={0}
                  aria-label="Open Christmas package"
                  aria-describedby="christmas-instructions"
                  onPointerDown={startCut}
                  onPointerMove={moveCut}
                  onPointerUp={finishCut}
                  onPointerCancel={cancelCut}
                  onLostPointerCapture={cancelCut}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      openPackage();
                    }
                  }}
                  onClick={(event) => {
                    if (event.detail === 0) openPackage();
                  }}
                />
              )}
            </div>
          </div>
        </div>
        {opened && (
          <figure className="christmas-polaroid">
            <img src={`${artwork}/cookie-print-white.webp`}
              alt="The Season’s Eatings cookies and two gingerbread figures on a white background."
              width="420" height="420" />
            <figcaption><time dateTime="2026-12-17">12/17/26</time></figcaption>
          </figure>
        )}
      </div>
      {opened && (
        <p className="christmas-credits">
          <span className="christmas-postmark" aria-hidden="true">
            <img src={`${artwork}/tree-stamp.png`} alt="" width="26" height="26" />
          </span>
          Featuring vocals from Bailey McCowan and Aidan Maguire, with additional production assistance from Kyle Bublic,
          Quinn Curtis, Audrey Dezern, and William Chesser. If you have a fraction of the fun listening
          that we had making it, you’re in for a great time. We hope you enjoy it.
          <span className="christmas-credits-close">
            Made with Christmas spirit by Rachel Kripner and Ben Chesser.
          </span>
        </p>
      )}
      {opened ? (
        <section className="christmas-tracks" aria-labelledby="christmas-track-heading">
          <h2 id="christmas-track-heading"><img src={`${artwork}/track-heading.png`} alt="Track list" width="153" height="31" /></h2>
          <ol role="list">
            {tracks.map((entry, index) => (
              <li key={entry.title}>
                <button
                  type="button"
                  className="christmas-track-name"
                  aria-current={index === selectedTrack ? 'true' : undefined}
                  onClick={() => setSelectedTrack(index)}
                >
                  <img src={`${artwork}/number-${index + 1}.png`} alt="" />
                  <img src={`${artwork}/track-${index + 1}.png`} alt={entry.title} />
                </button>
              </li>
            ))}
          </ol>
          <iframe key={track.title} title={`SoundCloud player — ${track.title}`} src={playerUrl.href} allow="autoplay" />
          <a className="christmas-soundcloud" href={track.url}>Listen on SoundCloud ↗</a>
        </section>
      ) : (
        <p id="christmas-instructions">Swipe down the dotted edge to open</p>
      )}
    </main>
  );
}
