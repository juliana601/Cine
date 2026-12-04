"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import MobilePhone from "./MobilePhone";
import MobileDownload from "./MobileDownload";
import "./mobile.css";

export default function MobileExperience() {
  const root = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);

    const media = gsap.matchMedia();

    media.add(
      "(prefers-reduced-motion: no-preference)",
      () => {
        gsap.from(".vm-hero-copy > *", {
          opacity: 0,
          y: 45,
          duration: 1.2,
          stagger: 0.15,
          ease: "power3.out",
        });

        gsap.from(".vm-hero-phones .vm-phone", {
          opacity: 0,
          y: 100,
          duration: 1.6,
          stagger: 0.2,
          ease: "power3.out",
        });

        gsap.to(".vm-hero-phones", {
          y: 100,
          scale: 0.85,
          scrollTrigger: {
            trigger: ".vm-hero",
            start: "top top",
            end: "bottom top",
            scrub: 1,
          },
        });

        gsap.utils.toArray(".vm-reveal").forEach(
          (element) => {
            gsap.from(element, {
              opacity: 0,
              y: 65,
              duration: 1.1,
              ease: "power3.out",
              scrollTrigger: {
                trigger: element,
                start: "top 88%",
                once: true,
              },
            });
          }
        );

        gsap.utils
          .toArray(".vm-feature-phone")
          .forEach((element) => {
            gsap.fromTo(
              element,
              {
                rotationY: -15,
                y: 50,
              },
              {
                rotationY: 10,
                y: -50,
                scrollTrigger: {
                  trigger: element.parentElement,
                  start: "top bottom",
                  end: "bottom top",
                  scrub: 1.5,
                },
              }
            );
          });

        gsap.from(".vm-download", {
          opacity: 0,
          y: 45,
          duration: 1.2,
          scrollTrigger: {
            trigger: ".vm-download",
            start: "top 90%",
            once: true,
          },
        });
      },
      root
    );

    return () => media.revert();
  }, []);

  function handlePointer(event) {
    if (
      event.pointerType === "touch" ||
      window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches
    ) {
      return;
    }

    const bounds =
      event.currentTarget.getBoundingClientRect();

    const x =
      (event.clientX - bounds.left) /
        bounds.width -
      0.5;

    const y =
      (event.clientY - bounds.top) /
        bounds.height -
      0.5;

    gsap.to(stage.current, {
      rotationY: x * 12,
      rotationX: y * -10,
      duration: 0.8,
      ease: "power3.out",
      overwrite: "auto",
    });
  }

  function resetPointer() {
    if (!stage.current) return;

    gsap.to(stage.current, {
      rotationX: 0,
      rotationY: 0,
      duration: 0.8,
      overwrite: "auto",
    });
  }

  return (
    <main className="vm-page" ref={root}>
      <section className="vm-hero">
        <div className="vm-hero-glow" />

        <div className="vm-topbar">
          <Link href="/#explorar">
            ← VOLVER AL CINE
          </Link>

          <span>VELVET / MOBILE EXPERIENCE</span>
        </div>

        <div className="vm-hero-copy">
          <span className="vm-eyebrow">
            01 / UNA NUEVA EXPERIENCIA
          </span>

          <h1>
            VELVET
            <em>Mobile</em>
          </h1>

          <p>
            El cine no termina cuando cae el telón.
          </p>
        </div>

        <div
          className="vm-stage"
          onPointerMove={handlePointer}
          onPointerLeave={resetPointer}
        >
          <div className="vm-stage-inner" ref={stage}>
            <div className="vm-hero-phones">
              <MobilePhone
                image="/mobile/catalog.png"
                alt="Catálogo de VELVET Mobile"
                className="vm-phone-left"
              />

              <MobilePhone
                image="/mobile/welcome.png"
                alt="Bienvenida cinematográfica de VELVET"
                className="vm-phone-center"
              />

              <MobilePhone
                image="/mobile/game.png"
                alt="Videojuego El asiento perdido"
                className="vm-phone-right"
              />
            </div>
          </div>
        </div>

        <div className="vm-hero-bottom">
          <a href="#descargar">
            DESCUBRE VELVET MOBILE ↘
          </a>

          <span>DESPLAZA PARA EXPLORAR</span>
        </div>
      </section>

      <section className="vm-feature vm-catalog">
        <div className="vm-feature-copy vm-reveal">
          <span className="vm-eyebrow">
            02 / EL CATÁLOGO
          </span>

          <h2>
            Descubre
            <em> historias.</em>
          </h2>

          <p>
            Explora un universo cinematográfico
            diseñado para quienes disfrutan descubrir
            nuevas historias.
          </p>

          <div className="vm-feature-list">
            <div>
              <span>01</span>
              Explora películas y géneros.
            </div>

            <div>
              <span>02</span>
              Descubre tráilers y detalles.
            </div>

            <div>
              <span>03</span>
              Construye tu colección de favoritos.
            </div>
          </div>
        </div>

        <div className="vm-feature-visual">
          <span className="vm-background-word">
            CINEMA
          </span>

          <MobilePhone
            image="/mobile/catalog.png"
            alt="Exploración del catálogo cinematográfico"
            className="vm-feature-phone"
          />
        </div>
      </section>

      <section className="vm-feature vm-game">
        <div className="vm-feature-visual">
          <span className="vm-background-word">
            ARCADE
          </span>

          <MobilePhone
            image="/mobile/game.png"
            alt="Violeta investigando dentro del cine"
            className="vm-feature-phone"
          />
        </div>

        <div className="vm-feature-copy vm-reveal">
          <span className="vm-eyebrow">
            03 / ANTES DE LA FUNCIÓN
          </span>

          <h2>
            El asiento
            <em> perdido.</em>
          </h2>

          <p>
            La función está a punto de comenzar,
            pero Violeta tiene un misterio por resolver.
            Explora la sala, conversa con sus personajes
            y descubre las pistas ocultas.
          </p>

          <div className="vm-game-tags">
            <span>PIXEL ART</span>
            <span>MISTERIO</span>
            <span>EXPLORACIÓN</span>
          </div>

          <small>
            Una experiencia interactiva exclusiva
            de VELVET Mobile.
          </small>
        </div>
      </section>

      <MobileDownload />

      <footer className="vm-footer">
        <img
          src="/mobile/logo.png"
          alt="VELVET"
          width={55}
          height={55}
        />

        <span>
          VELVET — EL ARTE DE MIRAR
        </span>

        <Link href="/">VOLVER AL CINE ↗</Link>
      </footer>
    </main>
  );
}