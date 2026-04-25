const mongoose=require('mongoose');
 const MagicContactSchema=mongoose.Schema({
    name:String,
    lastName:String,
    email:String,
    phone:String,
    message:String
 
 }, { timestamps: true });

 

 module.exports=mongoose.model("contacts",MagicContactSchema);