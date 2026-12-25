import { useEffect, useId, useRef, useState } from "react";
import { FreeMode } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/free-mode";
import content from "../../shared/content.js";

function assetUrl(path) {
  if (!path || /^(https?:|data:|blob:)/.test(path)) return path;
  return `${import.meta.env.BASE_URL}${path.replace(/^\/+/, "")}`;
}

const HERO_POSTER = {
  src: assetUrl("/media/hero-poster.jpg"),
  width: 1920,
  height: 1080,
};

const ROOM = {
  src: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cocktail-Bar_%28Kleines_Phi%29_in_Hamburg.jpg/1280px-Cocktail-Bar_%28Kleines_Phi%29_in_Hamburg.jpg",
};

const GALLERY = [
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/8/85/Beach-Please-2022-crowd-stage-lights-night-performance.jpg/1280px-Beach-Please-2022-crowd-stage-lights-night-performance.jpg",
    alt: "Festival crowd under stage lights",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/1/14/Rob_Bourdon_HQ.jpg/1280px-Rob_Bourdon_HQ.jpg",
    alt: "Stage kit lit from behind in haze",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/f/f6/Energetic_guitarist_performs_on_stage_during_a_lively_music_festival_at_night%2C_surrounded_by_vibrant_lights_and_excited_fans.jpg/1280px-Energetic_guitarist_performs_on_stage_during_a_lively_music_festival_at_night%2C_surrounded_by_vibrant_lights_and_excited_fans.jpg",
    alt: "Performer on stage in red light",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/d1/Lights_%282011-04-24_by_Ian_T._McFarland%29.jpg/1280px-Lights_%282011-04-24_by_Ian_T._McFarland%29.jpg",
    alt: "Silhouettes on a red-lit stage",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/d/dc/Cocktail-Bar_%28Kleines_Phi%29_in_Hamburg.jpg/1280px-Cocktail-Bar_%28Kleines_Phi%29_in_Hamburg.jpg",
    alt: "Night venue bar and lights",
  },
  {
    src: "https://upload.wikimedia.org/wikipedia/commons/thumb/e/ee/Football_ultras.jpg/1280px-Football_ultras.jpg",
    alt: "Crowd silhouettes in flare smoke",
  },
];

const PAST = GALLERY.concat(GALLERY.slice(0, 3));

