'use client';
import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { usePathname } from 'next/navigation';
const items = [['Volver al telón', 'inicio'], ['Explorar', 'explorar'], ['Emociones', 'emociones'], ['Sorpréndeme', 'sorprendeme'], ['Favoritos', 'favoritos']];
export default function CinematicMenu() {
    const [open, setOpen] = useState(false), button = useRef(null), panel = useRef(null), close = useRef(null), pathname = usePathname();
    useEffect(() => { setOpen(false); }, [pathname]);
    useEffect(() => { if (!open) return; const t = setTimeout(() => close.current?.focus(), 30); function key(e) { if (e.key === 'Escape') { setOpen(false); button.current?.focus(); } if (e.key === 'Tab') { const nodes = panel.current?.querySelectorAll('button,a[href]'); if (!nodes?.length) return; const first = nodes[0], last = nodes[nodes.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } } window.addEventListener('keydown', key); return () => { clearTimeout(t); window.removeEventListener('keydown', key); }; }, [open]);
    function select(e, id) { setOpen(false); if (pathname === '/') { const dest = document.getElementById(id); if (dest) { e.preventDefault(); window.dispatchEvent(new CustomEvent('velvet-section', { detail: id })); } } }
    return <><button className="menu-toggle" ref={button} aria-expanded={open} aria-controls="velvet-menu" onClick={() => setOpen(true)}><span>MENÚ</span><span aria-hidden="true">＋</span></button><div id="velvet-menu" className={`cinematic-menu ${open ? 'is-open' : ''}`} role="dialog" aria-modal={open ? 'true' : undefined} aria-label="Menú de navegación" aria-hidden={!open} inert={!open} ref={panel}><header><Link scroll={false} href="/#inicio" onClick={e => select(e, 'inicio')}>VELVET</Link><button ref={close} onClick={() => { setOpen(false); button.current?.focus(); }}>CERRAR ×</button></header><div className="menu-layout"><div className="menu-side"><span>ÍNDICE / 01—06</span><p>El universo<br />del cine.</p></div><nav aria-label="Secciones">{items.map(([label, id], i) => <Link scroll={false} key={id} href={`/#${id}`} onClick={e => select(e, id)}><span>0{i + 1}</span><strong>{label}</strong><i aria-hidden="true">↗</i></Link>)}
    <Link
  scroll={false}
  href="/#mobile"
  onClick={e => select(e, "mobile")}
>
  <span>06</span>
  <strong>VELVET Mobile</strong>
  <i aria-hidden="true">↗</i>
</Link>
</nav></div><footer>VELVET — CATÁLOGO CINEMATOGRÁFICO</footer></div></>;
}
