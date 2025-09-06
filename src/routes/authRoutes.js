import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db from '../db.js'

const router = express.Router()

// Register a new user endpoint /auth/register
router.post('/register', (req,res) => {
    const {username, password} = req.body
    // save the username and a hashed/encrypted password

    // encrypt the password
    const hashedPassword = bcrypt.hashSync(password, 8)

    try {
        const insertUser = db.prepare(`INSERT INTO USERS (username, password) VALUES (?, ?)`)
        const result = insertUser.run(username, hashedPassword)

        const defaultTodo = `Hello :) Add your first todo!`
        const insertTodo = db.prepare(`INSERT INTO todos (user_id, task) VALUES (?, ?)`)
        insertTodo.run(result.lastInsertRowid, defaultTodo)

        // Create a Token
        const token = jwt.sign({id: result.lastInsertRowid}, process.env.JWT_SECRET, {expiresIn: '24h'})
        res.json({token})

    } catch(err) {
        console.log(err.message)
        res.sendStatus(503)
    }
    console.log(hashedPassword)
    res.sendStatus(201)
})

router.post('/login', (req,res) => {
    // we get their email and we look up the password associated with that email in db
    // if email exists hash the entered password and compare the two passwords
    
    const {username, password} = req.body

    try {
        const getUser = db.prepare(`SELECT * FROM users WHERE username = ?`)
        const user= getUser.get(username)
        if (!user) {
            return res.status(404).send({message: "User not found!"})
        }

        const passwordIsValid = bcrypt.compareSync(password, user.password)
        if(!passwordIsValid) {
            return res.status(401).send({message: "Invalid password!"})
        }
        console.log(user)
        const token = jwt.sign({id: user.id}, process.env.JWT_SECRET, {expiresIn: '24h'})
        res.json({token})
        


    } catch(err) {
        console.log(err.message)
        res.sendStatus(503)
    }
})

export default router;