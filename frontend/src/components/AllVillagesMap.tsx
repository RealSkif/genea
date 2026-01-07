import { useState, useEffect, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Tooltip, useMap } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import VillageSearch from './VillageSearch';
import type { Village as VillageType } from '../types';

// Create custom icon with circular pin style and name label
const createCustomIcon = (villageName?: string) => {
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
    
    // Create name label if provided
    const nameLabel = villageName ? `
        <div class="village-name-label-inline" style="
            position: absolute;
            top: -20px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.95);
            border: 1px solid #e5e7eb;
            border-radius: 2px;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
            padding: 2px 5px;
            font-size: 10px;
            font-weight: 500;
            color: #374151;
            white-space: nowrap;
            pointer-events: none;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.2;
            max-width: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
        ">${villageName}</div>
    ` : '';
    
    return L.divIcon({
        html: `<div style="position: relative; display: inline-block;">${svgIcon}${nameLabel}</div>`,
        className: 'custom-marker',
        iconSize: [iconSize, iconSize],
        iconAnchor: [iconAnchor, iconAnchor],
    });
};

// Create highlighted icon for selected village with name label
const createHighlightedIcon = (villageName?: string) => {
    const iconSize = 40;
    const iconAnchor = iconSize / 2;
    
    const svgIcon = `
        <svg width="${iconSize}" height="${iconSize}" viewBox="0 0 ${iconSize} ${iconSize}" xmlns="http://www.w3.org/2000/svg">
            <defs>
                <filter id="shadow-highlight" x="-50%" y="-50%" width="200%" height="200%">
                    <feDropShadow dx="0" dy="2" stdDeviation="4" flood-opacity="0.4"/>
                </filter>
            </defs>
            <circle cx="${iconAnchor}" cy="${iconAnchor}" r="${iconAnchor - 2}" fill="#6d5d47" stroke="#ffffff" stroke-width="3" filter="url(#shadow-highlight)"/>
            <circle cx="${iconAnchor}" cy="${iconAnchor}" r="${iconAnchor - 8}" fill="#ffffff"/>
        </svg>
    `;
    
    // Create name label if provided
    const nameLabel = villageName ? `
        <div class="village-name-label-inline" style="
            position: absolute;
            top: -22px;
            left: 50%;
            transform: translateX(-50%);
            background: rgba(255, 255, 255, 0.95);
            border: 1px solid #e5e7eb;
            border-radius: 2px;
            box-shadow: 0 1px 2px rgba(0, 0, 0, 0.05);
            padding: 2px 5px;
            font-size: 10px;
            font-weight: 500;
            color: #374151;
            white-space: nowrap;
            pointer-events: none;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            line-height: 1.2;
            max-width: 120px;
            overflow: hidden;
            text-overflow: ellipsis;
        ">${villageName}</div>
    ` : '';
    
    return L.divIcon({
        html: `<div style="position: relative; display: inline-block;">${svgIcon}${nameLabel}</div>`,
        className: 'custom-marker highlighted',
        iconSize: [iconSize, iconSize],
        iconAnchor: [iconAnchor, iconAnchor],
    });
};

// Set default icon
L.Marker.prototype.options.icon = createCustomIcon();

interface AllVillagesMapProps {
    villages: VillageType[];
}

// Component to handle map zoom and pan
const MapController = ({ center, zoom }: { center: [number, number]; zoom: number }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [map, center, zoom]);
    return null;
};

