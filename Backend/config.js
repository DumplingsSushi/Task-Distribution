import mongoose from 'mongoose';

const connect = mongoose.connect("mongodb+srv://Ujjwal:ujjwal@cluster0.wmz2ip2.mongodb.net/?appName=Cluster0")

connect.then(() =>{
    console.log("Database connected !!!");
})
.catch((err)=>{
    console.log(err)
})

const userSchema = new mongoose.Schema({
    name:{
        type:String,
        require:true
    },
    email:{
        type:String,
        require:true
    },
    countryCode:{
        type:String,
        require:true
    },
    number:{
        type:Number,
        require:true
    },
    hashedpassword:{
        type:String,
        require:true
    }       
});

const agentSchema = new mongoose.Schema({
    name:{
        type:String,
        require:true
    },
    email:{
        type:String,
        require:true
    },
    password:{
        type:String,
        require:true
    },
    countryCode:{
        type:String,
        require:true
    },
    number:{
        type:Number,
        require:true
    },
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
});

const fileSchema = new mongoose.Schema({
    filename:{
        type:String,
        required:true
    },
    totalRecords: {
        type: Number
    },
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    uploadedAt:{
        type: Date,
        default: Date.now
    }
});

const taskSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    phone:{
        type:String,
        required:true
    },
    notes:{
        type:String,
        required:true
    },
    agentId:{
        type:mongoose.Schema.Types.ObjectId,
        required:true,
        ref:'Agent'
    },
    fileId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:'File',
        required:true
    },
    userId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    
});

const User = mongoose.model("User" ,userSchema);   
const Agent = mongoose.model("Agent" ,agentSchema); 
const File = mongoose.model("File", fileSchema);
const Task = mongoose.model("Task", taskSchema);
export {User,Agent,File,Task};