export default function App() {
  const [page, setPage] = useState(content);
  const [menu, setMenu] = useState(false);
  const helpId = useId();
  const pastRef = useRef(null);
  const pastSwiperRef = useRef(null);
  const pastCursorRef = useRef(null);

  useEffect(() => {
    let gone = false;
    fetch("/api/page")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!gone && data?.page) setPage(data);
      })
      .catch(() => {});
    return () => {
      gone = true;
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
    if (!menu) return () => {
      document.body.style.overflow = "";
    };
    const onKey = (event) => {
      if (event.key === "Escape") setMenu(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [menu]);

  useEffect(() => {
    const el = pastRef.current;
    const cursor = pastCursorRef.current;
    if (!el || !cursor) return undefined;

    let hovering = false;

    function placeCursor(x, y) {
      cursor.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    }

    function showCursor() {
      if (hovering) return;
      hovering = true;
      cursor.classList.add("is-visible");
      el.classList.add("has-custom-cursor");
    }

    function hideCursor() {
      hovering = false;
      cursor.classList.remove("is-visible");
      el.classList.remove("has-custom-cursor", "is-dragging");
    }

    function onPointerEnter(event) {
      if (event.pointerType !== "mouse") return;
      showCursor();
      placeCursor(event.clientX, event.clientY);
    }

    function onPointerLeave() {
      hideCursor();
    }

    function onPointerDown(event) {
      if (event.pointerType !== "mouse") return;
      el.classList.add("is-dragging");
      showCursor();
      placeCursor(event.clientX, event.clientY);
    }

    function onPointerMove(event) {
      if (event.pointerType !== "mouse") return;
      showCursor();
      placeCursor(event.clientX, event.clientY);
    }

    function onPointerUp() {
      el.classList.remove("is-dragging");
    }

    el.addEventListener("pointerenter", onPointerEnter);
    el.addEventListener("pointerleave", onPointerLeave);
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerUp);

    return () => {
      el.removeEventListener("pointerenter", onPointerEnter);
      el.removeEventListener("pointerleave", onPointerLeave);
      el.removeEventListener("pointerdown", onPointerDown);
      el.removeEventListener("pointermove", onPointerMove);
      el.removeEventListener("pointerup", onPointerUp);
      el.removeEventListener("pointercancel", onPointerUp);
    };
  }, []);

  function closeMenu() {
    setMenu(false);
  }

  function scrollPast(dir) {
    const swiper = pastSwiperRef.current;
    if (!swiper) return;
    if (dir < 0) swiper.slidePrev();
    else swiper.slideNext();
  }

  const galleryCols = [
    GALLERY.filter((_, i) => i % 3 === 0),
    GALLERY.filter((_, i) => i % 3 === 1),
    GALLERY.filter((_, i) => i % 3 === 2),
  ];

  return (
    <div className="site">
      <a className="skip" href="#lineup">Skip to the lineup</a>

      <aside id="mobile-nav" className={menu ? "sidemenu is-open" : "sidemenu"} aria-hidden={!menu}>
        <nav className="sidemenu__links" aria-label="Mobile">
          <a href="#top" onClick={closeMenu}>Home</a>
          <a href="#lineup" onClick={closeMenu}>Lineup</a>
          <a href="#moments" onClick={closeMenu}>Past nights</a>
          <a href="#gallery" onClick={closeMenu}>Gallery</a>
          <a href="#ask" onClick={closeMenu}>Tickets</a>
          <a href="https://www.instagram.com/velvetluxe__events/" target="_blank" rel="noreferrer" onClick={closeMenu}>Instagram</a>
        </nav>
      </aside>

      <div className="mob_nav">
        <a className="wordmark" href="#top">Velvet Luxe</a>
        <button
          className={menu ? "hamburger is-open" : "hamburger"}
          type="button"
          aria-expanded={menu}
          aria-controls="mobile-nav"
          aria-label={menu ? "Close menu" : "Open menu"}
          onClick={() => setMenu((open) => !open)}
        >
          <span />
          <span />
          <span />
        </button>
      </div>

      <nav className="ti-nav" id="site-nav" aria-label="Pages">
        <a href="#lineup">Lineup</a>
        <a href="#night">The night</a>
        <a className="ti-nav__logo wordmark" href="#top">Velvet Luxe</a>
        <a href="#moments">Past nights</a>
        <a href="#ask">Tickets</a>
      </nav>

      <main>
        <Hero page={page.page} />

        <div className="marquee" aria-label="Event ticker">
          <div className="marquee__track">
            <span>{page.page.marquee}</span>
            <span aria-hidden="true">{page.page.marquee}</span>
          </div>
        </div>

        <section className="block" id="lineup">
          <div className="container">
            <header className="head">
              <span className="kicker">New experiences</span>
              <h2>Upcoming show</h2>
              <p className="lead">One night. The full Velvet Vibes 2027 bill.</p>
            </header>
            <ol className="shows">
              {page.nights.map((act) => (
                <li className="show" key={act.title}>
                  <div>
                    <h3 className="show__name">{act.title}</h3>
                    <p className="show__meta">{act.place} · {act.when}</p>
                  </div>
                  <span className="show__tag">{act.note}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="manifesto" id="ready">
          <div className="container">
            <h2 className="manifesto__title">Velvet Vibes 2027: a new year takes over</h2>
            <p className="lead">
              Live music, celebrity performances, DJ beats, and unlimited festive vibes at Concord Event Center.
            </p>
            <div className="actions">
              <a className="btn" href="#ask">Get ready</a>
              <a className="btn btn--quiet" href="#lineup">See the lineup</a>
            </div>
          </div>
        </section>

        <section className="block" id="night">
          <div className="container split">
            <div
              className="split__visual"
              style={{ backgroundImage: `url(${ROOM.src})` }}
              role="img"
              aria-label="A night venue interior, stand-in until Velvet Luxe photos arrive"
            />
            <div className="split__copy">
              <header className="head">
                <span className="kicker">Who we are</span>
                <h2>Were you there?</h2>
              </header>
              <p className="lead">
                Velvet Luxe Events builds celebration nights for Charlotte. Velvet Vibes 2027 is New Year’s Eve at Concord Event Center — doors at 7 PM on 31 December 2026.
              </p>
              <div className="actions">
                <a className="btn btn--quiet" href="#ask">Book tickets</a>
              </div>
            </div>
          </div>
        </section>

        <section className="moments" id="moments">
          <div className="container moments__intro">
            <span className="kicker">Create · Elevate · Celebrate</span>
            <h2>Past nights</h2>
            <p className="lead">
              Rooms we have filled before. Replace these frames with Velvet Luxe photos when you have them.
            </p>
          </div>
          <div className="past">
            <div className="past__track" ref={pastRef} aria-label="Past night photos">
              <Swiper
                className="past__swiper"
                modules={[FreeMode]}
                slidesPerView="auto"
                spaceBetween={16}
                centeredSlides
                grabCursor={false}
                freeMode={{
                  enabled: true,
                  momentum: true,
                  momentumRatio: 1.05,
                  momentumVelocityRatio: 1.1,
                  momentumBounce: true,
                  momentumBounceRatio: 0.8,
                  sticky: false,
                }}
                speed={650}
                resistanceRatio={0.65}
                onSwiper={(swiper) => {
                  pastSwiperRef.current = swiper;
                }}
              >
                {PAST.map((shot, i) => (
                  <SwiperSlide key={`${shot.src}-${i}`} className="past__slide">
                    <figure className="past__item" data-slot={`past-${i}`} data-alt="Velvet Luxe night photo">
                      <img src={shot.src} alt={shot.alt} loading="lazy" draggable={false} />
                    </figure>
                  </SwiperSlide>
                ))}
              </Swiper>
            </div>
            <div className="past__cursor" ref={pastCursorRef} aria-hidden="true">
              <svg viewBox="0 0 48 48" width="48" height="48" fill="none">
                <circle cx="24" cy="24" r="24" fill="currentColor" />
                <path d="M18.5 16.5 12 24l6.5 7.5" stroke="#111" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M29.5 16.5 36 24l-6.5 7.5" stroke="#111" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <button className="past__nav past__nav--prev" type="button" onClick={() => scrollPast(-1)}>Prev</button>
            <button className="past__nav past__nav--next" type="button" onClick={() => scrollPast(1)}>Next</button>
          </div>
        </section>

        <section className="gallery" id="gallery">
          <div className="container">
            <header className="head gallery__head">
              <h2>Nights captured</h2>
              <p className="lead">
                A photo wall of the room, the stage, and the crowd. Drop your Instagram stills into these slots.
              </p>
            </header>
          </div>
          <div className="gallery__row">
            {galleryCols.map((col, colIndex) => (
              <div className="gallery__col" key={`col-${colIndex}`}>
                {col.map((shot, i) => (
                  <figure key={`${colIndex}-${i}`} data-slot={`gallery-${colIndex}-${i}`} data-alt="Velvet Luxe gallery photo">
                    <img src={shot.src} alt={shot.alt} loading="lazy" />
                  </figure>
                ))}
              </div>
            ))}
          </div>
        </section>

        <section className="block" id="plan">
          <div className="container">
            <header className="head">
              <span className="kicker">Night plan</span>
              <h2>How the night runs</h2>
            </header>
            <div className="faq">
              {page.order.map((row) => (
                <article key={row.room}>
                  <h3>{row.room} · {row.when}</h3>
                  <p>{row.note}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="block" id="questions">
          <div className="container grid-12">
            <header className="span-5 head">
              <span className="kicker">Before you book</span>
              <h2>Questions</h2>
            </header>
            <div className="span-7 faq">
              {page.questions.map((item) => (
                <article key={item.q}>
                  <h3>{item.q}</h3>
                  <p>{item.a}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <Ask nights={page.nights} helpId={helpId} page={page.page} />
      </main>

      <footer className="footer">
        <div className="container footer__inner">
          <div className="footer__top">
            <div className="footer__intro">
              <p className="footer__brand wordmark">Velvet Luxe</p>
              <p className="footer__line">This isn’t just a party. It’s beyond.</p>
            </div>
            <div className="footer__aside">
              <p className="footer__show">
                <span>Velvet Vibes 2027</span>
                <span>31 December 2026 · Charlotte, NC</span>
              </p>
              <a className="btn" href="#ask">Book tickets</a>
            </div>
          </div>
          <nav className="footer__nav" aria-label="Footer">
            <a href="#lineup">Lineup</a>
            <a href="#moments">Past nights</a>
            <a href="#gallery">Gallery</a>
            <a href="#ask">Tickets</a>
            <a href="https://www.instagram.com/velvetluxe__events/" target="_blank" rel="noreferrer">Instagram</a>
          </nav>
          <p className="credits" data-credits>
            Photographs: <a href="https://commons.wikimedia.org/wiki/File:Beach-Please-2022-crowd-stage-lights-night-performance.jpg">PinkBeachPlanet</a>;
            {" "}
            <a href="https://commons.wikimedia.org/wiki/File:Rob_Bourdon_HQ.jpg">Rickard Laurin</a>;
            {" "}
            <a href="https://commons.wikimedia.org/wiki/File:Energetic_guitarist_performs_on_stage_during_a_lively_music_festival_at_night,_surrounded_by_vibrant_lights_and_excited_fans.jpg">Shixart1985</a>;
            {" "}
            <a href="https://commons.wikimedia.org/wiki/File:Lights_(2011-04-24_by_Ian_T._McFarland).jpg">Ian T. McFarland</a>;
            {" "}
            <a href="https://commons.wikimedia.org/wiki/File:Cocktail-Bar_(Kleines_Phi)_in_Hamburg.jpg">Achim Schleuning</a>;
            {" "}
            <a href="https://commons.wikimedia.org/wiki/File:Football_ultras.jpg">Biso</a>.
          </p>
        </div>
      </footer>
    </div>
  );
}

function Hero({ page }) {
  const videoRef = useRef(null);
  const [ready, setReady] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 768px)").matches : false
  );

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const onChange = (event) => setIsMobile(event.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const videoSrc = isMobile ? assetUrl("/media/hero-mobile.mp4") : assetUrl(page.video);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mark = () => {
      setReady(true);
      if (reduce) {
        video.pause();
        return;
      }
      video.play().catch(() => {});
    };
    const fail = () => setReady(false);
    video.addEventListener("canplay", mark);
    video.addEventListener("loadeddata", mark);
    video.addEventListener("error", fail);
    if (video.readyState >= 2) mark();
    return () => {
      video.removeEventListener("canplay", mark);
      video.removeEventListener("loadeddata", mark);
      video.removeEventListener("error", fail);
    };
  }, [videoSrc]);

  return (
    <section className="hero" id="top" aria-label="Velvet Vibes 2027">
      <div className="hero__media">
        <img
          src={HERO_POSTER.src}
          width={HERO_POSTER.width}
          height={HERO_POSTER.height}
          alt=""
          fetchPriority="high"
        />
        <video
          ref={videoRef}
          className={ready ? "is-on" : ""}
          src={videoSrc}
          muted
          loop
          playsInline
          autoPlay
          preload="auto"
          poster={HERO_POSTER.src}
        />
        <div className="hero__scrim" />
      </div>
      <div className="hero__copy">
        <div className="container">
          <p className="hero__kicker">Charlotte New Year</p>
          <h1>{page.title}</h1>
          <p className="lead">{page.line}</p>
          <p className="hero__facts">
            {[page.when, page.doors, page.place].filter(Boolean).join(" · ")}
          </p>
          <div className="actions">
            <a className="btn" href="#ask">Get ready</a>
            <a className="btn btn--quiet" href="#lineup">Upcoming show</a>
          </div>
        </div>
      </div>
    </section>
  );
}

function Ask({ nights, helpId, page }) {
  const [help, setHelp] = useState("");
  const [tone, setTone] = useState("");
  const [busy, setBusy] = useState(false);

  function onSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const email = String(data.get("email") || "");
    const name = String(data.get("name") || "").trim();
    const emailInput = form.querySelector("#email");
    if (!name || !emailInput.checkValidity()) {
      emailInput.setAttribute("aria-invalid", "true");
      emailInput.setAttribute("aria-describedby", helpId);
      setTone("bad");
      setHelp("Write your name and a full email, like name@example.com.");
      emailInput.focus();
      return;
    }
    emailInput.removeAttribute("aria-invalid");
    setBusy(true);
    setTone("");
    setHelp("");
    fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name,
        email,
        night: data.get("night"),
        note: data.get("note"),
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error("bad");
        setTone("ok");
        setHelp(`Sent. The reply goes to ${email.trim()}.`);
        form.reset();
      })
      .catch(() => {
        setTone("bad");
        setHelp("That did not go through. Try again in a minute.");
      })
      .finally(() => setBusy(false));
  }

  return (
    <section className="block ask" id="ask">
      <div className="container ask__layout">
        <header className="ask__intro head">
          <span className="kicker">Tickets</span>
          <h2>Book {page.title}</h2>
          <p className="lead">
            Leave your details. We reply with how to get tickets for Concord Event Center on 31 December 2026.
          </p>
          <ul className="ask__facts">
            {page.when ? <li>{page.when}</li> : null}
            {page.doors ? <li>{page.doors}</li> : null}
            {page.place ? <li>{page.place}</li> : null}
          </ul>
        </header>
        <form className="ask-form" onSubmit={onSubmit} noValidate>
          <div className="ask-form__row">
            <label className="field">
              <span>Name</span>
              <input id="name" name="name" type="text" autoComplete="name" required placeholder="Your full name" />
            </label>
            <label className="field">
              <span>Email</span>
              <input id="email" name="email" type="email" autoComplete="email" required placeholder="name@email.com" />
            </label>
          </div>
          <label className="field">
            <span>Guest preference</span>
            <div className="field__select">
              <select id="night" name="night" defaultValue="Full night">
                <option value="Full night">Full night</option>
                {nights.map((night) => (
                  <option key={night.title} value={night.title}>{night.title}</option>
                ))}
              </select>
            </div>
          </label>
          <label className="field">
            <span>Note</span>
            <textarea id="note" name="note" rows="4" placeholder="Party size or anything we should know" />
          </label>
          <button className="btn ask-form__submit" type="submit" disabled={busy} aria-busy={busy}>
            {busy ? "Sending" : "Request tickets"}
          </button>
          <p className={tone ? `help ${tone}` : "help"} id={helpId} aria-live="polite">
            {help || "We never share your email. A ticket link can replace this form later."}
          </p>
        </form>
      </div>
    </section>
  );
}