const AllVillagesMap = ({ villages }: AllVillagesMapProps) => {
    const navigate = useNavigate();
    const [selectedVillage, setSelectedVillage] = useState<VillageType | null>(null);
    const [mapCenter, setMapCenter] = useState<[number, number] | null>(null);
    const [mapZoom, setMapZoom] = useState(13);
    const [filteredVillages, setFilteredVillages] = useState<VillageType[] | null>(null);

    // Use filtered villages if search is active, otherwise use all villages
    const villagesToShow = filteredVillages !== null ? filteredVillages : villages;
    
    // Filter villages that have coordinates
    const villagesWithCoords = villagesToShow.filter(v => v.latitude !== null && v.longitude !== null);

    if (villagesWithCoords.length === 0) {
        return (
            <div className="h-96 w-full rounded-lg border-2 border-dashed border-gray-300 flex items-center justify-center bg-gray-50">
                <p className="text-gray-500">Нет поселений с координатами</p>
            </div>
        );
    }

    // Calculate center (average of all coordinates)
    const defaultCenterLat = villagesWithCoords.reduce((sum, v) => sum + v.latitude!, 0) / villagesWithCoords.length;
    const defaultCenterLng = villagesWithCoords.reduce((sum, v) => sum + v.longitude!, 0) / villagesWithCoords.length;
    const centerLat = mapCenter ? mapCenter[0] : defaultCenterLat;
    const centerLng = mapCenter ? mapCenter[1] : defaultCenterLng;

    const handleVillageSelect = (village: VillageType) => {
        setSelectedVillage(village);
        if (village.latitude != null && village.longitude != null) {
            setMapCenter([village.latitude, village.longitude]);
            setMapZoom(13);
        }
    };

    const handleSearchResults = useCallback((searchResults: VillageType[]) => {
        // Filter to only show search results on the map
        // Empty array means search completed with no matches - clear filter
        // This should only happen when search is explicitly cleared or returns no results
        if (searchResults.length === 0) {
            setFilteredVillages(null);
            // Reset map view when filter is cleared
            setMapCenter(null);
            setMapZoom(11);
            return;
        }
        
        // Update filter with new search results
        setFilteredVillages(searchResults);
        
        // If there are results, center and zoom on them
        const villagesWithCoords = searchResults.filter(v => v.latitude != null && v.longitude != null);
        if (villagesWithCoords.length > 0) {
            if (villagesWithCoords.length === 1) {
                // Single result: zoom in close
                const village = villagesWithCoords[0];
                setMapCenter([village.latitude!, village.longitude!]);
                setMapZoom(14);
            } else {
                // Multiple results: calculate center and zoom to fit all
                const avgLat = villagesWithCoords.reduce((sum, v) => sum + v.latitude!, 0) / villagesWithCoords.length;
                const avgLng = villagesWithCoords.reduce((sum, v) => sum + v.longitude!, 0) / villagesWithCoords.length;
                setMapCenter([avgLat, avgLng]);
                setMapZoom(12);
            }
        }
    }, []);

    const handleClearSelection = () => {
        setSelectedVillage(null);
        setMapCenter(null);
        setMapZoom(11);
        setFilteredVillages(null); // Clear filter to show all villages
    };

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
                
                .custom-marker.highlighted {
                    z-index: 3000 !important;
                    animation: pulse 2s infinite;
                }
                
                @keyframes pulse {
                    0%, 100% {
                        transform: scale(1);
                    }
                    50% {
                        transform: scale(1.1);
                    }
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
            <div className="space-y-3">
                <VillageSearch 
                    onSelect={handleVillageSelect}
                    onClear={handleClearSelection}
                    onSearchResults={handleSearchResults}
                />
                <div className="h-[600px] w-full rounded-lg overflow-hidden border border-gray-200 shadow-sm relative">
                    <MapContainer
                        center={[centerLat, centerLng]}
                        zoom={mapZoom}
                        style={{ height: '100%', width: '100%' }}
                        scrollWheelZoom={true}
                    >
                        <MapController center={[centerLat, centerLng]} zoom={mapZoom} />
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        {villagesWithCoords.map((village) => {
                            const isSelected = selectedVillage?.id === village.id;
                            return (
                                <Marker
                                    key={village.id}
                                    position={[village.latitude!, village.longitude!]}
                                    icon={isSelected ? createHighlightedIcon(village.name) : createCustomIcon(village.name)}
                                    eventHandlers={{
                                        click: () => navigate(`/villages/${village.id}`)
                                    }}
                                >
                                    <Tooltip
                                        permanent={false}
                                        direction="top"
                                        offset={[0, -10]}
                                        className="custom-tooltip"
                                        interactive={false}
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
                            );
                        })}
                    </MapContainer>
                </div>
            </div>
        </>
    );
};

export default AllVillagesMap;
