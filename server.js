const express = require("express")
const bcrypt = require("bcrypt")
const nodemailer = require("nodemailer")
const mongoose = require("mongoose")
const User = require("./models/Users")
const jwt = require("jsonwebtoken")
const app = express()
const port = 3000

app.use((req,res,next) => {
    console.log("Application level middleware will always run");
    next();
})

//built-in middleware -> for reading json data
app.use(express.json())

const transporter = nodemailer.createTransport({
    service : "gmail",
    auth : {
        user : "Vivekgarg0605@gmail.com",
        pass : "plrtvijptmdrlbzm"
    }
})


app.post("/signup",async(req,res)=>{
    try{
        const {name,email,password,age,role,address} = req.body;
        const existingUser = await User.findOne({email});
        console.log(existingUser)
        if(existingUser){
            return res.status(400).json({
                mess : "User already exist"
            })
        }

        const hashPassword = await bcrypt.hash(password,10)
        const user = new User({
            name,
            email,
            password : hashPassword,
            age,
            role,
            address
        });
        await user.save();

        await transporter.sendMail({
            from : "vivekgarg0605@gmail.com",
            to : email,
            subject : "Welcome to Geeta University Portal",
            html : `
            <body style="margin:0; padding:0; font-family: Arial, sans-serif; background-color:#f4f4f4;">
  
  <table align="center" width="100%" cellpadding="0" cellspacing="0">
    <tr>
      <td align="center">
        
        <table width="600px" style="background:#ffffff; margin-top:30px; border-radius:10px; overflow:hidden;">
          
          <!-- Header -->
          <tr>
            <td style="background:#4CAF50; padding:20px; text-align:center; color:white;">
              <h1>Welcome 🎉</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:30px; color:#333;">
              <h2>Hello ${name},</h2>
              
              <p style="font-size:16px; line-height:1.5;">
                Your account has been successfully created! 🎉  
                We're excited to have you on board.
              </p>

              <p style="font-size:16px; line-height:1.5;">
                You can now log in and start exploring all the features.
              </p>

              <!-- Button -->
              <div style="text-align:center; margin:30px 0;">
                <a href="{{login_link}}" 
                   style="background:#4CAF50; color:white; padding:12px 25px; text-decoration:none; border-radius:5px; font-size:16px;">
                  Login Now
                </a>
              </div>

              <p style="font-size:14px; color:#777;">
                If you did not sign up, please ignore this email.
              </p>

              <p style="margin-top:30px;">
                Regards,<br>
                <strong>Your Team</strong>
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background:#f4f4f4; padding:15px; text-align:center; font-size:12px; color:#999;">
              © 2026 Your Company. All rights reserved.
            </td>
          </tr>

        </table>

      </td>
    </tr>
  </table>

</body>
            `
        })

        return res.status(200).json({message : "signup successfully"})

    }catch(err){
        return res.status(500).json({message : "An error occured",err})
    }
})

//route level middleware
const check = (req,res,next) => {
    console.log("route level middleware");
    next();
}

//middleware for verify token

const auth = (req,res,next) => {
    const token = req.headers.authorization;
    if(!token){
        return res.status(401).json({message: "token chahiye nhi mila!!"});
    }
    console.log("Tum authenticate user ho")
    next();
}

app.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        const userExist = await User.findOne({ email });

        if (!userExist) {
            return res.status(400).json({ message: "User not exist" });
        }

        const isMatch = await bcrypt.compare(password, userExist.password);

        if (!isMatch) {
            return res.status(400).json({ message: "Password is incorrect" });
        }

        const token = jwt.sign(
            { id: userExist._id },
            "ImranX123",
            { expiresIn: "1h" }
        );

        return res.status(200).json({
            message: "Login successful",
            token: token
        });

    } catch (err) {
        return res.status(500).json({
            message: "An error occurred",
            error: err.message
        });
    }
});

app.get("/users",check, async(req,res)=>{
  const {id} = req.body
  try{
    const isExist = User.find({_id : id})
    if(!isExist) return res.status(400).json({mss : "User not find"});
    return res.status(200).json({mss : "User find Successfull",User : isExist})
  }
  catch(err){
    return res.status(500).json({message : "An error occured",err})
  }
})

mongoose.connect("mongodb+srv://imrannazir123sh_db_user:Imran4321@cluster0.70orsp0.mongodb.net/?appName=Cluster0")
.then(()=>{
    console.log("database connected successfully")
})
.catch((err)=>{
    console.log(err)
})


app.listen(port,()=>{
    console.log("server are running on port number " , port)
})