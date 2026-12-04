"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { QRCodeSVG } from "qrcode.react";
import MobilePhone from "./MobilePhone";
import "./mobile.css";

const APK_URL =
  "https://github.com/juliana601/Velvet_mobile/releases/latest/download/VELVET.apk";

export default function MobilePreview({ active = true }) {
  const root = useRef(null);

  useEffect(() => {
    if (!active) return;

    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.from(".vmp-copy > *", {
          opacity: 0,
          y: 35,
          stagger: 0.12,
          duration: 1,
          scrollTrigger: {
            trigger: root.current,
            start: "top 80%",
            once: true,
          },
        });

        gsap.fromTo(
          ".vmp-phone-back",
          {
            x: -35,
            y: 60,
            rotation: -18,
          },
          {
            x: 0,
            y: -30,
            rotation: -8,
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1,
            },
          }
        );

        gsap.fromTo(
          ".vmp-phone-front",
          {
            y: 90,
            rotation: 15,
          },
          {
            y: -35,
            rotation: 5,
            scrollTrigger: {
              trigger: root.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.5,
            },
          }
        );
      },
      root
    );

    return () => media.revert();
  }, [active]);

  return (
    <section
      id="mobile"
      className="vmp-section"
      ref={root}
      tabIndex={-1}
    >
      <div
        className="vmp-background-word"
        aria-hidden="true"
      >
        VELVET
      </div>

      <div className="vmp-copy">
        <p className="eyebrow">
          <i /> 05 / MÁS ALLÁ DE LA PANTALLA
        </p>

        <h2>
          El cine
          <br />
          continúa
          <em> contigo.</em>
        </h2>

        <span className="vmp-subtitle">
          VELVET MOBILE — THE EXPERIENCE
        </span>

        <p className="vmp-description">
          Descubre nuevas historias, construye tu
          colección cinematográfica y acompaña a
          Violeta en un misterio que comienza
          antes de la función.
        </p>

        <Link
          href="/mobile"
          className="vmp-explore"
        >
          Explorar VELVET Mobile
          <span aria-hidden="true">↗</span>
        </Link>

        <div className="vmp-download-area">
          <div className="vmp-qr">
            <QRCodeSVG
              value={APK_URL}
              size={110}
              bgColor="#F3ECDD"
              fgColor="#090909"
              level="H"
              marginSize={4}
              title="Descargar VELVET Mobile"
            />
          </div>

          <div>
            <span>EL CINE EN TUS MANOS</span>

            <a href={APK_URL}>
              Descargar para Android ↘
            </a>

            <small>
              Escanea el código o descarga el APK.
            </small>
          </div>
        </div>
      </div>

      <div className="vmp-visual">
        <div className="vmp-orbit vmp-orbit-one" />
        <div className="vmp-orbit vmp-orbit-two" />

        <MobilePhone
          image="/mobile/game.png"
          alt="Videojuego El asiento perdido"
          className="vmp-phone-back"
        />

        <MobilePhone
          image="/mobile/welcome.png"
          alt="Bienvenida de VELVET Mobile"
          className="vmp-phone-front"
        />

        <span className="vmp-visual-label">
          CINEMA / ARCADE / MOBILE
        </span>
      </div>
    </section>
  );
}