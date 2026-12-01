'use client';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import CatalogHome from './CatalogHome';

// Mantiene el mismo Canvas durante la navegación interna. No se monta en una ficha directa.
export default function PersistentCatalog({children}) {
 const pathname=usePathname();
 const active=pathname==='/';
 const [visited,setVisited]=useState(active);
 useEffect(()=>{if(active){setVisited(true);document.title='VELVET';}},[active]);
 return <>
  {(active||visited)&&<div className={active?'catalog-route':'catalog-route catalog-route-hidden'} inert={!active} aria-hidden={!active}>
   <CatalogHome active={active}/>
  </div>}
  {children}
 </>;
}
