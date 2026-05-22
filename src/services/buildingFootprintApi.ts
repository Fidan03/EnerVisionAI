import { BuildingFootprint, attachMockEnergyData } from "../utils/mockEnergyAssignment";

export interface OSMBuilding {
  id: string;
  osmId: string;
  name: string;
  type: string;
  coordinates: [number, number][];
  center: [number, number];
}

export async function fetchBuildingFootprints(bounds: any): Promise<BuildingFootprint[]> {
  const south = bounds.getSouth();
  const west = bounds.getWest();
  const north = bounds.getNorth();
  const east = bounds.getEast();

  if (isNaN(south) || isNaN(west) || isNaN(north) || isNaN(east)) {
    throw new Error("Invalid viewport boundary coordinates received.");
  }

  const query = `
    [out:json][timeout:25];
    (
      way["building"](${south},${west},${north},${east});
    );
    out body;
    >;
    out skel qt;
  `;

  const response = await fetch("https://overpass-api.de/api/interpreter", {
    method: "POST",
    body: query
  });

  if (!response.ok) {
    throw new Error(`OSM Server rejected request (Status ${response.status})`);
  }

  const data = await response.json();
  const parsed = parseOverpassBuildings(data);

  return attachMockEnergyData(parsed);
}

// Backward compatibility helper
export async function fetchBuildingsInBounds(
  south: number,
  west: number,
  north: number,
  east: number
): Promise<BuildingFootprint[]> {
  const bounds = {
    getSouth: () => south,
    getWest: () => west,
    getNorth: () => north,
    getEast: () => east
  };
  return fetchBuildingFootprints(bounds);
}

function calculatePolygonCenter(coordinates: [number, number][]): [number, number] {
  if (coordinates.length === 0) return [0, 0];
  let latSum = 0;
  let lngSum = 0;
  for (const coord of coordinates) {
    latSum += coord[0];
    lngSum += coord[1];
  }
  return [latSum / coordinates.length, lngSum / coordinates.length];
}

function parseOverpassBuildings(data: any): OSMBuilding[] {
  const nodes = new Map<number, [number, number]>();

  if (!data || !Array.isArray(data.elements)) {
    return [];
  }

  for (const element of data.elements) {
    if (element.type === "node") {
      nodes.set(element.id, [element.lat, element.lon]);
    }
  }

  const buildings: OSMBuilding[] = [];

  for (const element of data.elements) {
    if (element.type === "way" && element.tags && element.tags.building) {
      if (!Array.isArray(element.nodes)) continue;

      const coordinates = element.nodes
        .map((nodeId: number) => nodes.get(nodeId))
        .filter(Boolean) as [number, number][];

      if (coordinates.length >= 4) {
        buildings.push({
          id: `osm-${element.id}`,
          osmId: String(element.id),
          name: element.tags.name || `Building ${element.id}`,
          type: element.tags.building || "commercial",
          coordinates,
          center: calculatePolygonCenter(coordinates)
        });
      }
    }
  }

  return buildings;
}
