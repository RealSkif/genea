import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Create custom icon with circular pin style (same as AllVillagesMap)
const createCustomIcon = () => {
    const iconSize = 32;
    const iconAnchor = iconSize / 2;
    
    const svgIcon = `
        <svg width="${iconSize}" height="${iconSize}" viewBox="0 0 ${iconSize} ${iconSize}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="2" stdDeviation="3" flood-opacity="0.3"/>
                </filter>
            </defs>
            <circle cx="${iconAnchor}" cy="${iconAnchor}" r="${iconAnchor - 2}" fill="#8b7759" stroke="#ffffff" stroke-width="2" filter="url(#shadow)"/>
            <circle cx="${iconAnchor}" cy="${iconAnchor}" r="${iconAnchor - 6}" fill="#ffffff"/>
        </svg>
    `;
    
    return L.divIcon({
        html: svgIcon,
        className: 'custom-marker',
        iconSize: [iconSize, iconSize],
        iconAnchor: [iconAnchor, iconAnchor],
    });
};

interface VillageMapProps {
    latitude: number;
    longitude: number;
    name: string;
}

const VillageMap = ({ latitude, longitude, name }: VillageMapProps) => {
    return (
        <>
            <style>{`
                .custom-marker {
                    background: transparent !important;
                    border: none !important;
                    cursor: pointer;
                }
            `}</style>
            <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                <MapContainer
                    center={[latitude, longitude]}
                    zoom={13}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={true}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={[latitude, longitude]} icon={createCustomIcon()}>
                        <Popup className="custom-popup">
                            <div className="font-medium text-gray-900">{name}</div>
                            <div className="text-sm text-gray-600 mt-1">
                                {latitude.toFixed(6)}, {longitude.toFixed(6)}
                            </div>
                        </Popup>
                    </Marker>
                </MapContainer>
            </div>
        </>
    );
};

export default VillageMap;
