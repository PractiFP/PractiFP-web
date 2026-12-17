// Mapa con una sola ubicación. Con `onElegir`, el marcador se coloca pulsando en el mapa o arrastrándolo.
import { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap, useMapEvents } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { marcador, CAPA_OSM, CENTRO_ESPANA, OPCIONES_ZOOM } from './marcador.js';

const ZOOM = 14;
const elegirPunto = (onElegir, { lat, lng }) => onElegir(Number(lat.toFixed(6)), Number(lng.toFixed(6)));

function AlPulsar({ onElegir }) {
  useMapEvents({ click: (e) => elegirPunto(onElegir, e.latlng) });
  return null;
}

function Centrar({ posicion, zoom }) {
  const mapa = useMap();
  useEffect(() => { if (posicion) mapa.setView(posicion, Math.max(mapa.getZoom(), zoom)); }, [posicion?.[0], posicion?.[1]]); // eslint-disable-line react-hooks/exhaustive-deps
  return null;
}

export default function MapaUbicacion({ latitud, longitud, onElegir, alto = 260, zoom = ZOOM }) {
  const valida = Number.isFinite(latitud) && Number.isFinite(longitud) && Math.abs(latitud) <= 90 && Math.abs(longitud) <= 180;
  const posicion = valida ? [latitud, longitud] : null;
  return (
    <MapContainer aria-label={onElegir ? 'Mapa: pulsa para elegir la ubicación de la empresa' : 'Mapa con la ubicación de la empresa'} center={posicion || CENTRO_ESPANA} zoom={posicion ? zoom : 5} className={`mapa ${onElegir ? 'mapa--elegir' : ''}`} style={{ height: alto }} {...OPCIONES_ZOOM}>
      <TileLayer url={CAPA_OSM.url} attribution={CAPA_OSM.atribucion} />
      {posicion && <Marker position={posicion} icon={marcador(true)} interactive={Boolean(onElegir)} draggable={Boolean(onElegir)} keyboard={false}
        eventHandlers={onElegir ? { dragend: (e) => elegirPunto(onElegir, e.target.getLatLng()) } : undefined}
        title={onElegir ? 'Arrástrame para ajustar la ubicación' : 'Ubicación de la empresa'} alt="Ubicación de la empresa" />}
      <Centrar posicion={posicion} zoom={zoom} />
      {onElegir && <AlPulsar onElegir={onElegir} />}
    </MapContainer>
  );
}
