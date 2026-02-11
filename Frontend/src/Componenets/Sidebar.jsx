import { useState,useEffect,useRef } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import icon from "../assets/soilder.png";

const Sidebar = () => {
  const nav = useNavigate();

  const [open, setOpen] = useState(true);

  const [id, setId] = useState("");

  const [name, setName] = useState("");

  const [email, setEmail] = useState("");

  const fileInputRef = useRef(null);

  const [file , setFile] = useState(null);
 
  const token = localStorage.getItem("token");

  useEffect(()=>{
        const Fetch = async()=>{
            try{
                const res = await axios.get('http://localhost:5000/userdeets',{
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                    });
                setId(res.data._id);
                setName(res.data.name);
                setEmail(res.data.email);
                console.log(res.data);
            }
            catch(err){
                console.log("Error fetching tasks:", err);
            }
        }
        Fetch();
    },[]);

  function handleCollapse() {
    setOpen(!open);
  }

  function handleFileUpload() {
    if (!file) {
      alert("Please select a file to upload.");
      return;
    }
    const allowedTypes = ['text/csv', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', 'application/vnd.ms-excel'];
    const formData = new FormData();
    formData.append("file", file);
    if (!allowedTypes.includes(file.type)) {
      alert("Invalid file type. Please upload a CSV or Excel file.");
      return;
    }
    axios.post("http://localhost:5000/upload", formData, { 
      headers: {
        "Content-Type": "multipart/form-data",
        Authorization: `Bearer ${token}`,
      },
    })
    .then((response) => {
      console.log("File uploaded successfully:", response.data);
      alert("File uploaded successfully!");
    })
    .catch((error) => {
      console.error("Error uploading file:", error);
      alert("Error uploading file. Please try again.");
    });
  }

  function handleLogout() {
    localStorage.removeItem("token");
    nav("/Login");
  }

  return (
    <div className={`${open ? 'w-60' : 'w-13'} h-[95vh] mb-2 px-2 py-2 mx-2 my-1 mt-3 rounded-2xl transition-all duration-500 bg-gradient-to-br from-indigo-100 to-blue-50`}>
        <div className="flex">
            <img
            src={icon}
            alt="✒️"
            className="w-11 h-11 rounded-2xl cursor-pointer"
            onClick={handleCollapse}
            />
            {open && <h1 className="mx-2 ml-4 mt-2.5 font-bold">{name}</h1>}
        </div>  
      {open && <h2 className="mx-5 mt-3">{email}</h2>}
      <div className="flex space-x-3 items-center ml-5 cursor-pointer">
        {open && <button className=" mt-3 border border-gray-400 w-fit px-2 rounded-md bg-orange-200 hover:shadow-md transition-all duration-200 ease-out hover:scale-105 active:scale-95 hover:shadow-orange-300" onClick={() => { nav(`/Update/${id}`); }}>Edit details</button>}
        {open && <button className=" mt-3 border border-gray-400 w-fit px-2 rounded-md bg-red-200 hover:shadow-md transition-all duration-200 ease-out hover:scale-105 active:scale-95 hover:shadow-red-400" onClick={handleLogout}>Logout</button>}
      </div>
      <div className="flex flex-col">
        {open &&
                <>
                  <h1 className="mx-auto mt-5 font-semibold">File Upload</h1>
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="mt-4 ml-2 block w-full text-sm text-gray-700 file:mr-3 file:py-1 file:px-2 file:rounded-md file:border-0 file:bg-blue-200 file:text-gray-800 hover:file:bg-blue-300"
                    accept=".csv,.xlsx,.xls"
                    onChange={(e) => setFile(e.target.files[0])}
                  />
                <button 
                  className=" mt-5 border border-gray-400 w-2/3 mx-auto px-2 rounded-md bg-green-200 hover:shadow-md transition-all duration-200 ease-out hover:scale-105 active:scale-95 hover:shadow-green-300" onClick={handleFileUpload}>
                    Add File
                </button>
                </>
          }
      </div>
    </div>
  );
};

export default Sidebar;
