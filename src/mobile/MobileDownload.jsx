"use client";

import { QRCodeSVG } from "qrcode.react";

const APK_URL =
  "https://github.com/juliana601/Velvet_mobile/releases/latest/download/VELVET.apk";

export default function MobileDownload() {
  return (
    <section
      className="vm-download"
      id="descargar"
    >
      <div className="vm-download-copy">
        <span className="vm-eyebrow">
          04 / TU PRÓXIMA FUNCIÓN
        </span>

        <h2>
          El cine continúa
          <em> contigo.</em>
        </h2>

        <p>
          Descarga VELVET Mobile y lleva contigo
          una nueva forma de descubrir el cine.
        </p>

        <a
          href={APK_URL}
          className="vm-download-button"
        >
          Descargar para Android
          <span aria-hidden="true">↘</span>
        </a>

        <small>
          Android · APK · Descarga gratuita
        </small>
      </div>

      <div className="vm-qr-container">
        <div className="vm-qr">
          <QRCodeSVG
            value={APK_URL}
            size={200}
            bgColor="#F3ECDD"
            fgColor="#090909"
            level="H"
            marginSize={4}
            title="Descargar VELVET Mobile"
          />
        </div>

        <span>ESCANEA PARA DESCARGAR</span>

        <p>
          Abre la cámara de tu celular y
          escanea el código.
        </p>
      </div>
    </section>
  );
}