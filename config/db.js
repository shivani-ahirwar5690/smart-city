import mongoose from 'mongoose';


export const connectDb = async()=>{
try {
   const res = await mongoose.connect("mongodb://127.0.0.1:27017/smart-city");
   if(res)
    console.log("mongodb connected")

} catch (error) {
    console.log("Error while connecting mongodb")
}
}