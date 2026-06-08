import { useState } from "react";
import plusIcon from "../assets/Icon/line/Vector.svg";
import xMark from "../assets/x-mark.svg";
import { useSaved } from "../hooks/useSaved";
import LocationPicker from "./LocationPicker";

interface ToolBarProps {
  selectTab: string;
  setSelectTab: (tab: string) => void;
  setAllFeatures: React.Dispatch<React.SetStateAction<any[]>>;
}

function ToolBar({ selectTab, setSelectTab, setAllFeatures }: ToolBarProps) {
  const { savedItems, addItem, removeItem } = useSaved();
  const [addTabModalOpen, setAddTabModalOpen] = useState(false);
  const [newTabName, setNewTabName] = useState("");
  const [addNewLocationModalOpen, setAddNewLocationModalOpen] = useState(false);
  const [newLocData, setNewLocData] = useState<any>({
    id: Date.now(),
    name: "",
    lat: null,
    lng: null
  });
  const [savedLoc, setSavedLoc] = useState<any[]>([]);
  const [err, setErr] = useState("");

  const newLocInputHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    setNewLocData((prev: any) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const addTabHandler = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTabName) {
      addItem(newTabName);
      setErr("");
      setAddTabModalOpen(false);
      setNewTabName("");
      setSelectTab(newTabName)
    } else {
      setErr("عنوان دسته بندی نباید خالی باشد");
    }
  };

  const addDotHandler = () => {
    if (selectTab !== "پیش‌فرض") {
      setAddNewLocationModalOpen(true);
    }
  };

  const addNewLocHandler = () => {
    if (!newLocData.name || !newLocData.lat || !newLocData.lng) return;

    const savedItem = localStorage.getItem(selectTab);
    let updatedList;
    const currentLoc = {
      ...newLocData,
      id: Date.now()
    };

    if (savedItem) {
      const parsedList = JSON.parse(savedItem);
      updatedList = [...parsedList, currentLoc];
    } else {
      updatedList = [currentLoc];
    }

    setSavedLoc(updatedList);
    localStorage.setItem(selectTab, JSON.stringify(updatedList));
    const newGeoJsonFeature = {
      type: "Feature",
      geometry: {
        type: "Point",
        coordinates: [Number(currentLoc.lng), Number(currentLoc.lat)]
      },
      properties: {
        id: currentLoc.id,
        name_fa: currentLoc.name,
        marker_color: "#ef4444" 
      }
    };
    setAllFeatures((prevFeatures) => [...prevFeatures, newGeoJsonFeature]);
    setAddNewLocationModalOpen(false);
    setNewLocData({
      id: null,
      name: "",
      lat: null,
      lng: null,
    });
  };

  const removeSavedLoc = (tab: string) => {
    const saved = localStorage.getItem(tab);
    if (saved) {
      localStorage.removeItem(tab);
    }
  };

  return (
    <>
      <div className="flex w-full justify-between">
        <div className="flex gap-5.5 ">
        
          <div className="bg-[#EFF2F6] py-1.25 px-1 rounded-[35px] flex items-center">
            <div className="ml-6.5">
              <div className="flex gap-2">
                {savedItems.map((item, index) => (
                  <div
                    key={index}
                    onClick={() => setSelectTab(item)}
                    className={` relative flex ${
                      selectTab === item
                        ? "text-black bg-white"
                        : "text-[#6C6C6C]"
                    } rounded-[35px] px-6 min-w-27.5 h-9.5 flex justify-center items-center`}
                  >
                    <div className={`${index > 0 ? "block" : "hidden"}`}>
                      <img
                        onClick={(e) => {
                          e.stopPropagation(); 
                          removeItem(item);
                          removeSavedLoc(item);
                          setSelectTab("پیش‌فرض")
                        }}
                        className="w-3 h-3 absolute top-2 cursor-pointer left-2"
                        src={xMark}
                        alt="remove"
                      />
                    </div>
                    <p className=" cursor-pointer">{item}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="h-6 w-px bg-white ml-6.5"></div>
            <div
              onClick={() => setAddTabModalOpen(!addTabModalOpen)}
              className="bg-white px-4.5 py-2 rounded-[35px] cursor-pointer"
            >
              <img src={plusIcon} alt="+" />
            </div>
          </div>
        </div>
        <button
          disabled={selectTab === "پیش‌فرض"}
          onClick={addDotHandler}
          className="w-37.5 h-10 flex justify-center items-center rounded-[35px] bg-[#1565C0] text-white font-medium
             transition-all duration-200 cursor-pointer hover:bg-[#0d47a1]
             disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed disabled:shadow-none"
        >
          <p>+ افزودن نقطه</p>
        </button>
      </div>

      <div
        className={`flex w-full justify-center transition-all duration-300 ${
          addTabModalOpen ? "" : "-translate-y-130"
        }`}
      >
        <div className="w-120 p-4 bg-white border shadow-xl flex flex-col border-[#b9b9b9] rounded-[10px] absolute top-50">
          <div
            onClick={() => {
              setAddTabModalOpen(false);
              setNewTabName("");
            }}
            className="border border-[#202020] p-px rounded-full w-4 h-4 self-end mb-2 ml-1 cursor-pointer"
          >
            <img src={xMark} alt="close" />
          </div>
          <div>
            <input
              onChange={(e) => {
                setNewTabName(e.target.value);
                setErr("");
              }}
              value={newTabName}
              type="text"
              placeholder="نام دسته بندی جدید"
              className="w-full border h-10 mb-2 border-[#ececec] rounded-[15px] px-2"
            />
            <p className="text-red-500 text-sm mb-2">{err}</p>
          </div>
          <button
            onClick={addTabHandler}
            className="text-white bg-[#1565C0] self-center w-50 h-10 rounded-lg cursor-pointer"
          >
            ثبت
          </button>
        </div>
      </div>

      <div
        className={`flex w-full justify-center transition-all duration-300 ${
          addNewLocationModalOpen ? "" : "-translate-x-400"
        }`}
      >
        <div className="w-2/3 h-fit p-4 bg-white border shadow-xl flex flex-col border-[#b9b9b9] rounded-[10px] absolute">
          <div
            onClick={() => {
              setAddNewLocationModalOpen(false);
              setNewLocData({
                id: null,
                name: "",
                lat: "",
                lng: "",
              });
            }}
            className="border border-[#202020] p-px rounded-full w-4 h-4 self-end mb-2 ml-1 cursor-pointer"
          >
            <img src={xMark} alt="close" />
          </div>
          <div className="w-full flex gap-3">
            <div className="w-2/5">
              <div className="w-full pr-3 h-10 border gap-2 border-[#ececec] rounded-xl flex items-center">
                <p className="text-sm">نام دسته بندی:</p>
                <p className="text-sm font-semibold">{selectTab}</p>
              </div>
              <div className="w-full mt-3 pr-3 h-10 border gap-2 border-[#ececec] rounded-xl flex items-center">
                <p>نام نقطه: </p>
                <input value={newLocData.name} onChange={newLocInputHandler} name="name" className="h-10 outline-0 w-60" type="text" />
              </div>
              <div className="w-full mt-3 pr-3 h-10 border gap-2 border-[#ececec] rounded-xl flex items-center">
                <p> lat: </p>
                <input value={newLocData.lat || ""} onChange={newLocInputHandler} name="lat" className="h-10 outline-0 w-full" type="number" />
              </div>
              <div className="w-full mt-3 pr-3 h-10 border gap-2 border-[#ececec] rounded-xl flex items-center">
                <p> lng: </p>
                <input value={newLocData.lng || ""} onChange={newLocInputHandler} name="lng" className="h-10 outline-0 w-full" type="number" />
              </div>
              <button onClick={addNewLocHandler} className="mt-10 w-full bg-[#1565C0] text-white py-2 rounded-xl cursor-pointer">ثبت نقطه</button>
            </div>
            <div className="w-3/5" id="locPicker">
              <LocationPicker newLocData={newLocData} setNewLocData={setNewLocData} />
            </div>
          </div>
        </div>
      </div>
    </>
  );
}

export default ToolBar;