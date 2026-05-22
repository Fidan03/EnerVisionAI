import React, { useState, useEffect } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, useMap, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Building } from "../../data/mockBuildings";
import { BuildingFootprintLayer } from "./BuildingFootprintLayer";
import { BuildingFootprint } from "../../utils/mockEnergyAssignment";
import { 
  Search, 
  Mic, 
  Menu,
  Compass,
  FileCode,
  Check,
  Zap,
  Loader2,
  AlertTriangle,
  MapPin,
  Sparkles,
  Info
} from "lucide-react";

// CSS custom properties to fix Leaflet defaults and stylize the popups inline with our theme
const customCSS = `
  .leaflet-container {
    width: 100%;
    height: 100%;
    font-family: inherit;
    background-color: #111827;
  }
  .leaflet-popup-content-wrapper {
    background: #ffffff !important;
    border-radius: 16px !important;
    padding: 0px !important;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25), 0 10px 10px -5px rgba(0, 0, 0, 0.25) !important;
    border: 1px solid #f3f4f6;
  }
  .leaflet-popup-content {
    margin: 16px !important;
    min-width: 265px;
    font-family: inherit;
  }
  .leaflet-popup-tip {
    background: #ffffff !important;
    border: 1px solid #f3f4f6;
  }
`;

interface BuildingMapProps {
  buildings?: Building[];
  onBuildingSelect: (building: Building) => void;
  selectedBuildingId?: string;
  onBuildingsLoaded?: (buildings: BuildingFootprint[]) => void;
}

// Centering helper component
function MapCenterController({ selectedBuilding }: { selectedBuilding: Building | null }) {
  const map = useMap();
  useEffect(() => {
    if (selectedBuilding) {
      map.setView([selectedBuilding.latitude, selectedBuilding.longitude], 18, {
        animate: true,
        duration: 0.8
      });
    }
  }, [selectedBuilding, map]);
  return null;
}

// Click register event handler for the local search tool/telemetry copy feature
function MapClickEvents({
  enabled,
  onMapClick
}: {
  enabled: boolean;
  onMapClick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click: (e) => {
      if (enabled) {
        onMapClick(e.latlng.lat, e.latlng.lng);
      }
    }
  });
  return null;
}

// Subordinate map behavior to trigger pans and moves programmatically on search queries
function MapSearchController({ searchQuery }: { searchQuery: string }) {
  const map = useMap();
  
  useEffect(() => {
    if (!searchQuery) return;
    
    // Core landmark definitions in central Baku for demo traversal
    const lowerQuery = searchQuery.toLowerCase();
    if (lowerQuery.includes("nizami") || lowerQuery.includes("mall")) {
      map.setView([40.39620, 49.85190], 18, { animate: true });
    } else if (lowerQuery.includes("caspian") || lowerQuery.includes("boulevard") || lowerQuery.includes("inn")) {
      map.setView([40.39835, 49.85210], 18, { animate: true });
    } else if (lowerQuery.includes("business") || lowerQuery.includes("center")) {
      map.setView([40.39785, 49.85120], 18, { animate: true });
    } else if (lowerQuery.includes("medical") || lowerQuery.includes("hospital")) {
      map.setView([40.39690, 49.85070], 18, { animate: true });
    } else if (lowerQuery.includes("university") || lowerQuery.includes("imperial") || lowerQuery.includes("lab")) {
      map.setView([40.39890, 49.85030], 18, { animate: true });
    } else if (lowerQuery.includes("factory") || lowerQuery.includes("terminal") || lowerQuery.includes("marine")) {
      map.setView([40.39730, 49.85280], 18, { animate: true });
    }
  }, [searchQuery, map]);

  return null;
}

