import mongoose from "mongoose";
const connectDb=async()=>{
    try {
        const res = await mongoose.connect(process.env.MONGOSE_URL);
        if(res){
            // Database connected successfully
            
        }
    } catch (error) {
        
    }
}

export default connectDb;