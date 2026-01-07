import { MapContainer, TileLayer, Marker, Tooltip } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Create custom icon with circular pin style
const createCustomIcon = () => {
    const iconSize = 32;
    const iconAnchor = iconSize / 2;
    
    // Create SVG for custom marker - muted primary color (sepia brown)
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

// Set default icon
L.Marker.prototype.options.icon = createCustomIcon();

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
        <>
            <style>{`
                .custom-marker {
                    background: transparent !important;
                    border: none !important;
                    cursor: pointer;
                    transition: transform 0.2s ease;
                }
                
                .custom-marker:hover {
                    transform: scale(1.15);
                    z-index: 2000 !important;
                }
                
                .leaflet-tooltip.custom-tooltip {
                    background: rgba(255, 255, 255, 0.98) !important;
                    border: 1px solid #e5e7eb !important;
                    border-radius: 8px !important;
                    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06) !important;
                    padding: 0 !important;
                    margin-top: -8px !important;
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
                    pointer-events: none;
                }
                
                .leaflet-tooltip-top.custom-tooltip::before {
                    border-top-color: #e5e7eb !important;
                }
                
                .leaflet-tooltip-bottom.custom-tooltip::before {
                    border-bottom-color: #e5e7eb !important;
                }
                
                .tooltip-content {
                    padding: 10px 12px;
                    min-width: 180px;
                }
                
                .tooltip-header {
                    display: flex;
                    align-items: center;
                    gap: 6px;
                    margin-bottom: 6px;
                    color: #1f2937;
                }
                
                .tooltip-icon {
                    color: #8b7759;
                    flex-shrink: 0;
                }
                
                .tooltip-header strong {
                    font-size: 14px;
                    font-weight: 600;
                    line-height: 1.4;
                }
                
                .tooltip-coords {
                    font-size: 11px;
                    color: #6b7280;
                    margin-bottom: 4px;
                    font-family: 'Courier New', monospace;
                }
                
                .tooltip-hint {
                    font-size: 11px;
                    color: #8b7759;
                    font-weight: 500;
                    margin-top: 4px;
                }
                
                .leaflet-container {
                    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                }
                
                .leaflet-marker-icon {
                    cursor: pointer;
                }
            `}</style>
            <div className="h-[600px] w-full rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                <MapContainer
                    center={[centerLat, centerLng]}
                    zoom={11}
                    style={{ height: '100%', width: '100%' }}
                    scrollWheelZoom={true}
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
                            <Tooltip
                                permanent={false}
                                direction="top"
                                offset={[0, -10]}
                                className="custom-tooltip"
                            >
                                <div className="tooltip-content">
                                    <div className="tooltip-header">
                                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="tooltip-icon">
                                            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                                            <circle cx="12" cy="10" r="3"></circle>
                                        </svg>
                                        <strong>{village.name}</strong>
                                    </div>
                                    <div className="tooltip-coords">
                                        {village.latitude!.toFixed(4)}, {village.longitude!.toFixed(4)}
                                    </div>
                                    <div className="tooltip-hint">Нажмите для подробностей</div>
                                </div>
                            </Tooltip>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
        </>
    );
};

export default AllVillagesMap;
