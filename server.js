const express = require('express');
const cors = require('cors');
const mysql = require('mysql');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const db = mysql.createConnection({
    host: "localhost",
    user: "root",
    password: "",
    database: "crud"
});

db.connect(err => {
    if (err) {
        console.error("Error connecting to database", err);
        return;
    }
    console.log("Connected to the database");
});

app.post('/signup', async (req, res) => {
    const { name, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = "INSERT INTO users (Name, Email, Password) VALUES (?, ?, ?)";
    db.query(sql, [name, email, hashedPassword], (err, data) => {
        if (err) return res.json({ error: err });
        return res.json({ message: 'User created successfully' });
    });
});

app.post('/login', (req, res) => {
    const { email, password } = req.body;
    const sql = "SELECT * FROM users WHERE Email = ?";
    db.query(sql, [email], async (err, data) => {
        if (err) return res.json({ error: err });
        if (data.length === 0) return res.status(401).json({ error: 'Invalid email or password' });

        const user = data[0];
        const validPassword = await bcrypt.compare(password, user.Password);
        if (!validPassword) return res.status(401).json({ error: 'Invalid email or password' });

        const token = jwt.sign({ id: user.ID }, 'secret_key', { expiresIn: '1h' });
        return res.json({ token });
    });
});

const authenticateJWT = (req, res, next) => {
    const token = req.header('Authorization');
    if (!token) return res.status(401).json({ error: 'Access denied' });

    jwt.verify(token, 'secret_key', (err, user) => {
        if (err) return res.status(403).json({ error: 'Invalid token' });
        req.user = user;
        next();
    });
};

app.get('/', authenticateJWT, (req, res) => {
    const sql = "SELECT * FROM student";
    db.query(sql, (err, data) => {
        if (err) return res.json({ error: err });
        return res.json(data);
    });
});

app.post('/create', authenticateJWT, (req, res) => {
    const { name, email } = req.body;
    const sql = "INSERT INTO student (Name, Email) VALUES (?, ?)";
    db.query(sql, [name, email], (err, data) => {
        if (err) return res.json({ error: err });
        return res.json(data);
    });
});

app.put('/update/:ID', authenticateJWT, (req, res) => {
    const ID = req.params.ID;
    const { name, email } = req.body;
    const sql = "UPDATE student SET Name = ?, Email = ? WHERE ID = ?";
    db.query(sql, [name, email, ID], (err, data) => {
        if (err) return res.json({ error: err });
        return res.json(data);
    });
});

app.delete('/delete/:ID', authenticateJWT, (req, res) => {
    const ID = req.params.ID;
    const sql = "DELETE FROM student WHERE ID = ?";
    db.query(sql, [ID], (err, data) => {
        if (err) return res.json({ error: err });
        return res.json(data);
    });
});

app.listen(8080, () => {
    console.log("Server started on port 8080");
});
