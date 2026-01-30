const http = require("http")
const { read_file, write_file } = require("./api/file-system")
const {v4} = require("uuid")
const bcrypt = require("bcryptjs")
const { btoa } = require("buffer")

const options= {"Content-Type": "application/json","Access-Control-Origin":"*"}

const app = http.createServer((req, res) =>{
    const reqId= req.url.split("/").pop()

                  /// register
    if(req.url === "/register" && req.method==="POST"){
       req.on("data",async(chunk) =>{
        const{username, email, password} =JSON.parse(chunk)
 
        if (!username || !email || !password) {
            res.writeHead(400, options)
            return res.end(JSON.stringify({
                message:"Username,email or password  are required!"
            }))
        }

        const users= read_file("auth.json")
        const foundedEmail = users.find((item) => item.email === email)

        if(foundedEmail){
            res.writeHead(400, options)
            return res.end(JSON.stringify({
                message:"User already exist!"
            }))
        }

        const foundedUsername = users.find((item) => item.username === username)

        if(foundedUsername){
            res.writeHead(400, options)
            return res.end(JSON.stringify({
                message:"Username already exist!"
            }))
        }

        const hash =  await bcrypt.hash(password, 12)


        users.push({
            id: v4(),
            username,
            email,
            password : hash
        })

        write_file("auth.json", users)


        res.writeHead(201,options)
        res.end(
            JSON.stringify({
                message: "Registered"
            })
        )

       })
        
        
    }



                      //login

    if (req.url === "/login" && req.method === "POST" ) {
        req.on("data", async(chunk) =>{
            const {email, password} = JSON.parse(chunk)

        if (!email || !password) {
            res.writeHead(400, options)
            return res.end(JSON.stringify({
                message:"email or password  are required!"
            }))
        }

            const users = read_file("auth.json")

            const foundedUser = users.find((item) => item.email === email)

            if (!foundedUser) {
                res.writeHead(401, options)
                return res.end(JSON.stringify({
                    message: "Users not found!"
                }))
                
            }

            const decode = await bcrypt.compare(password, foundedUser.password)

            if (decode) {
                 res.writeHead(200, options)
                return res.end(JSON.stringify({
                    message: "successful",
                    token: btoa(Date.now()+foundedUser.email)
                })) 
            }else{
                   res.writeHead(401, options)
                return res.end(JSON.stringify({
                    message: "Wrong password"
                })) 
            }
        })
        
    }



                        /////////////////crud
                     ///get
                      //staff

     if(req.url === "/get_all_staffs" && req.method === "GET"){
        const fileData = read_file("staff.json")
        
        res.writeHead(200, options)
        res.end(JSON.stringify(fileData))
     }

                     //medicine
     if(req.url === "/get_all_medicines" && req.method === "GET"){
        const fileData = read_file("medicine.json")
        
        res.writeHead(200, options)
        res.end(JSON.stringify(fileData))
     }

               ///get_one

               //staff
    if (req.url === `/get_one_staff/${reqId}` && req.method === "GET") {
         const fileData = read_file("staff.json")

         
         const foundedStaff = fileData.find((item) => item.id === reqId)

          if (!foundedStaff) {
            res.writeHead(404, options)
           return res.end(JSON.stringify({
                message: "Staff not found"
            }))
            
         }

         res.writeHead(200,options)
         res.end(JSON.stringify(foundedStaff))
        
    }

                //medicine
    if (req.url === `/get_one_medicine/${reqId}` && req.method === "GET") {
         const fileData = read_file("medicine.json")

         
         const foundedMedicine = fileData.find((item) => item.id === reqId)

          if (!foundedMedicine) {
            res.writeHead(404, options)
           return res.end(JSON.stringify({
                message: "Medicine not found"
            }))
            
         }

         res.writeHead(200,options)
         res.end(JSON.stringify(foundedMedicine))
        
    }


                     //post

                     //staff

    if(req.url === "/add_staff" && req.method === "POST"){
        req.on("data", (userData) =>{
            const data = JSON.parse(userData)
            const {name, department,position,salary} = data
            const fileData = read_file("staff.json")

            fileData.push({
                id: v4(),
                name,
                department,
                position,
                salary

            })

            write_file("staff.json",fileData)

            res.writeHead(201,options)
            res.end(JSON.stringify({
                message: "Staffs Created"
            }))
        })
    }


                        ///medicine

    if(req.url === "/add_medicine" && req.method === "POST"){
        req.on("data", (userData) =>{
            const data = JSON.parse(userData)
            const {brandname, barcode,volume} = data
            const fileData = read_file("medicine.json")

            fileData.push({
                id: v4(),
                brandname,
                barcode,
                volume

            })

            write_file("medicine.json",fileData)

            res.writeHead(201,options)
            res.end(JSON.stringify({
                message: "Medicines Created"
            }))
        })
    }


                          //update

                          ///staff

    if (req.url === "/update_staff/"+ reqId && req.method=== "PUT" ) {
        req.on("data",(chunk) =>{
            const data = JSON.parse(chunk)

           const {name, department,position,salary} = data

            const fileData = read_file("staff.json")

            const foundedStaff = fileData.find((item) => item.id === reqId)

            if (!foundedStaff) {
                res.writeHead(404, options)
                return res.end(JSON.stringify({
                    message : "staff not found"
                }))
            }

            fileData.forEach((item) =>{
                if (item.id===reqId) {
                    item.name= name ? name : item.name
                    item.department= department ? department : item.department
                    item.position= position ? position : item.position
                    item.salary= salary ? salary : item.salary

                }
            })

            res.writeHead(200,options)
            write_file("staff.json",fileData)
            res.end(JSON.stringify({
                message : "successful"
            }))


        })
        
    }

                          ///medicine

    if (req.url === "/update_medicine/"+ reqId && req.method=== "PUT" ) {
        req.on("data",(chunk) =>{
            const data = JSON.parse(chunk)

           const {brandname, barcode,volume} = data

            const fileData = read_file("medicine.json")

            const foundedMedicine = fileData.find((item) => item.id === reqId)

            if (!foundedMedicine) {
                res.writeHead(404, options)
                return res.end(JSON.stringify({
                    message : "medicine not found"
                }))
            }

            fileData.forEach((item) =>{
                if (item.id===reqId) {
                    item.brandname= brandname ? brandname : item.brandname
                    item.barcode= barcode ? barcode : item.barcode
                    item.volume= volume ? volume : item.volume

                }
            })

            res.writeHead(200,options)
            write_file("medicine.json",fileData)
            res.end(JSON.stringify({
                message : "successful"
            }))


        })
        
    }





                  //delete
                  //staff


    if (req.url === "/delete_staff/"+reqId && req.method === "DELETE") {

        const fileData = read_file("staff.json")

         const foundedStaff = fileData.find((item) => item.id === reqId)

            if (!foundedStaff) {
                res.writeHead(404, options)
                return res.end(JSON.stringify({
                    message : "staff not found"
                }))
            }

           fileData.forEach((item, idx) =>{
                if (item.id===reqId) {
                    fileData.splice(idx, 1)
                }
            })

            res.writeHead(200,options)
            write_file("staff.json",fileData)
            res.end(JSON.stringify({
                message : "deleted"
            }))
            
    }


                               //medicine


    if (req.url === "/delete_medicine/"+reqId && req.method === "DELETE") {

        const fileData = read_file("medicine.json")

         const foundedMedicine = fileData.find((item) => item.id === reqId)

            if (!foundedMedicine) {
                res.writeHead(404, options)
                return res.end(JSON.stringify({
                    message : "medicine not found"
                }))
            }

           fileData.forEach((item, idx) =>{
                if (item.id===reqId) {
                    fileData.splice(idx, 1)
                }
            })

            res.writeHead(200,options)
            write_file("medicine.json",fileData)
            res.end(JSON.stringify({
                message : "deleted"
            }))
            
    }



})

app.listen(3000,() => {
    console.log("server is running...");
})