export function BuildingMap({
  buildings,
  onBuildingSelect,
  selectedBuildingId,
  onBuildingsLoaded
}: BuildingMapProps) {
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [activeLayer, setActiveLayer] = useState<"efficiency" | "renewables">("efficiency");

  // Loading, zoom boundary warning and API error states
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isZoomTooFar, setIsZoomTooFar] = useState<boolean>(false);

  // Coordinate visual inspector helpers
  const [isDebugEnabled, setIsDebugEnabled] = useState<boolean>(false);
  const [clickedCoords, setClickedCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [copiedText, setCopiedText] = useState<boolean>(false);

  const [allLoadedBuildings, setAllLoadedBuildings] = useState<BuildingFootprint[]>([]);
  const selectedBuildingObj = allLoadedBuildings.find(b => b.id === selectedBuildingId) || null;

  const handleBuildingsReceived = (buildings: BuildingFootprint[]) => {
    setAllLoadedBuildings(buildings);
    onBuildingsLoaded?.(buildings);
  };

  const handleMapClickRegistry = (lat: number, lng: number) => {
    const roundedLat = parseFloat(lat.toFixed(6));
    const roundedLng = parseFloat(lng.toFixed(6));
    console.log(`[EnerVision GIS Helper] Clicked Coordinates: [${roundedLat}, ${roundedLng}]`);
    setClickedCoords({ lat: roundedLat, lng: roundedLng });
    setCopiedText(false);
  };

  const copySnippetToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedText(true);
    setTimeout(() => {
      setCopiedText(false);
    }, 2000);
  };

  return (
    <div className="relative w-full h-[650px] bg-[#111827] rounded-3xl overflow-hidden border border-slate-200/90 shadow-2xl flex select-none font-sans">
      <style>{customCSS}</style>

      {/* =======================================================
          LEAFLET CONTAINER WITH REAL MAP TILES (Baku Port Centered)
         ======================================================= */}
      <MapContainer
        center={[40.3978, 49.8512]}
        zoom={18}
        minZoom={12}
        maxZoom={20}
        zoomControl={false} // Custom zoom and aesthetic layout controls placed below
        className="w-full h-full z-0"
      >
        <MapCenterController selectedBuilding={selectedBuildingObj as any} />
        <MapSearchController searchQuery={searchQuery} />
        
        {/* Spatial click register for debugging */}
        <MapClickEvents enabled={isDebugEnabled} onMapClick={handleMapClickRegistry} />

        {/* Esri Premium World Imagery Satellite Base Layer */}
        <TileLayer
          attribution="Tiles &copy; Esri World Imagery"
          url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
        />
        {/* Esri World Labels Overlay */}
        <TileLayer
          attribution="Labels &copy; Esri"
          url="https://services.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
        />

        {/* Real-time Overpass footprint query orchestrator boundary */}
        <BuildingFootprintLayer
          onBuildingsLoaded={handleBuildingsReceived}
          onBuildingSelect={onBuildingSelect as any}
          selectedBuildingId={selectedBuildingId}
          onLoadingChange={setLoading}
          onErrorChange={setError}
          onZoomRequirementChange={setIsZoomTooFar}
          activeLayer={activeLayer}
        />
      </MapContainer>

      {/* =======================================================
          LOVINGLY CRAFTED HUD FLOATING OVERLAYS (UX Indicators)
         ======================================================= */}

      {/* 1. Real-time scanning & Overpass query loading state indicator */}
      {loading && (
        <div className="absolute top-20 left-4 z-10 pointer-events-none bg-slate-950/90 border border-emerald-500/30 text-emerald-300 rounded-xl px-4 py-2 text-[10px] font-black uppercase tracking-wider flex items-center space-x-2 shadow-lg backdrop-blur-md animate-fade-in">
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          <span>Scanning Baku Grid (OSM Overpass)...</span>
        </div>
      )}

      {/* 2. Zoom out warning HUD label */}
      {isZoomTooFar && (
        <div className="absolute top-20 left-4 z-10 pointer-events-none bg-amber-950/90 border border-amber-500/30 text-amber-300 rounded-xl px-4 py-2.5 text-[10px] font-bold uppercase tracking-wider flex items-center space-x-2 shadow-lg backdrop-blur-md animate-pulse">
          <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
          <span>Zoom in to see building-level energy overlays.</span>
        </div>
      )}

      {/* 3. Non-blocking API rate limit error chip (Displaying offline lookup fallback info) */}
      {error && !loading && (
        <div className="absolute top-20 left-4 z-10 pointer-events-auto bg-slate-900 border border-slate-700 text-slate-300 rounded-xl px-4 py-2.5 text-[10px] font-semibold uppercase tracking-wider flex items-center space-x-2 shadow-lg backdrop-blur-md animate-fade-in">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 font-bold" />
          <span>{error}</span>
          <button
            onClick={() => {
              window.dispatchEvent(new CustomEvent("retry-osm-fetch"));
            }}
            className="ml-3.5 bg-slate-800 hover:bg-slate-750 text-emerald-450 hover:text-emerald-300 px-2 py-1 rounded border border-slate-700 text-[9px] font-black uppercase tracking-wider cursor-pointer select-none transition-all"
          >
            Retry loading building footprints
          </button>
        </div>
      )}

      {/* 4. Top Left Search panel & dynamic bookmarks guide */}
      <div className="absolute top-4 left-4 z-10 flex flex-col space-y-2 pointer-events-auto shadow-md">
        <div className="bg-white rounded-xl h-12 w-80 md:w-96 flex items-center px-3 border border-slate-200/90 shadow-lg">
          <Menu className="w-5 h-5 text-slate-400 shrink-0 cursor-pointer hover:text-slate-800 mr-1.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assets (e.g. Nizami, Caspian, Lab)..."
            className="flex-1 min-w-0 px-2 text-sm text-slate-800 bg-transparent outline-none border-none placeholder:text-slate-400 font-bold"
          />
          <div className="flex items-center space-x-2 border-l border-slate-150 pl-2.5 shrink-0">
            <Mic className="w-4 h-4 text-slate-400 cursor-pointer hover:text-blue-500 transition-colors" />
            <div className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-slate-800 text-white flex items-center justify-center cursor-pointer transition-colors shadow-xs">
              <Search className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>

        {/* Baku Hotspots Quick Access Navigation tags for easy test drive */}
        <div className="flex items-center space-x-1.5 flex-wrap gap-y-1">
          <span 
            onClick={() => setSearchQuery("Imperial Lab")}
            className="text-[10px] bg-slate-950/90 hover:bg-slate-900 border border-slate-700 px-3 py-1 rounded-full text-white font-black hover:scale-102 transition-all shadow-md cursor-pointer"
          >
            📍 Imperial Lab Area
          </span>
          <span 
            onClick={() => setSearchQuery("Caspian Boulevard")}
            className="text-[10px] bg-slate-950/90 hover:bg-slate-900 border border-slate-700 px-3 py-1 rounded-full text-white font-black hover:scale-102 transition-all shadow-md cursor-pointer"
          >
            📍 Caspian Boulevard
          </span>
          <span 
            onClick={() => setSearchQuery("Nizami")}
            className="text-[10px] bg-slate-950/90 hover:bg-slate-900 border border-slate-700 px-3 py-1 rounded-full text-white font-black hover:scale-102 transition-all shadow-md cursor-pointer"
          >
            📍 Nizami district
          </span>
        </div>
      </div>

      {/* 5. Layer Controls & Developer GIS Telemetry toggle (Bottom Left) */}
      <div className="absolute bottom-5 left-5 z-10 pointer-events-auto flex flex-col space-y-2">
        {/* Layer Selection Controller */}
        <div className="bg-slate-900 border border-slate-800 p-1.5 rounded-xl flex items-center space-x-1 shadow-2xl">
          <button
            onClick={() => setActiveLayer("efficiency")}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all select-none cursor-pointer ${
              activeLayer === "efficiency"
                ? "bg-emerald-500 text-white shadow-3xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Efficiency
          </button>
          <button
            onClick={() => setActiveLayer("renewables")}
            className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all select-none cursor-pointer ${
              activeLayer === "renewables"
                ? "bg-emerald-500 text-white shadow-3xs"
                : "text-slate-400 hover:text-white"
            }`}
          >
            Renewable Potential
          </button>
        </div>

        {/* GIS debug tracker mode */}
        <button
          onClick={() => {
            setIsDebugEnabled(!isDebugEnabled);
            if (!isDebugEnabled) setClickedCoords(null);
          }}
          className={`border rounded-xl p-3 shadow-2xl flex items-center space-x-2 hover:scale-[1.02] active:scale-98 transition-all cursor-pointer ${
            isDebugEnabled 
              ? 'bg-emerald-950/95 border-emerald-600 text-emerald-300' 
              : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
          }`}
        >
          <Compass className="w-4 h-4 animate-spin-slow" />
          <span className="text-[10px] font-black uppercase tracking-widest leading-none">
            {isDebugEnabled ? 'GIS Telemetry: Active' : 'GIS Telemetry Tool'}
          </span>
        </button>
      </div>

      {/* 6. Baku Ortho GIS Info Panel widget (Top Right) */}
      <div className="absolute top-4 right-4 z-10 pointer-events-none md:max-w-xs hidden lg:block">
        <div className="bg-slate-950/95 border border-slate-850 p-4 rounded-xl shadow-2xl space-y-2.5 text-white backdrop-blur-md">
          <div className="flex items-center space-x-1.5">
            <span className="flex h-2 w-2 rounded-full bg-emerald-450 animate-pulse" />
            <span className="text-[10px] uppercase font-black tracking-widest text-emerald-400">
              Live Baku Building Footprints
            </span>
          </div>
          <p className="text-[10px] text-slate-350 leading-relaxed font-bold">
            Real dynamic polygon borders retrieved from OpenStreetMap database nodes. Efficiency colors are mapped in real-time onto actual architectural rooftops:
          </p>
          <div className="grid grid-cols-2 gap-1.5 text-[9px] font-mono font-bold pt-1 border-t border-slate-850">
            <span className="text-emerald-400 flex items-center">● 80-100 Green</span>
            <span className="text-amber-400 flex items-center">● 65-79 Yellow</span>
            <span className="text-orange-400 flex items-center">● 50-64 Orange</span>
            <span className="text-rose-400 flex items-center">● 0-49 Red</span>
          </div>
        </div>
      </div>

      {/* 7. Coordinate inspector display panel if enabled */}
      {isDebugEnabled && (
        <div className="absolute bottom-5 right-5 md:right-[180px] z-10 pointer-events-auto max-w-xs bg-slate-950/95 border border-emerald-900/65 p-4 rounded-xl shadow-2xl text-white space-y-2.5 backdrop-blur-md animate-fade-in">
          <div className="flex justify-between items-center border-b border-slate-800 pb-1.5">
            <span className="text-[9px] uppercase font-black tracking-widest text-emerald-400 flex items-center">
              <span className="w-1.5 h-1.5 bg-emerald-450 rounded-full mr-1.5 animate-ping" />
              GIS Footprint Tool
            </span>
            <span className="text-[8px] text-slate-500 font-mono">MVP Telemetry</span>
          </div>
          
          <p className="text-[9px] text-slate-400 leading-normal font-medium">
            Click on any roof roofline segment on the satellite layer to capture absolute latitude/longitude.
          </p>

          {clickedCoords ? (
            <div className="space-y-2 pt-0.5">
              <div className="bg-slate-900 rounded border border-slate-800 p-2 font-mono text-[9px] text-slate-350 select-text">
                <div className="font-extrabold text-white text-3xs uppercase tracking-wider mb-1">
                  Clicked Capture:
                </div>
                <div>Lat: {clickedCoords.lat}</div>
                <div>Lng: {clickedCoords.lng}</div>
              </div>

              <button
                onClick={() => {
                  const val = `footprint: createRectangleFootprint(${clickedCoords.lat}, ${clickedCoords.lng}, 0.00010, 0.00016)`;
                  copySnippetToClipboard(val);
                }}
                className="w-full bg-slate-800 hover:bg-slate-700 text-emerald-300 rounded-lg py-1 px-2 text-[8px] font-black uppercase tracking-wider flex items-center justify-center space-x-1.5 transition-all text-center border border-slate-700 cursor-pointer animate-pulse"
              >
                {copiedText ? (
                  <>
                    <Check className="w-3 h-3 text-emerald-400 animate-bounce" />
                    <span>Copied Coordinates!</span>
                  </>
                ) : (
                  <>
                    <FileCode className="w-3 h-3 text-emerald-300" />
                    <span>Copy Footprint snippet</span>
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className="text-[9px] text-slate-500 font-mono italic text-center py-2 bg-slate-900/40 rounded border border-slate-800/80">
              [ Awaiting map roof click... ]
            </div>
          )}
        </div>
      )}

      {/* 8. Watermark GIS attribution tag */}
      <div className="absolute bottom-4 right-4 z-10 pointer-events-none text-[8px] font-mono text-slate-400 tracking-wider flex items-center space-x-2 bg-slate-950/85 border border-slate-800 px-2.5 py-1 rounded-md">
        <span>Map data &copy; Esri &amp; OpenStreetMap</span>
        <span>•</span>
        <span className="font-extrabold text-emerald-400">Live GIS API</span>
      </div>
    </div>
  );
}

export default BuildingMap;
