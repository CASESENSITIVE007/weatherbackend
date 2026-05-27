import express from "express"
const app = express()
const port = 3000 

app.get('/',(req,res)=>{
    res.send("hello from backend")
})

app.listen(port,()=>{
    console.log(`backend is running on the port ${port}`)
})
