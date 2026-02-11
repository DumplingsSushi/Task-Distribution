import { useEffect,useState } from "react";
import axios from "axios";
import { useNavigate, useParams } from "react-router-dom";

const Edit = () => {
    const token = localStorage.getItem("token");

    const {id} = useParams();

    const [formData, setFormData] = useState({
        name: "",
        email: "",
        countryCode:"",
        number: "",
        password: "",
        confirmPassword: "",
    });

    const handleChange = (e) => {
        setFormData({...formData, [e.target.name]: e.target.value});
    }

    const nav = useNavigate();

    useEffect(()=>{
        const Fetch = async()=>{
            try{
                const res = await axios.get('http://localhost:5000/edit/'+id,{
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setFormData({
                    name: res.data.name,
                    email: res.data.email,
                    countryCode: res.data.countryCode,
                    number: res.data.number,
                    password: "",
                    confirmPassword: "",
            })
            }
            catch(error){
                console.log(error);
            }
        }
        Fetch();
    },[]);
    const handleSubmit = async (e) => {
        e.preventDefault();
        try{
            const res = await axios.post("http://localhost:5000/editagent/"+id,formData,{
                headers: {
                    Authorization: `Bearer ${token}`,
                }, 
            });    
            console.log("Edit Agent Response:", res.data);
            alert("Agent Updated Successfully!");
            nav('/Dashboard');
        }
        catch(err){
            console.log("Edit Agent Error:", err);
        }  
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="bg-white shadow-lg rounded-2xl w-full max-w-md p-8">
        <h2 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Update Agent
        </h2>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-1">
              Full Name
            </label>
            <input
              type="text"
              name="name"
              id="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Full Name"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <input
              type="email"
              name="email"
              id="email"
              value={formData.email}
              onChange={handleChange}
              required
              placeholder="someone@email.com"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
              Number
            </label>
            <div  className="flex space-x-2">
              <input
                type="tel"
                name="countryCode"
                id="countryCode"
                value={formData.countryCode}
                onChange={handleChange}
                required
                placeholder="+91"
                className="w-1/5 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
              />
              <input
                type="tel"
                name="number"
                id="number"
                value={formData.number}
                onChange={handleChange}
                required
                placeholder=""
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <input
              type="password"
              name="password"
              id="password"
              value={formData.password}
              onChange={handleChange}
              required
              placeholder="********"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
              Confirm Password
            </label>
            <input
              type="password"
              name="confirmPassword"
              id="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              placeholder="********"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2 bg-indigo-600 text-white font-semibold rounded-lg hover:bg-indigo-700 transition duration-200"
          >
            Save Changes ?
          </button>
        </form>
      </div>
    </div>
    );
}
 
export default Edit;