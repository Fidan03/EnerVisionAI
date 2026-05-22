import React, { useEffect, useState } from "react";
import { useMap, useMapEvents } from "react-leaflet";
import { fetchBuildingFootprints } from "../../services/buildingFootprintApi";
import { BuildingFootprint } from "../../utils/mockEnergyAssignment";
import { BuildingPolygonOverlay } from "./BuildingPolygonOverlay";

interface BuildingFootprintLayerProps {
  onBuildingsLoaded: (buildings: BuildingFootprint[]) => void;
  onBuildingSelect: (building: BuildingFootprint) => void;
  selectedBuildingId?: string;
  onLoadingChange: (loading: boolean) => void;
  onErrorChange: (error: string | null) => void;
  onZoomRequirementChange: (tooFar: boolean) => void;
  activeLayer?: "efficiency" | "renewables";
}

export function BuildingFootprintLayer({
  onBuildingsLoaded,
  onBuildingSelect,
  selectedBuildingId,
  onLoadingChange,
  onErrorChange,
  onZoomRequirementChange,
  activeLayer
}: BuildingFootprintLayerProps) {
  const map = useMap();
  const [localBuildings, setLocalBuildings] = useState<BuildingFootprint[]>([]);

  // Function to execute building footprints lookup from the OSM overpass provider
  const triggerFetch = async () => {
    const zoom = map.getZoom();
    if (zoom < 16) {
      onZoomRequirementChange(true);
      onLoadingChange(false);
      setLocalBuildings([]);
      onBuildingsLoaded([]);
      return;
    }
    
    onZoomRequirementChange(false);
    const bounds = map.getBounds();

    onLoadingChange(true);
    onErrorChange(null);

    try {
      const data = await fetchBuildingFootprints(bounds);
      if (data.length > 0) {
        // Limit to max 80 buildings for premium responsive performance
        const sliced = data.slice(0, 80);
        setLocalBuildings(sliced);
        onBuildingsLoaded(sliced);
      } else {
        setLocalBuildings([]);
        onBuildingsLoaded([]);
        onErrorChange("Building footprints unavailable. Zoom in or retry loading buildings.");
      }
    } catch (err: any) {
      console.warn("[OSM Engine Failure, clearing overlays]", err);
      setLocalBuildings([]);
      onBuildingsLoaded([]);
      onErrorChange("Building footprints unavailable. Zoom in or retry loading buildings.");
    } finally {
      onLoadingChange(false);
    }
  };

  // Map events registration
  useMapEvents({
    moveend: () => {
      triggerFetch();
    },
    zoomend: () => {
      triggerFetch();
    }
  });

  // Initial bootstrap and custom window retry event handlers
  useEffect(() => {
    triggerFetch();

    const handleRetry = () => {
      triggerFetch();
    };

    window.addEventListener("retry-osm-fetch", handleRetry);
    return () => {
      window.removeEventListener("retry-osm-fetch", handleRetry);
    };
  }, [map]);


  return (
    <>
      {localBuildings.map((building) => (
        <BuildingPolygonOverlay
          key={building.id}
          building={building as any}
          isSelected={selectedBuildingId === building.id}
          onSelect={onBuildingSelect as any}
          activeLayer={activeLayer}
        />
      ))}
    </>
  );
}

export default BuildingFootprintLayer;
