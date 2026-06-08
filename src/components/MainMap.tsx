import Map, { Marker, Source, Layer, NavigationControl } from 'react-map-gl/maplibre';
import 'maplibre-gl/dist/maplibre-gl.css';
import maplibregl from 'maplibre-gl';

const MAPIR_TOKEN = import.meta.env.VITE_MAPIR_TOKEN;
const MAP_STYLE_URL = `https://map.ir/vector/styles/main/mapir-xyz-style.json?x-api-key=${MAPIR_TOKEN}`;

if (maplibregl.getRTLTextPluginStatus() === 'unavailable') {
  maplibregl.setRTLTextPlugin(
    'https://unpkg.com/@mapbox/mapbox-gl-rtl-text@0.2.3/mapbox-gl-rtl-text.min.js',
    null,    
  );
}

interface MarkerProperties {
  id: number;
  name_fa: string;
  name_en?: string;
  marker_color?: string;
  [key: string]: any; 
}

interface MainMapProps {
  selectTab?: string; 
  allFeatures: any[];
}

export default function MainMap({ selectTab, allFeatures }: MainMapProps) {
  const pointFeatures = allFeatures.filter((f) => {
    return f?.geometry?.type === "Point";
  }) as Array<{
    geometry: { type: "Point"; coordinates: [number, number] };
    properties: MarkerProperties;
  }>;
  const lineAndPolygonFeatures = {
    type: "FeatureCollection",
    features: allFeatures.filter(
      (f) => f?.geometry?.type === "LineString" || f?.geometry?.type === "Polygon"
    ),
  };

  return (
    <div className="w-full h-full relative">
      <Map
        initialViewState={{ longitude: 51.4100, latitude: 35.7200, zoom: 11.5 }}
        mapStyle={MAP_STYLE_URL}
        transformRequest={(url) => ({
          url,
          headers: { "x-api-key": MAPIR_TOKEN, "Mapir-SDK": "reactjs" },
        })}
      >
        <NavigationControl position="top-right" />

        {lineAndPolygonFeatures.features.length > 0 && (
          <Source id="geo-layers" type="geojson" data={lineAndPolygonFeatures as any}>
            <Layer
              id="polygon-layer"
              type="fill"
              filter={["==", ["geometry-type"], "Polygon"]}
              paint={{
                "fill-color": ["coalesce", ["get", "fill_color"], "#3b82f6"],
                "fill-opacity": ["coalesce", ["get", "fill_opacity"], 0.4],
              }}
            />
            <Layer
              id="polygon-outline-layer"
              type="line"
              filter={["==", ["geometry-type"], "Polygon"]}
              paint={{
                "line-color": ["coalesce", ["get", "stroke_color"], "#2563eb"],
                "line-width": 2,
              }}
            />
            <Layer
              id="line-layer"
              type="line"
              filter={["==", ["geometry-type"], "LineString"]}
              paint={{
                "line-color": ["coalesce", ["get", "color"], "#ef4444"],
                "line-width": ["coalesce", ["get", "stroke_width"], 3],
              }}
            />
          </Source>
        )}

        {pointFeatures.map((feat) => {
          const [lng, lat] = feat.geometry.coordinates;
          const props = feat.properties;

          return (
            <Marker key={props.id} longitude={lng} latitude={lat} anchor="bottom">
              <div className="flex flex-col items-center justify-center cursor-pointer group relative">
                <div className="opacity-0 group-hover:opacity-100 bg-slate-900/95 text-white text-xs font-medium rounded-lg py-2 px-3 absolute -top-14 transition-opacity duration-200 whitespace-nowrap shadow-xl border border-slate-700 pointer-events-none z-50 flex flex-col gap-0.5">
                  <span className="font-bold text-emerald-400">{props.name_fa}</span>
                </div>

                <svg
                  className="w-8 h-8 drop-shadow-md transform transition-transform duration-150 group-hover:scale-125 group-hover:-translate-y-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M12 2C8.13 2 5 5.13 5 9C5 14.25 12 22 12 22C12 22 19 14.25 19 9C19 5.13 15.87 2 12 2Z"
                    fill={props.marker_color || "#ef4444"}
                  />
                  <circle cx="12" cy="9" r="3" fill="white" />
                </svg>
                <div className="w-2 h-1 bg-black/20 rounded-full blur-[1px] mt-0.5"></div>
              </div>
            </Marker>
          );
        })}
      </Map>
    </div>
  );
}