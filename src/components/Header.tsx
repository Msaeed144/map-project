import selectDownIcon from "../assets/Select-down.svg";
import selectIcon from "../assets/Icon/line/map-alt.svg";
import userProfilePic from "../assets/ByeWind.png";
import notif from "../assets/notif.svg";

import { useRef } from "react";
import { cityName } from "../static/data";

function Header() {
  const selectRef = useRef(null);
  const handleLabelClick = (e) => {
    e.preventDefault();
    if (selectRef.current) {
      selectRef.current.showPicker();
    }
  };
  return (
    <div className="w-full flex justify-between mb-4">
        <div>
        <div className="relative md:col-span-6 col-span-12">
          <label
            onClick={handleLabelClick}
            htmlFor="city-select"
            className=" p-2.5 flex items-center rounded-[10px] bg-linear-to-r from-[#EFF2F6] to-[#DBEBFF]"
          >
            <img className="w-5 h-5" src={selectDownIcon} alt="باز" />

            <select
              ref={selectRef}
              id="city-select"
              name="city-select"
              className="text-right outline-none text-[#667085]   appearance-none w-full   px-3 rounded-[8px]"
            >
              {cityName.map((item)=>(
                <option key={item.value} value={item.value}>{item.name}</option>
              ))}
            </select>
            <img className="w-6 h-6" src={selectIcon} alt="باز" />
          </label>
        </div>
      </div>
      <div className=" flex gap-5">
        
        <div className="p-2 border border-[#D9D9D9] rounded-[10px]">
        <img src={notif} alt="user" />

        </div>
        <div className="h-10 w-px bg-[#ececec]"></div>
        <div className="rounded-[10px] bg-linear-to-r w-41 from-[#EFF2F6] items-center to-[#DBEBFF] flex gap-3.75">
            <img src={userProfilePic} alt="user" />
            <p className="text-sm font-medium">محمدرضا شاکری</p>
        </div>
      </div>
      
    </div>
  );
}
export default Header;
