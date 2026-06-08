import { useState, useEffect } from 'react';
import Header from './components/Header';
import MainMap from './components/MainMap';
import ToolBar from './components/ToolBar';
import defaultMapData from "./static/defaultMapData.json";

function App() { 
  const [selectTab, setSelectTab] = useState("پیش‌فرض");
  const [allFeatures, setAllFeatures] = useState(defaultMapData.features);

  useEffect(() => {
    if (selectTab === "پیش‌فرض") {
      setAllFeatures(defaultMapData.features);
      return;
    }

    const tabLocations = localStorage.getItem(selectTab);
    if (tabLocations) {
      const parsedLocations = JSON.parse(tabLocations);
            const normalizedFeatures = parsedLocations
        .filter((loc: any) => loc.lat !== null && loc.lng !== null)
        .map((loc: any) => ({
          type: "Feature",
          geometry: {
            type: "Point",
            coordinates: [Number(loc.lng), Number(loc.lat)]
          },
          properties: {
            id: loc.id,
            name_fa: loc.name,
            marker_color: loc.marker_color || "#ef4444"
          }
        }));
      setAllFeatures(normalizedFeatures);
    } else {
      setAllFeatures([]);
    }
  }, [selectTab]);
   
  return (
    <div className='w-full p-5 flex flex-col gap-4 min-h-screen bg-slate-50 relative'>
      <div className="relative z-50">
        <Header />
      </div>
      
      <div className="relative z-40">
        <ToolBar 
          selectTab={selectTab} 
          setSelectTab={setSelectTab} 
          setAllFeatures={setAllFeatures}
        />
      </div>

      <div className='z-10 w-full h-[calc(100vh-200px)] border-2 border-gray-300 rounded-xl overflow-hidden shadow-lg relative'>
        <MainMap selectTab={selectTab} allFeatures={allFeatures} />
      </div>
    </div>
  );
}

export default App;