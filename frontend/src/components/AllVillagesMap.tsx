import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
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

interface Village {
    id: string;
    name: string;
    latitude: number | null;
    longitude: number | null;
}

interface AllVillagesMapProps {
    villages: Village[];
}

const AllVillagesMap = ({ villages }: AllVillagesMapProps) => {
    const navigate = useNavigate();

    // Filter villages that have coordinates
    const villagesWithCoords = villages.filter(v => v.latitude !== null && v.longitude !== null);

    if (villagesWithCoords.length === 0) {
        return (
            <div className="h-96 w-full rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Нет поселений с координатами</p>
            </div>
        );
    }

    // Calculate center (average of all coordinates)
    const centerLat = villagesWithCoords.reduce((sum, v) => sum + v.latitude!, 0) / villagesWithCoords.length;
    const centerLng = villagesWithCoords.reduce((sum, v) => sum + v.longitude!, 0) / villagesWithCoords.length;

    return (
        <div className="h-[600px] w-full rounded-lg overflow-hidden border border-gray-200 shadow-sm">
            <MapContainer
                center={[centerLat, centerLng]}
                zoom={11}
                style={{ height: '100%', width: '100%' }}
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                {villagesWithCoords.map((village) => (
                    <Marker
                        key={village.id}
                        position={[village.latitude!, village.longitude!]}
                        eventHandlers={{
                            click: () => navigate(`/villages/${village.id}`)
                        }}
                    >
                        <Popup>
                            <div className="font-medium cursor-pointer hover:text-blue-600" onClick={() => navigate(`/villages/${village.id}`)}>
                                {village.name}
                            </div>
                            <div className="text-xs text-gray-500 mt-1">
                                {village.latitude!.toFixed(4)}, {village.longitude!.toFixed(4)}
                            </div>
                            <div className="text-xs text-blue-600 mt-1">Нажмите для подробностей →</div>
                        </Popup>
                    </Marker>
                ))}
            </MapContainer>
        </div>
    );
};

export default AllVillagesMap;
