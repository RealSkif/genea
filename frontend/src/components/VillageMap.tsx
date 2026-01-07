import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

interface VillageMapProps {
    latitude: number;
    longitude: number;
    name: string;
}

const VillageMap = ({ latitude, longitude, name }: VillageMapProps) => {
    return (
        <div className="h-96 w-full rounded-lg overflow-hidden border border-gray-200 shadow-sm">
            <MapContainer
                center={[latitude, longitude]}
                zoom={13}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[latitude, longitude]}>
                    <Popup>
                        <div className="font-medium">{name}</div>
                        <div className="text-sm text-gray-600">
                            {latitude.toFixed(6)}, {longitude.toFixed(6)}
                        </div>
                    </Popup>
                </Marker>
            </MapContainer>
        </div>
    );
};

export default VillageMap;
