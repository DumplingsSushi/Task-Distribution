import axios from "axios";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

const Agents = () => {
    const token = localStorage.getItem("token");

    const [agents, setAgents] = useState([]);
    const [search, setSearch] = useState("");
    const [reload, setReload] = useState(false);
    const [openAgentId, setOpenAgentId] = useState(null);

    const nav = useNavigate();

    useEffect(() => {
        const fetchAgents = async () => {
            try {
                const res = await axios.get("http://localhost:5000/agents", {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                });
                setAgents(res.data);
            } catch (err) {
                console.log("Error fetching agents:", err);
            }
        };

        fetchAgents();
    }, [reload]);

    const handelDelete = async (id) => {
        try {
            await axios.delete(`http://localhost:5000/del/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });
            setReload(!reload);
        } catch (error) {
            console.log(error);
        }
    };

    const filteredAgents = agents.filter((agent) =>
        agent.name?.toLowerCase().includes(search.toLowerCase()) ||
        agent.number?.toString().includes(search)
    );

    return (
        <div className="bg-gradient-to-br from-indigo-100 to-blue-50 w-full mr-3 rounded-2xl p-6 h-[95vh] mt-3
        overflow-y-auto scrollbar-thin scrollbar-thumb-indigo-400 scrollbar-track-indigo-100">

            <div className="w-1/2 mx-auto mb-8">
                <input
                    type="text"
                    placeholder="Search Agent..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
            </div>

            <div className="flex flex-wrap gap-6 justify-center">

                {filteredAgents.map((agent) => (
                    <div
                        key={agent._id}
                        className="bg-blue-300/20  border rounded-xl shadow-md hover:shadow-xl transition-all duration-300 w-80 p-5 relative"
                    >
                        <div className="flex justify-between items-center">
                            <h2 className="text-lg font-semibold text-gray-800">
                                {agent.name}
                            </h2>

                            <span className="bg-indigo-500 text-white text-xs font-semibold px-3 py-1 rounded-full">
                                {agent.tasks?.length || 0} Tasks
                            </span>
                        </div>

                        <div className="mt-3 text-sm text-gray-700 space-y-1">
                            <p>📞 {agent.countryCode}-{agent.number}</p>
                            <p>📨 {agent.email}</p>
                        </div>


                        <button
                            onClick={() =>
                                setOpenAgentId(
                                    openAgentId === agent._id ? null : agent._id
                                )
                            }
                            className="mt-3 py-1 text-md font-serif  hover:text-gray rounded-md hover:bg-green-400 border bg-green-300 px-4 w-full"
                        >
                            {openAgentId === agent._id ? "Hide Tasks" : "View Tasks"}
                        </button>

                        {openAgentId === agent._id && (
                            <div className="mt-3 bg-gray-50 rounded-lg p-3 max-h-40 overflow-y-auto border text-sm">
                                {agent.tasks && agent.tasks.length > 0 ? (
                                    agent.tasks.map((task) => (
                                        <div
                                            key={task._id}
                                            className="border-b last:border-none py-2"
                                        >
                                            <p className="font-medium text-gray-800">
                                                {task.name || task.title || "Task"}
                                            </p>
                                            {task.notes && (
                                                <p className="text-xs text-gray-500">
                                                    {task.notes}
                                                </p>
                                            )}
                                        </div>
                                    ))
                                ) : (
                                    <p className="text-gray-400 text-center">
                                        No tasks assigned
                                    </p>
                                )}
                            </div>
                        )}

   
                        <div className="flex justify-center gap-3 mt-4">
                            <button
                                onClick={() => nav(`/Edit/${agent._id}`)}
                                className="px-3 py-1 w-1/2 bg-orange-200 rounded-md hover:shadow-md hover:scale-105 transition"
                            >
                                Edit
                            </button>

                            <button
                                onClick={() => handelDelete(agent._id)}
                                className="px-3 w-1/2 py-1 bg-red-200 rounded-md hover:shadow-md hover:scale-105 transition"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                ))}
                <div
                    onClick={() => nav("/AddAgent")}
                    className="bg-indigo-100 border border-dashed border-indigo-400 rounded-xl w-80 h-52 flex flex-col items-center justify-center cursor-pointer hover:shadow-lg hover:scale-105 transition"
                >
                    <h1 className="text-5xl">➕</h1>
                    <p className="text-sm text-gray-600 mt-2">
                        Add Agent
                    </p>
                </div>

            </div>
        </div>
    );
};

export default Agents;
