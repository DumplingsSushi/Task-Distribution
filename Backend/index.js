import express from 'express';
import bcrypt from "bcrypt";
import cors from "cors";
import cookieParser from 'cookie-parser';
import bodyParser from "body-parser";
import dotenv from 'dotenv';
dotenv.config();
import jwt from 'jsonwebtoken';
import { User,Agent,File,Task } from './config.js';
import multer from 'multer';
import csv from 'csv-parser';
import xlsx from 'xlsx';
import fs from 'fs';
import stream from 'stream';

const app = express();

const upload = multer({ storage: multer.memoryStorage() });

app.use(bodyParser.json());

const corsOptions = {
  origin: "http://localhost:5173",
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization"],
};
app.use(cors(corsOptions));


app.use(cookieParser());

const PORT = process.env.PORT || 5000;

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) return res.status(401).json({ error: "Access denied. No token provided." });

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    res.status(403).json({ error: "Invalid or expired token" });
  }
};

app.get('/',(req,res)=>{
    res.send("API is running...");
});

app.get('/agents', verifyToken, async (req, res) => {
  try {
    const userId = req.user.id;

    const agents = await Agent.find({ userId });
    const tasks = await Task.find({ userId });

    const agentsWithTasks = agents.map((agent) => {
      const agentTasks = tasks.filter(
        (task) => task.agentId.toString() === agent._id.toString()
      );

      return {
        ...agent.toObject(),
        tasks: agentTasks
      };
    });

    res.status(200).json(agentsWithTasks);

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch agents" });
  }
});


app.get('/userdeets',verifyToken, async (req,res)=>{
    try{
        const user = await User.findById(req.user.id);
        res.status(200).json({_id:user._id, name: user.name, email: user.email});
    }
    catch(err){
        res.status(500).json({error:"Failed to fetch user details"});
    }       
});

app.post('/signup', async (req,res)=>{ 
    try{
        const {name,email,password,countryCode,number} = req.body;
        if(!name || !email || !countryCode || !number || !password  ){
            return res.status(422).json({error:"Please fill all the fields"});
        }
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ error: "User already exists" });
        }
        const salt = await bcrypt.genSalt(10); // generate salt
        const hashedpassword = await bcrypt.hash(password, salt);
        const newUser = new User({name,email,countryCode,number,hashedpassword});
        await newUser.save();
        res.status(201).json({message:"User registered successfully"});
    }
    catch(err){
        res.status(500).json({error:"Failed to register"}); 
    }
});

app.post('/login', async (req,res)=>{
    try{
        const {email,password} = req.body;
        if(!email || !password){
            return res.status(422).json({error:"Please fill all the fields"});
        }
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ error: "Invalid email or password" });
        }
        const isMatch = await bcrypt.compare(password, user.hashedpassword);
        if (!isMatch) {
            return res.status(400).json({ error: "Invalid email or password" });
        }
        const token = jwt.sign({ id: user._id, email: user.email },
            process.env.JWT_SECRET,
            { expiresIn: process.env.JWT_EXPIRES_IN }
        );

        res.status(200).json({ message: "Login successful", token });
    }
    catch(err){
        res.status(500).json({error:"Login failed"});
    }
})

app.post('/addagent',verifyToken, async (req,res)=>{
    try{
        const userId = req.user.id;
        const {name,email,password,countryCode,number} = req.body;
        if(!name || !email || !countryCode || !number || !password || !userId ){
            return res.status(422).json({error:"Please fill all the fields"});
        }
        const newAgent =new Agent({name,email,password,countryCode,number,userId});
        await newAgent.save();
        res.status(201).json({message:"Agent added successfully"});
    }
    catch(err){
        res.status(500).json({error:"Failed to add agent"});
    }
});

app.get('/edit/:id',verifyToken, async (req,res)=>{
    try{
        const {id} = req.params;    
        const agent = await Agent.findById(id); 
        res.status(200).json(agent);
    }
    catch(err){
        res.status(500).json({error:"Failed to fetch agent"});
    }
});       

app.post('/editagent/:id',verifyToken, async (req,res)=>{
    try{
        const {id} = req.params;
        const {name,email,countryCode,number,password} = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedpassword = await bcrypt.hash(password, salt);
        await Agent.findByIdAndUpdate(id,{name,email,countryCode,number,hashedpassword});
        res.status(200).json({message:"Agent updated successfully"});
    }
    catch(err){
        res.status(500).json({error:"Failed to update agent"});
    }
});

app.delete('/del/:id',verifyToken, async (req,res)=>{
    try{
        const {id} = req.params;  
        await Agent.findByIdAndDelete(id);
        res.status(200).json({message:"Agent deleted successfully"});
    }
    catch(err){
        res.status(500).json({error:"Failed to delete agent"});
    }
});

// File Upload 

app.post('/upload', verifyToken, upload.single('file'), async (req, res) => {
  try {
    const userId = req.user.id;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    const results = [];

    const readable = new stream.Readable();
    readable.push(req.file.buffer);
    readable.push(null);

    readable
      .pipe(csv())
      .on("data", (data) => results.push(data))
      .on("end", async () => {
        try {
          const newFile = await File.create({
            filename: req.file.originalname,
            totalRecords: results.length,
            userId
          });


          const agents = await Agent.find({userId});

          if (agents.length === 0) {
            return res.status(400).json({ message: "No agents found" });
          }

          // 3️⃣ Distribute Tasks (Round Robin)
          let agentIndex = 0;
          const tasksToInsert = [];

          for (let row of results) {

            const assignedAgent = agents[agentIndex];

            tasksToInsert.push({
              name: row.FirstName,
              phone: row.Phone,
              notes: row.Notes,
              agentId: assignedAgent._id,
              fileId: newFile._id,
              userId
            });

            agentIndex++;

            if (agentIndex === agents.length) {
              agentIndex = 0;
            }
          }

          await Task.insertMany(tasksToInsert);

          return res.status(200).json({
            message: "File uploaded and tasks distributed successfully",
            totalTasks: tasksToInsert.length,
            file: newFile
          });

        } catch (innerError) {
          console.log(innerError);
          return res.status(500).json({ message: "Error processing file data" });
        }
      });

  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Upload failed" });
  }
});


app.get('/update/:id',verifyToken, async (req,res)=>{
    try{
        const user = await User.findById(req.params.id);
        res.status(200).json({name: user.name, email: user.email,password: user.hashedpassword});
    }  
    catch(err){
        res.status(500).json({error:"Failed to fetch user details"});
    }  
});

app.put('/update/:id',verifyToken, async (req,res)=>{
    try{
        const {name,email,password} = req.body;
        const salt = await bcrypt.genSalt(10);
        const hashedpassword = await bcrypt.hash(password, salt);
        await User.findByIdAndUpdate(req.params.id,{name,email,hashedpassword});
        res.status(200).json({message:"User updated successfully"});
    }
    catch(err){
        res.status(500).json({error:"Failed to update user details"});
    }  
});



app.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT} `);
});