import { useEffect } from "react";
import L from "leaflet";
import { CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import markerIcon from "leaflet/dist/images/marker-icon.png";
import markerIcon2x from "leaflet/dist/images/marker-icon-2x.png";
import markerShadow from "leaflet/dist/images/marker-shadow.png";
import type { CampusPoint } from "../types";

// Les icônes par défaut de Leaflet se cassent avec Vite : on les rebranche.
L.Icon.Default.mergeOptions({ iconUrl: markerIcon, iconRetinaUrl: markerIcon2x, shadowUrl: markerShadow });

const SACLAY_CENTER: [number, number] = [48.711, 2.169];

function FitBounds({ positions }: { positions: [number, number][] }) {
  const map = useMap();
  const key = JSON.stringify(positions);
  useEffect(() => {
    if (positions.length >= 2) map.fitBounds(positions, { padding: [40, 40] });
    else if (positions.length === 1) map.setView(positions[0], 16);
  }, [map, key]);
  return null;
}

interface Props {
  points: CampusPoint[];
  depart?: CampusPoint | null;
  arrivee?: CampusPoint | null;
  height?: string;
}

export default function CampusMap({ points, depart, arrivee, height = "320px" }: Props) {
  const route = [depart, arrivee].filter((p): p is CampusPoint => !!p);
  const positions = route.map((p) => [p.latitude, p.longitude] as [number, number]);
  const others = points.filter((p) => p.id !== depart?.id && p.id !== arrivee?.id);

  return (
    <div data-testid="campus-map" className="overflow-hidden rounded-xl border border-slate-200" style={{ height }}>
      <MapContainer center={SACLAY_CENTER} zoom={15} style={{ height: "100%", width: "100%" }}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {others.map((p) => (
          <CircleMarker key={p.id} center={[p.latitude, p.longitude]} radius={6} pathOptions={{ color: "#64748b" }}>
            <Tooltip>{p.nom}</Tooltip>
          </CircleMarker>
        ))}
        {depart && (
          <Marker position={[depart.latitude, depart.longitude]}>
            <Popup>Retrait : {depart.nom}</Popup>
          </Marker>
        )}
        {arrivee && (
          <Marker position={[arrivee.latitude, arrivee.longitude]}>
            <Popup>Livraison : {arrivee.nom}</Popup>
          </Marker>
        )}
        {positions.length === 2 && <Polyline positions={positions} pathOptions={{ color: "#0f766e", dashArray: "6 8" }} />}
        <FitBounds positions={positions} />
      </MapContainer>
    </div>
  );
}
